import type {Pool} from 'pg';
import type {PreferenceRepository,PreferenceSettings} from '../application/preference-service.js';
export class PgPreferenceRepository implements PreferenceRepository {
  constructor(private readonly pool:Pool){}
  async get(accountId:string):Promise<PreferenceSettings>{const result=await this.pool.query<{settings:PreferenceSettings}>('SELECT settings FROM user_preferences WHERE account_id=$1',[accountId]);return result.rows[0]?.settings??{}}
  async save(accountId:string,settings:PreferenceSettings):Promise<PreferenceSettings>{const result=await this.pool.query<{settings:PreferenceSettings}>("INSERT INTO user_preferences(account_id,settings,updated_at) VALUES($1,$2::jsonb,NOW()) ON CONFLICT(account_id) DO UPDATE SET settings=user_preferences.settings || EXCLUDED.settings,updated_at=NOW() RETURNING settings",[accountId,JSON.stringify(settings)]);return result.rows[0].settings}
}
