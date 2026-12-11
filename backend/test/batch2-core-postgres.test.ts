import {randomUUID} from 'node:crypto';
import {afterAll,describe,expect,it} from 'vitest';
import {Pool} from 'pg';
import type {FastifyInstance} from 'fastify';
import {buildApp} from '../src/shared/http/app.js';
import {readEnvironment} from '../src/shared/config/env.js';
import {applyMigrations} from '../src/shared/database/migration-runner.js';
import {GroupService} from '../src/modules/groups/application/group-service.js';
import {PgGroupRepository} from '../src/modules/groups/infrastructure/pg-group-repository.js';
import {DocumentService} from '../src/modules/documents/application/document-service.js';
import {PgDocumentRepository} from '../src/modules/documents/infrastructure/pg-document-repository.js';
import {CollaborationService} from '../src/modules/groups/application/collaboration-service.js';
import {PgCollaborationRepository} from '../src/modules/groups/infrastructure/pg-collaboration-repository.js';

const pool=process.env.DATABASE_URL?new Pool({connectionString:process.env.DATABASE_URL}):undefined;
let app:FastifyInstance|undefined;
afterAll(async()=>{await app?.close();await pool?.end()});

describe.skipIf(!pool)('Batch 2 PostgreSQL core and mock contracts',()=>{
  it('persists bookmark, share, task status and mock invitation/file',async()=>{
    if(!pool)throw Error('DATABASE_URL required');await applyMigrations(pool);
    const owner=randomUUID(),member=randomUUID(),outsider=randomUUID();let groupId='';
    await pool.query("INSERT INTO accounts(id,email,password_hash,status,created_at,updated_at) VALUES($1,$2,'test','active',NOW(),NOW()),($3,$4,'test','active',NOW(),NOW()),($5,$6,'test','active',NOW(),NOW())",[owner,`${owner}@test.local`,member,`${member}@test.local`,outsider,`${outsider}@test.local`]);
    try{
      app=await buildApp(readEnvironment({NODE_ENV:'test',LOG_LEVEL:'fatal',JWT_SECRET:'a-test-secret-that-is-at-least-thirty-two-characters'}),{groupService:new GroupService(new PgGroupRepository(pool)),documentService:new DocumentService(new PgDocumentRepository(pool)),collaborationService:new CollaborationService(new PgCollaborationRepository(pool))});
      const token=async(id:string)=>({authorization:`Bearer ${await app!.jwt.sign({sub:id,roles:['student']})}`});
      const oh=await token(owner),mh=await token(member),xh=await token(outsider);
      const group=await app.inject({method:'POST',url:'/api/v1/groups',headers:oh,payload:{name:'Batch2'}});expect(group.statusCode,group.body).toBe(201);groupId=group.json().id;
      expect((await app.inject({method:'POST',url:'/api/v1/groups/join',headers:mh,payload:{code:group.json().inviteCode}})).statusCode).toBe(204);
      const invitation=await app.inject({method:'POST',url:`/api/v1/groups/${groupId}/invitations`,headers:oh,payload:{email:'invite@example.test'}});expect(invitation.statusCode,invitation.body).toBe(201);expect(invitation.json().status).toBe('queued_mock');
      expect((await app.inject({method:'POST',url:`/api/v1/groups/${groupId}/invitations`,headers:xh,payload:{email:'no@example.test'}})).statusCode).toBe(404);
      const upload=await app.inject({method:'POST',url:'/api/v1/documents/mock-upload',headers:oh,payload:{title:'Sample.txt',mimeType:'text/plain'}});expect(upload.statusCode,upload.body).toBe(201);expect(upload.json().mocked).toBe(true);const docId=upload.json().document.id;
      expect((await app.inject({method:'GET',url:`/api/v1/documents/${docId}/mock-download`,headers:xh})).statusCode).toBe(404);
      expect((await app.inject({method:'GET',url:`/api/v1/documents/${docId}/mock-download`,headers:oh})).json().downloadUrl).toContain('data:text/plain');
      expect((await app.inject({method:'POST',url:`/api/v1/documents/${docId}/bookmark`,headers:oh})).statusCode).toBe(204);
      expect((await app.inject({method:'GET',url:'/api/v1/me/document-bookmarks',headers:oh})).json().items).toContainEqual(expect.objectContaining({id:docId}));
      const share=await app.inject({method:'POST',url:`/api/v1/documents/${docId}/shares`,headers:oh,payload:{groupId,permission:'view'}});expect(share.statusCode,share.body).toBe(201);
      expect((await app.inject({method:'GET',url:`/api/v1/documents/${docId}`,headers:mh})).statusCode).toBe(200);
      expect((await app.inject({method:'POST',url:`/api/v1/documents/${docId}/bookmark`,headers:mh})).statusCode).toBe(204);
      expect((await app.inject({method:'GET',url:'/api/v1/me/document-bookmarks',headers:mh})).json().items).toContainEqual(expect.objectContaining({id:docId}));
      const task=await app.inject({method:'POST',url:`/api/v1/groups/${groupId}/posts`,headers:oh,payload:{kind:'task',body:'Write draft'}});expect(task.statusCode,task.body).toBe(201);expect(task.json().taskStatus).toBe('todo');
      expect((await app.inject({method:'PATCH',url:`/api/v1/groups/${groupId}/posts/${task.json().id}/status`,headers:mh,payload:{status:'done'}})).json().taskStatus).toBe('done');
      expect((await app.inject({method:'PATCH',url:`/api/v1/groups/${groupId}/posts/${task.json().id}/status`,headers:xh,payload:{status:'todo'}})).statusCode).toBe(404);
    }finally{if(groupId)await pool.query('DELETE FROM study_groups WHERE id=$1',[groupId]);await pool.query('DELETE FROM accounts WHERE id IN($1,$2,$3)',[owner,member,outsider])}
  });
});
