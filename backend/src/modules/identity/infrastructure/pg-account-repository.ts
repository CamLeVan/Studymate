import type { Pool } from 'pg';
import type { AccountRecord, AccountRepository } from '../application/auth-service.js';
import type { Role } from '../domain/roles.js';

type AccountRow = { id: string; email: string; password_hash: string; status: AccountRecord['status']; role_code: string | null; totp_secret?: string | null; totp_enabled?: boolean | null };

export class PgAccountRepository implements AccountRepository {
  constructor(private readonly pool: Pool) {}
  async activate(id:string){await this.pool.query("UPDATE accounts SET status='active',updated_at=NOW() WHERE id=$1 AND status='pending_verification'",[id])}
  async updatePassword(id:string,hash:string){await this.pool.query('UPDATE accounts SET password_hash=$2,updated_at=NOW() WHERE id=$1',[id,hash])}
  async setTotp(id: string, secret: string | null, enabled: boolean) {
    await this.pool.query('UPDATE accounts SET totp_secret=$2, totp_enabled=$3, updated_at=NOW() WHERE id=$1', [id, secret, enabled]);
  }
  async remove(id:string){const client=await this.pool.connect();try{await client.query('BEGIN');const changed=await client.query("UPDATE accounts SET status='locked',updated_at=NOW() WHERE id=$1 AND status<>'locked'",[id]);if(changed.rowCount)await client.query('UPDATE auth_sessions SET revoked_at=NOW() WHERE account_id=$1 AND revoked_at IS NULL',[id]);await client.query('COMMIT');return Boolean(changed.rowCount)}catch(error){await client.query('ROLLBACK');throw error}finally{client.release()}}

  async findByEmail(email: string): Promise<AccountRecord | undefined> {
    return this.findOne('a.email = $1', [email]);
  }

  async findById(id: string): Promise<AccountRecord | undefined> {
    return this.findOne('a.id = $1', [id]);
  }

  private async findOne(whereClause: string, parameters: string[]): Promise<AccountRecord | undefined> {
    let result;
    try {
      result = await this.pool.query<AccountRow>(
        `SELECT a.id, a.email, a.password_hash, a.status, a.totp_secret, a.totp_enabled, ar.role_code
         FROM accounts a LEFT JOIN account_roles ar ON ar.account_id = a.id
         WHERE ${whereClause}`, parameters,
      );
    } catch {
      result = await this.pool.query<AccountRow>(
        `SELECT a.id, a.email, a.password_hash, a.status, ar.role_code
         FROM accounts a LEFT JOIN account_roles ar ON ar.account_id = a.id
         WHERE ${whereClause}`, parameters,
      );
    }
    if (result.rows.length === 0) return undefined;
    const first = result.rows[0];
    return { id: first.id, email: first.email, passwordHash: first.password_hash, status: first.status,
      totpSecret: first.totp_secret ?? undefined, totpEnabled: Boolean(first.totp_enabled),
      roles: result.rows.flatMap((row) => row.role_code ? [row.role_code as Role] : []) };
  }

  async create(account: AccountRecord): Promise<void> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(
        `INSERT INTO accounts (id, email, password_hash, status, created_at, updated_at)
         VALUES ($1, $2, $3, $4, NOW(), NOW())`,
        [account.id, account.email, account.passwordHash, account.status],
      );
      for (const role of account.roles) {
        await client.query('INSERT INTO account_roles (account_id, role_code, granted_at) VALUES ($1, $2, NOW())', [account.id, role]);
      }
      await client.query('COMMIT');
    } catch (error) { await client.query('ROLLBACK'); throw error; } finally { client.release(); }
  }
}
