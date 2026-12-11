import { randomUUID } from 'node:crypto';
import { afterAll, describe, expect, it } from 'vitest';
import { Pool } from 'pg';
import type { FastifyInstance } from 'fastify';
import { applyMigrations } from '../src/shared/database/migration-runner.js';
import { buildApp } from '../src/shared/http/app.js';
import { readEnvironment } from '../src/shared/config/env.js';
import { NotificationService } from '../src/modules/notifications/application/notification-service.js';
import { PgNotificationRepository } from '../src/modules/notifications/infrastructure/pg-notification-repository.js';

const pool=process.env.DATABASE_URL?new Pool({connectionString:process.env.DATABASE_URL}):undefined;
let app:FastifyInstance|undefined;
afterAll(async()=>{await app?.close();await pool?.end()});
describe.skipIf(!pool)('notification broadcast PostgreSQL',()=>{
  it('fans out persisted inbox records and guards admin history',async()=>{
    if(!pool)throw Error('DATABASE_URL required');
    await applyMigrations(pool);
    const actor=randomUUID(),recipient=randomUUID();
    const title=`Lịch thi ${actor}`;
    await pool.query("INSERT INTO accounts(id,email,password_hash,status,created_at,updated_at) VALUES($1,$2,'test','active',NOW(),NOW()),($3,$4,'test','active',NOW(),NOW())",[actor,`${actor}@test.local`,recipient,`${recipient}@test.local`]);
    try{
      app=await buildApp(readEnvironment({NODE_ENV:'test',LOG_LEVEL:'fatal',JWT_SECRET:'a-test-secret-that-is-at-least-thirty-two-characters'}),{notificationService:new NotificationService(new PgNotificationRepository(pool))});
      const admin=await app.jwt.sign({sub:actor,roles:['admin']});
      const student=await app.jwt.sign({sub:recipient,roles:['student']});
      const headers={authorization:`Bearer ${admin}`};
      expect((await app.inject({method:'GET',url:'/api/v1/admin/notification-broadcasts',headers:{authorization:`Bearer ${student}`}})).statusCode).toBe(403);
      const sent=await app.inject({method:'POST',url:'/api/v1/admin/notification-broadcasts',headers,payload:{title,body:'Đã cập nhật'}});
      expect(sent.statusCode,sent.body).toBe(201);
      const id=sent.json().id;
      expect(sent.json().recipientCount).toBeGreaterThanOrEqual(2);
      expect((await app.inject({method:'GET',url:'/api/v1/admin/notification-broadcasts',headers})).json().items).toEqual(expect.arrayContaining([expect.objectContaining({id})]));
      expect((await app.inject({method:'GET',url:'/api/v1/notifications',headers:{authorization:`Bearer ${student}`}})).json().items).toEqual(expect.arrayContaining([expect.objectContaining({title})]));
      await pool.query('DELETE FROM notification_broadcasts WHERE id=$1',[id]);
      await pool.query('DELETE FROM notifications WHERE title=$1',[title]);
    }finally{await pool.query('DELETE FROM accounts WHERE id IN($1,$2)',[actor,recipient])}
  });
});
