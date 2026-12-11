import { z } from 'zod';
export interface Setting {key:string;value:unknown;updatedAt:Date}
export interface AuditEntry {id:string;actorId:string|null;action:string;subjectType:string;subjectId:string;createdAt:Date}
export interface SettingsRepository {list():Promise<Setting[]>;get(key:string):Promise<Setting|undefined>;save(key:string,value:unknown,actorId:string):Promise<Setting>;remove(key:string,actorId:string):Promise<boolean>;audit():Promise<AuditEntry[]>}
const keySchema=z.string().regex(/^[a-z][a-z0-9_.-]{1,99}$/);
export class SettingsService {
  constructor(private readonly repository:SettingsRepository){}
  list(){return this.repository.list()}
  get(key:string){return this.repository.get(keySchema.parse(key))}
  save(key:string,value:unknown,actorId:string){keySchema.parse(key);z.json().parse(value);return this.repository.save(key,value,actorId)}
  remove(key:string,actorId:string){return this.repository.remove(keySchema.parse(key),actorId)}
  audit(){return this.repository.audit()}
}
// TODO: [ADVANCED - MOCKED] SSO configuration, backup execution and system-wide analytics are external adapters.
