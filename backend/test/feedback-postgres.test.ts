import { randomUUID } from 'node:crypto';
import { afterAll, describe, expect, it } from 'vitest';
import { Pool } from 'pg';
import type { FastifyInstance } from 'fastify';
import { applyMigrations } from '../src/shared/database/migration-runner.js';
import { buildApp } from '../src/shared/http/app.js';
import { readEnvironment } from '../src/shared/config/env.js';
import { FeedbackService } from '../src/modules/notifications/application/feedback-service.js';
import { PgFeedbackRepository } from '../src/modules/notifications/infrastructure/pg-feedback-repository.js';
const pool=process.env.DATABASE_URL?new Pool({connectionString:process.env.DATABASE_URL}):undefined;
let app:FastifyInstance|undefined;afterAll(async()=>{await app?.close();await pool?.end()});
describe.skipIf(!pool)('feedback PostgreSQL',()=>{it('persists student feedback and restricts moderation to admin',async()=>{
  if(!pool)throw Error('DATABASE_URL required');await applyMigrations(pool);
  const student=randomUUID(),admin=randomUUID();
  await pool.query("INSERT INTO accounts(id,email,password_hash,status,created_at,updated_at) VALUES($1,$2,'test','active',NOW(),NOW()),($3,$4,'test','active',NOW(),NOW())",[student,`${student}@test.local`,admin,`${admin}@test.local`]);
  try{app=await buildApp(readEnvironment({NODE_ENV:'test',LOG_LEVEL:'fatal',JWT_SECRET:'a-test-secret-that-is-at-least-thirty-two-characters'}),{feedbackService:new FeedbackService(new PgFeedbackRepository(pool))});
    const userHeaders={authorization:`Bearer ${await app.jwt.sign({sub:student,roles:['student']})}`};const adminHeaders={authorization:`Bearer ${await app.jwt.sign({sub:admin,roles:['admin']})}`};
    const created=await app.inject({method:'POST',url:'/api/v1/feedback',headers:userHeaders,payload:{kind:'bug',title:'Lỗi lịch',body:'Không thấy lịch học'}});expect(created.statusCode).toBe(201);const id=created.json().id;
    expect((await app.inject({method:'GET',url:'/api/v1/me/feedback',headers:userHeaders})).json().items).toEqual([expect.objectContaining({id})]);
    expect((await app.inject({method:'PATCH',url:`/api/v1/admin/feedback/${id}`,headers:userHeaders,payload:{status:'closed',response:'Đã sửa'}})).statusCode).toBe(403);
    const updated=await app.inject({method:'PATCH',url:`/api/v1/admin/feedback/${id}`,headers:adminHeaders,payload:{status:'closed',response:'Đã sửa'}});expect(updated.json()).toMatchObject({id,status:'closed',response:'Đã sửa'});
    expect((await app.inject({method:'GET',url:'/api/v1/admin/feedback',headers:adminHeaders})).json().items).toEqual(expect.arrayContaining([expect.objectContaining({id,status:'closed'})]));
  }finally{await pool.query('DELETE FROM accounts WHERE id IN($1,$2)',[student,admin])}
})});
