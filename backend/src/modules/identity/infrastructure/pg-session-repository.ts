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
}
