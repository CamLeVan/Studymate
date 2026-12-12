import type { Pool } from 'pg';
import type { SessionRecord, SessionRepository } from '../application/auth-service.js';

type SessionRow = { id: string; account_id: string; refresh_token_hash: string; expires_at: Date; revoked_at: Date | null };

export class PgSessionRepository implements SessionRepository {
  constructor(private readonly pool: Pool) {}

  async create(session: SessionRecord): Promise<void> {
    await this.pool.query(
      `INSERT INTO auth_sessions (id, account_id, refresh_token_hash, expires_at, created_at)
       VALUES ($1, $2, $3, $4, NOW())`,
      [session.id, session.accountId, session.refreshTokenHash, session.expiresAt],
    );
  }

  async findActiveByTokenHash(tokenHash: string, now: Date): Promise<SessionRecord | undefined> {
    const result = await this.pool.query<SessionRow>(
      `SELECT id, account_id, refresh_token_hash, expires_at, revoked_at FROM auth_sessions
       WHERE refresh_token_hash = $1 AND revoked_at IS NULL AND expires_at > $2`, [tokenHash, now],
    );
    const row = result.rows[0];
    return row ? { id: row.id, accountId: row.account_id, refreshTokenHash: row.refresh_token_hash, expiresAt: row.expires_at, revokedAt: row.revoked_at ?? undefined } : undefined;
  }

  async revoke(sessionId: string, revokedAt: Date): Promise<void> {
    await this.pool.query('UPDATE auth_sessions SET revoked_at = $2 WHERE id = $1 AND revoked_at IS NULL', [sessionId, revokedAt]);
  }

  async listActiveByAccount(accountId: string, now: Date): Promise<Array<{ id: string; createdAt: Date; expiresAt: Date }>> {
    const res = await this.pool.query<{ id: string; created_at: Date; expires_at: Date }>(
      'SELECT id, created_at, expires_at FROM auth_sessions WHERE account_id = $1 AND revoked_at IS NULL AND expires_at > $2 ORDER BY created_at DESC LIMIT 20',
      [accountId, now],
    );
    return res.rows.map((r) => ({ id: r.id, createdAt: r.created_at, expiresAt: r.expires_at }));
  }

  async revokeOwned(accountId: string, sessionId: string, revokedAt: Date): Promise<boolean> {
    const res = await this.pool.query(
      'UPDATE auth_sessions SET revoked_at = $3 WHERE id = $1 AND account_id = $2 AND revoked_at IS NULL',
      [sessionId, accountId, revokedAt],
    );
    return Boolean(res.rowCount);
  }
}
