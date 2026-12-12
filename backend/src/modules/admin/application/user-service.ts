import { z } from 'zod';
import {randomUUID} from 'node:crypto';
import {hashPassword} from '../../identity/domain/password.js';
import type { Role } from '../../identity/domain/roles.js';
export type ManagedUser={id:string;email:string;status:'active'|'locked'|'pending_verification';roles:Role[];faculty?:string;cohort?:string};
export interface UserRepository {list():Promise<ManagedUser[]>;get(id:string):Promise<ManagedUser|undefined>;create(user:ManagedUser,passwordHash:string,actorId:string):Promise<ManagedUser>;update(id:string,status:ManagedUser['status'],roles:Role[],actorId:string):Promise<ManagedUser|undefined>;remove(id:string,actorId:string):Promise<boolean>}
const role=z.enum(['student','lecturer','admin','super_admin']);
const update=z.object({status:z.enum(['active','locked','pending_verification']),roles:z.array(role).min(1).max(4)});
const create=update.extend({email:z.email().max(254),password:z.string().min(12).max(128)});
export class UserService {
 constructor(private readonly repo:UserRepository){}
 list(){return this.repo.list()}
 get(id:string){return this.repo.get(z.string().uuid().parse(id))}
 async create(input:unknown,actorId:string,actorRoles:string[]){const data=create.parse(input);if((data.roles.includes('admin')||data.roles.includes('super_admin'))&&!actorRoles.includes('super_admin'))throw new Error('SUPER_ADMIN_REQUIRED');const user:ManagedUser={id:randomUUID(),email:data.email.trim().toLowerCase(),status:data.status,roles:[...new Set(data.roles)]};return this.repo.create(user,await hashPassword(data.password),actorId)}
 async update(id:string,input:unknown,actorId:string,actorRoles:string[]){const data=update.parse(input);z.string().uuid().parse(id);const current=await this.repo.get(id);if(!current)return undefined;if((data.roles.some(r=>r==='super_admin'||r==='admin')||current.roles.some(r=>r==='super_admin'||r==='admin'))&&!actorRoles.includes('super_admin'))throw new Error('SUPER_ADMIN_REQUIRED');if(id===actorId&&(data.status!=='active'||!data.roles.includes('super_admin')&&actorRoles.includes('super_admin')))throw new Error('SELF_LOCK_FORBIDDEN');return this.repo.update(id,data.status,[...new Set(data.roles)],actorId)}
 async remove(id:string,actorId:string,actorRoles:string[]){z.string().uuid().parse(id);if(id===actorId)throw new Error('SELF_DELETE_FORBIDDEN');const current=await this.repo.get(id);if(!current)return false;if(current.roles.some(r=>r==='admin'||r==='super_admin')&&!actorRoles.includes('super_admin'))throw new Error('SUPER_ADMIN_REQUIRED');return this.repo.remove(id,actorId)}
}
