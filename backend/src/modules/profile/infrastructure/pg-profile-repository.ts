import type { Pool } from 'pg';
import type { ProfileRecord, ProfileRepository } from '../application/profile-service.js';

type ProfileRow = { account_id: string; display_name: string; student_code: string | null; phone: string | null; avatar_key: string | null; timezone: string; locale: string };
const toProfile = (row: ProfileRow): ProfileRecord => ({ accountId: row.account_id, displayName: row.display_name, studentCode: row.student_code ?? undefined, phone: row.phone ?? undefined, avatarKey: row.avatar_key ?? undefined, timezone: row.timezone, locale: row.locale });

export class PgProfileRepository implements ProfileRepository {
  constructor(private readonly pool: Pool) {}
  async findByAccountId(accountId: string): Promise<ProfileRecord | undefined> {
    const result = await this.pool.query<ProfileRow>('SELECT account_id, display_name, student_code, phone, avatar_key, timezone, locale FROM profiles WHERE account_id = $1', [accountId]);
    return result.rows[0] ? toProfile(result.rows[0]) : undefined;
  }
  async upsert(profile: ProfileRecord): Promise<ProfileRecord> {
    const result = await this.pool.query<ProfileRow>(
      `INSERT INTO profiles (account_id, display_name, student_code, phone, avatar_key, timezone, locale, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
       ON CONFLICT (account_id) DO UPDATE SET display_name = EXCLUDED.display_name, student_code = EXCLUDED.student_code, phone = EXCLUDED.phone, avatar_key = EXCLUDED.avatar_key, timezone = EXCLUDED.timezone, locale = EXCLUDED.locale, updated_at = NOW()
       RETURNING account_id, display_name, student_code, phone, avatar_key, timezone, locale`,
      [profile.accountId, profile.displayName, profile.studentCode ?? null, profile.phone ?? null, profile.avatarKey ?? null, profile.timezone, profile.locale],
    );
    return toProfile(result.rows[0]);
  }
  async remove(accountId:string){return Boolean((await this.pool.query('DELETE FROM profiles WHERE account_id=$1',[accountId])).rowCount)}
}
