import type { Pool } from 'pg';
import type { ProfileRecord, ProfileRepository } from '../application/profile-service.js';

type ProfileRow = { account_id: string; display_name: string; student_code: string | null; phone: string | null; date_of_birth: string | null; faculty: string | null; cohort: string | null; avatar_key: string | null; timezone: string; locale: string };
const toProfile = (row: ProfileRow): ProfileRecord => ({ accountId: row.account_id, displayName: row.display_name, studentCode: row.student_code ?? undefined, phone: row.phone ?? undefined, dateOfBirth: row.date_of_birth ?? undefined, faculty: row.faculty ?? undefined, cohort: row.cohort ?? undefined, avatarKey: row.avatar_key ?? undefined, timezone: row.timezone, locale: row.locale });

export class PgProfileRepository implements ProfileRepository {
  constructor(private readonly pool: Pool) {}
  async findByAccountId(accountId: string): Promise<ProfileRecord | undefined> {
    const result = await this.pool.query<ProfileRow>('SELECT account_id, display_name, student_code, phone, date_of_birth, faculty, cohort, avatar_key, timezone, locale FROM profiles WHERE account_id = $1', [accountId]);
    return result.rows[0] ? toProfile(result.rows[0]) : undefined;
  }
  async upsert(profile: ProfileRecord): Promise<ProfileRecord> {
    const result = await this.pool.query<ProfileRow>(
      `INSERT INTO profiles (account_id, display_name, student_code, phone, date_of_birth, faculty, cohort, avatar_key, timezone, locale, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW(), NOW())
       ON CONFLICT (account_id) DO UPDATE SET display_name = EXCLUDED.display_name, student_code = COALESCE(EXCLUDED.student_code, profiles.student_code), phone = COALESCE(EXCLUDED.phone, profiles.phone), date_of_birth = COALESCE(EXCLUDED.date_of_birth, profiles.date_of_birth), faculty = COALESCE(EXCLUDED.faculty, profiles.faculty), cohort = COALESCE(EXCLUDED.cohort, profiles.cohort), avatar_key = COALESCE(EXCLUDED.avatar_key, profiles.avatar_key), timezone = EXCLUDED.timezone, locale = EXCLUDED.locale, updated_at = NOW()
       RETURNING account_id, display_name, student_code, phone, date_of_birth, faculty, cohort, avatar_key, timezone, locale`,
      [profile.accountId, profile.displayName, profile.studentCode ?? null, profile.phone ?? null, profile.dateOfBirth ?? null, profile.faculty ?? null, profile.cohort ?? null, profile.avatarKey ?? null, profile.timezone, profile.locale],
    );
    return toProfile(result.rows[0]);
  }
  async remove(accountId:string){return Boolean((await this.pool.query('DELETE FROM profiles WHERE account_id=$1',[accountId])).rowCount)}
}
