import {randomBytes,randomUUID} from 'node:crypto';import { z } from 'zod';
import type { MailSender } from '../../../shared/mail/smtp-client.js';

export interface StudyGroup { id: string; name: string; description: string; inviteCode: string; memberCount: number; role: 'owner' | 'member'; dueAt?: Date; requireApproval?: boolean; }
export interface GroupMember {accountId:string;displayName:string;role:'owner'|'member';joinedAt:Date}
export interface GroupInvitation {id:string;groupId:string;invitedBy:string;email:string;status:'queued_mock';createdAt:Date}
export interface GroupRepository { listForAccount(accountId: string): Promise<StudyGroup[]>; findByInviteCode(code: string): Promise<{ id: string } | undefined>; isMember(groupId: string, accountId: string): Promise<boolean>; addMember(groupId: string, accountId: string): Promise<void>;create(ownerId:string,group:StudyGroup):Promise<StudyGroup>;get(id:string,accountId:string):Promise<StudyGroup|undefined>;update(id:string,ownerId:string,name:string,description:string,dueAt?:Date|null,requireApproval?:boolean):Promise<StudyGroup|undefined>;remove(id:string,ownerId:string):Promise<boolean>;leave(id:string,accountId:string):Promise<boolean>;transferOwnership?(id:string,ownerId:string,newOwnerId:string):Promise<boolean>;listMembers(id:string):Promise<GroupMember[]>;listAll():Promise<StudyGroup[]>;removeAny(id:string):Promise<boolean>;createInvitation(invitation:GroupInvitation):Promise<GroupInvitation>;listInvitations(id:string):Promise<GroupInvitation[]> }
const joinSchema = z.object({ code: z.string().trim().min(6).max(32).transform((value) => value.toUpperCase()) });
const groupSchema=z.object({name:z.string().trim().min(1).max(200),description:z.string().max(4000).default(''),dueAt:z.coerce.date().nullable().optional(),requireApproval:z.boolean().optional()});
export class GroupNotFoundError extends Error {}

export class GroupService {
  constructor(private readonly groups: GroupRepository, private readonly mail?: MailSender) {}
  list(accountId: string) { return this.groups.listForAccount(accountId); }
  get(accountId:string,id:string){return this.groups.get(z.string().uuid().parse(id),accountId)}
  create(accountId:string,input:unknown){const data=groupSchema.parse(input);return this.groups.create(accountId,{id:randomUUID(),name:data.name,description:data.description,dueAt:data.dueAt??undefined,requireApproval:data.requireApproval??false,inviteCode:randomBytes(9).toString('hex').toUpperCase(),memberCount:1,role:'owner'})}
  update(accountId:string,id:string,input:unknown){const data=groupSchema.parse(input);return this.groups.update(z.string().uuid().parse(id),accountId,data.name,data.description,data.dueAt,data.requireApproval)}
  remove(accountId:string,id:string){return this.groups.remove(z.string().uuid().parse(id),accountId)}
  leave(accountId:string,id:string){return this.groups.leave(z.string().uuid().parse(id),accountId)}
  async transferOwnership(accountId:string,id:string,payload:unknown){const groupId=z.string().uuid().parse(id);const {newOwnerAccountId}=z.object({newOwnerAccountId:z.string().uuid()}).parse(payload);if(newOwnerAccountId===accountId||!this.groups.transferOwnership)return false;return this.groups.transferOwnership(groupId,accountId,newOwnerAccountId)}
  async members(accountId:string,id:string){z.string().uuid().parse(id);if(!await this.groups.isMember(id,accountId))throw new GroupNotFoundError('Study group was not found');return this.groups.listMembers(id)}
  adminList(){return this.groups.listAll()}
  adminMembers(id:string){return this.groups.listMembers(z.string().uuid().parse(id))}
  adminRemove(id:string){return this.groups.removeAny(z.string().uuid().parse(id))}
  async invite(accountId:string,id:string,payload:unknown){z.string().uuid().parse(id);const group=await this.groups.get(id,accountId);if(!group)throw new GroupNotFoundError('Study group was not found');const {email}=z.object({email:z.email()}).parse(payload);const inv=await this.groups.createInvitation({id:randomUUID(),groupId:id,invitedBy:accountId,email,status:'queued_mock',createdAt:new Date()});if(this.mail){await this.mail.send({to:email,subject:`[StudyMate] Lời mời tham gia nhóm ${group.name}`,text:`Bạn được mời tham gia nhóm học "${group.name}".\nMã tham gia nhóm: ${group.inviteCode}`})}return inv}
  async invitations(accountId:string,id:string){z.string().uuid().parse(id);if(!await this.groups.isMember(id,accountId))throw new GroupNotFoundError('Study group was not found');return this.groups.listInvitations(id)}
  async join(accountId: string, input: unknown): Promise<void> {
    const { code } = joinSchema.parse(input);
    const group = await this.groups.findByInviteCode(code);
    if (!group) throw new GroupNotFoundError('Study group was not found');
    if (!(await this.groups.isMember(group.id, accountId))) await this.groups.addMember(group.id, accountId);
  }
}
