import { randomUUID } from 'node:crypto';
import { z } from 'zod';
export type Feedback={id:string;accountId:string;kind:'suggestion'|'bug'|'other';title:string;body:string;status:'new'|'in_progress'|'closed';response:string|null;createdAt:Date;updatedAt:Date};
export interface FeedbackRepository {create(value:Feedback):Promise<Feedback>;list(accountId?:string):Promise<Feedback[]>;get(id:string):Promise<Feedback|undefined>;update(id:string,status:Feedback['status'],response:string|null):Promise<Feedback|undefined>}
const input=z.object({kind:z.enum(['suggestion','bug','other']),title:z.string().trim().min(1).max(200),body:z.string().trim().min(1).max(4000)});
export class FeedbackService {
  constructor(private readonly repo:FeedbackRepository){}
  create(accountId:string,payload:unknown){const data=input.parse(payload);const now=new Date();return this.repo.create({id:randomUUID(),accountId,...data,status:'new',response:null,createdAt:now,updatedAt:now})}
  list(accountId?:string){return this.repo.list(accountId)}
  get(id:string){return this.repo.get(z.string().uuid().parse(id))}
  update(id:string,payload:unknown){const data=z.object({status:z.enum(['new','in_progress','closed']),response:z.string().trim().max(4000).nullable().default(null)}).parse(payload);return this.repo.update(z.string().uuid().parse(id),data.status,data.response)}
}
// TODO: [ADVANCED - MOCKED] Image attachments and outbound email responses require storage and SMTP adapters.
