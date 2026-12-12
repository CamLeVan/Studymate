import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import type { ObjectStorage } from '../../../shared/storage/s3-client.js';
export interface DocumentRecord { id: string; title: string; mimeType: string; storageKey:string; visibility: 'private' | 'group' | 'course'; moderationStatus?:'pending'|'approved'|'rejected';moderationReason?:string;sizeBytes?:number;storageProvider?:string;createdAt: Date; }
export interface DocumentShare {documentId:string;groupId:string;permission:'view'|'comment'|'edit';sharedBy:string;createdAt:Date}
export interface DocumentRepository { listOwned(accountId: string, query?: string): Promise<DocumentRecord[]>; listAll():Promise<DocumentRecord[]>; getOwned(accountId:string,id:string):Promise<DocumentRecord|undefined>;create(accountId:string,document:DocumentRecord):Promise<DocumentRecord>;update(accountId:string,id:string,title:string,visibility:DocumentRecord['visibility']):Promise<DocumentRecord|undefined>;remove(accountId:string,id:string):Promise<boolean>;moderate(id:string,moderatorId:string,status:'approved'|'rejected',reason?:string):Promise<DocumentRecord|undefined>;listBookmarks(accountId:string):Promise<DocumentRecord[]>;addBookmark(accountId:string,id:string):Promise<void>;removeBookmark(accountId:string,id:string):Promise<boolean>;share(accountId:string,id:string,groupId:string,permission:DocumentShare['permission']):Promise<DocumentShare|undefined>;listShares(accountId:string,id:string):Promise<DocumentShare[]> }
const querySchema = z.object({ q: z.string().trim().max(100).optional() });
const input=z.object({title:z.string().trim().min(1).max(200),mimeType:z.string().trim().min(3).max(100),storageKey:z.string().trim().min(1).max(512),visibility:z.enum(['private','group','course']).default('private')});
const edit=input.pick({title:true,visibility:true});
export class DocumentService { readonly actions:DocumentActions;constructor(private readonly repository: DocumentRepository, storage?: ObjectStorage) {this.actions=new DocumentActions(repository, storage)} list(accountId: string, input: unknown) { return this.repository.listOwned(accountId, querySchema.parse(input).q); }adminList(){return this.repository.listAll()}get(accountId:string,id:string){return this.repository.getOwned(accountId,z.string().uuid().parse(id))}create(accountId:string,payload:unknown){const data=input.parse(payload);return this.repository.create(accountId,{id:randomUUID(),...data,createdAt:new Date()})}update(accountId:string,id:string,payload:unknown){const data=edit.parse(payload);return this.repository.update(accountId,z.string().uuid().parse(id),data.title,data.visibility)}remove(accountId:string,id:string){return this.repository.remove(accountId,z.string().uuid().parse(id))}moderate(id:string,moderatorId:string,payload:unknown){const data=z.object({status:z.enum(['approved','rejected']),reason:z.string().max(2000).optional()}).parse(payload);return this.repository.moderate(z.string().uuid().parse(id),moderatorId,data.status,data.reason)} }
export class DocumentActions {
  constructor(private readonly repository:DocumentRepository, private readonly storage?: ObjectStorage){}
  async bookmarks(accountId:string){return this.repository.listBookmarks(accountId)}
  async bookmark(accountId:string,id:string){z.string().uuid().parse(id);if(!await this.repository.getOwned(accountId,id))return false;await this.repository.addBookmark(accountId,id);return true}
  unbookmark(accountId:string,id:string){return this.repository.removeBookmark(accountId,z.string().uuid().parse(id))}
  share(accountId:string,id:string,payload:unknown){const data=z.object({groupId:z.string().uuid(),permission:z.enum(['view','comment','edit'])}).parse(payload);return this.repository.share(accountId,z.string().uuid().parse(id),data.groupId,data.permission)}
  shares(accountId:string,id:string){return this.repository.listShares(accountId,z.string().uuid().parse(id))}
  async upload(accountId: string, payload: unknown) {
    const data = z.object({ title: z.string().trim().min(1).max(200), mimeType: z.string().trim().min(3).max(100), contentBase64: z.string().min(1).max(10_000_000), visibility: z.enum(['private', 'group', 'course']).default('private') }).parse(payload);
    const id = randomUUID();
    const body = Buffer.from(data.contentBase64, 'base64');
    const storageKey = `uploads/${accountId}/${id}`;
    let storageProvider = 'mock';
    if (this.storage?.isConfigured()) {
      await this.storage.putObject(storageKey, body, data.mimeType);
      storageProvider = 's3';
    }
    const document = await this.repository.create(accountId, { id, title: data.title, mimeType: data.mimeType, storageKey, visibility: data.visibility, sizeBytes: body.length, storageProvider, createdAt: new Date() });
    return { document, mocked: storageProvider !== 's3', storageProvider, sizeBytes: body.length };
  }
  async mockUpload(accountId:string,payload:unknown){const data=z.object({title:z.string().trim().min(1).max(200),mimeType:z.string().trim().min(3).max(100),contentBase64:z.string().max(10_000_000).optional()}).parse(payload);const id=randomUUID();const body=data.contentBase64?Buffer.from(data.contentBase64,'base64'):Buffer.from(`StudyMate document: ${data.title}\nCreated: ${new Date().toISOString()}\n`,'utf8');const storageKey=`uploads/${accountId}/${id}`;let storageProvider='mock';if(this.storage?.isConfigured()){try{await this.storage.putObject(storageKey,body,data.mimeType);storageProvider='s3'}catch{storageProvider='mock'}}const document=await this.repository.create(accountId,{id,title:data.title,mimeType:data.mimeType,storageKey:storageProvider==='s3'?storageKey:`mock/${id}`,visibility:'private',sizeBytes:body.length,storageProvider,createdAt:new Date()});return {document,mocked:storageProvider!=='s3',downloadUrl:`data:${data.mimeType};base64,${body.toString('base64')}`}}
  async mockDownload(accountId:string,id:string){const doc=await this.repository.getOwned(accountId,z.string().uuid().parse(id));if(!doc)return undefined;if(doc.storageProvider==='s3'&&this.storage?.isConfigured()){const obj=await this.storage.getObject(doc.storageKey).catch(()=>undefined);if(obj)return {documentId:id,fileName:doc.title,mimeType:obj.contentType,downloadUrl:`data:${obj.contentType};base64,${obj.body.toString('base64')}`,mocked:false,sizeBytes:obj.body.length}}return {documentId:id,fileName:doc.title,mimeType:'text/plain',downloadUrl:`data:text/plain;charset=utf-8,${encodeURIComponent(`StudyMate sample: ${doc.title}`)}`,mocked:true}}
}
