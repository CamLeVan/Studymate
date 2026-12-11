import {randomUUID} from 'node:crypto';
import {afterAll,describe,expect,it} from 'vitest';
import {Pool} from 'pg';
import type {FastifyInstance} from 'fastify';
import {buildApp} from '../src/shared/http/app.js';
import {readEnvironment} from '../src/shared/config/env.js';
import {applyMigrations} from '../src/shared/database/migration-runner.js';
import {DocumentService} from '../src/modules/documents/application/document-service.js';
import {PgDocumentRepository} from '../src/modules/documents/infrastructure/pg-document-repository.js';

const pool=process.env.DATABASE_URL?new Pool({connectionString:process.env.DATABASE_URL}):undefined;
let app:FastifyInstance|undefined;
afterAll(async()=>{await app?.close();await pool?.end()});

describe.skipIf(!pool)('document moderation PostgreSQL',()=>{
  it('persists status and enforces admin role',async()=>{
    if(!pool)throw Error('DATABASE_URL required');await applyMigrations(pool);
    const owner=randomUUID(),admin=randomUUID();
    await pool.query("INSERT INTO accounts(id,email,password_hash,status,created_at,updated_at) VALUES($1,$2,'test','active',NOW(),NOW()),($3,$4,'test','active',NOW(),NOW())",[owner,`${owner}@test.local`,admin,`${admin}@test.local`]);
    try{
      app=await buildApp(readEnvironment({NODE_ENV:'test',LOG_LEVEL:'fatal',JWT_SECRET:'a-test-secret-that-is-at-least-thirty-two-characters'}),{documentService:new DocumentService(new PgDocumentRepository(pool))});
      const ownerToken=await app.jwt.sign({sub:owner,roles:['student']});const adminToken=await app.jwt.sign({sub:admin,roles:['admin']});
      const doc=await app.inject({method:'POST',url:'/api/v1/documents',headers:{authorization:`Bearer ${ownerToken}`},payload:{title:'Lecture',mimeType:'application/pdf',storageKey:'local/lecture',visibility:'course'}});
      expect(doc.statusCode,doc.body).toBe(201);const id=doc.json().id;
      const url=`/api/v1/admin/documents/${id}/moderation`;
      expect((await app.inject({method:'PATCH',url,headers:{authorization:`Bearer ${ownerToken}`},payload:{status:'approved'}})).statusCode).toBe(403);
      const approved=await app.inject({method:'PATCH',url,headers:{authorization:`Bearer ${adminToken}`},payload:{status:'approved'}});
      expect(approved.statusCode,approved.body).toBe(200);
      expect(approved.json().moderationStatus).toBe('approved');
      expect((await app.inject({method:'GET',url:'/api/v1/admin/documents',headers:{authorization:`Bearer ${adminToken}`}})).json().items).toContainEqual(expect.objectContaining({id,moderationStatus:'approved'}));
    }finally{await pool.query('DELETE FROM accounts WHERE id IN($1,$2)',[owner,admin])}
  });
});
