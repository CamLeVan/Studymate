import { randomUUID } from 'node:crypto';
import { z } from 'zod';

export interface Notification { id:string; title:string; body:string; readAt?:Date; createdAt:Date; }
export interface Broadcast {id:string;actorId:string;title:string;body:string;recipientCount:number;createdAt:Date}
export interface NotificationRepository {
  list(accountId:string):Promise<Notification[]>;
  create(accountId:string, notification:Notification):Promise<Notification>;
  markRead(accountId:string, id:string):Promise<boolean>;
  remove(accountId:string, id:string):Promise<boolean>;
  broadcast?(entry:Broadcast):Promise<Broadcast>;
  history?():Promise<Broadcast[]>;
}
const inputSchema = z.object({title:z.string().trim().min(1).max(200),body:z.string().trim().min(1).max(4000)});
export class NotificationService {
  constructor(private readonly repo:NotificationRepository) {}
  list(id:string){return this.repo.list(id);}
  create(accountId:string,input:unknown){const value=inputSchema.parse(input);return this.repo.create(accountId,{id:randomUUID(),...value,createdAt:new Date()});}
  markRead(accountId:string,id:string){return this.repo.markRead(accountId,z.string().uuid().parse(id));}
  remove(accountId:string,id:string){return this.repo.remove(accountId,z.string().uuid().parse(id));}
  broadcast(actorId:string,input:unknown){const value=inputSchema.parse(input);if(!this.repo.broadcast)throw new Error('BROADCAST_UNAVAILABLE');return this.repo.broadcast({id:randomUUID(),actorId,...value,recipientCount:0,createdAt:new Date()});}
  history(){if(!this.repo.history)throw new Error('BROADCAST_UNAVAILABLE');return this.repo.history();}
}
// TODO: [ADVANCED - MOCKED] External push/email delivery and audience segmentation require separate adapters; inbox fan-out is persisted.
