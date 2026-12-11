import {randomUUID} from 'node:crypto';import {afterAll,describe,expect,it} from 'vitest';import {Pool} from 'pg';import type {FastifyInstance} from 'fastify';
import {applyMigrations} from '../src/shared/database/migration-runner.js';import {buildApp} from '../src/shared/http/app.js';import {readEnvironment} from '../src/shared/config/env.js';
import {PreferenceService} from '../src/modules/profiles/application/preference-service.js';import {PgPreferenceRepository} from '../src/modules/profiles/infrastructure/pg-preference-repository.js';
const pool=process.env.DATABASE_URL?new Pool({connectionString:process.env.DATABASE_URL}):undefined;let app:FastifyInstance|undefined;afterAll(async()=>{await app?.close();await pool?.end()});
describe.skipIf(!pool)('user preferences PostgreSQL',()=>{it('persists private reminder and appearance settings with validation',async()=>{
 if(!pool)throw Error('DATABASE_URL required');await applyMigrations(pool);const owner=randomUUID(),other=randomUUID();await pool.query("INSERT INTO accounts(id,email,password_hash,status,created_at,updated_at) VALUES($1,$2,'test','active',NOW(),NOW()),($3,$4,'test','active',NOW(),NOW())",[owner,`${owner}@test.local`,other,`${other}@test.local`]);
 try{app=await buildApp(readEnvironment({NODE_ENV:'test',LOG_LEVEL:'fatal',JWT_SECRET:'a-test-secret-that-is-at-least-thirty-two-characters'}),{preferenceService:new PreferenceService(new PgPreferenceRepository(pool))});const ownerHeaders={authorization:`Bearer ${await app.jwt.sign({sub:owner,roles:['student']})}`},otherHeaders={authorization:`Bearer ${await app.jwt.sign({sub:other,roles:['student']})}`};
 const reminders={classes:true,exams:false,deadlines:true,advanceMinutes:30};expect((await app.inject({method:'PUT',url:'/api/v1/me/preferences',headers:ownerHeaders,payload:{scheduleReminders:reminders}})).statusCode).toBe(200);
 expect((await app.inject({method:'PUT',url:'/api/v1/me/preferences',headers:ownerHeaders,payload:{appearance:{language:'English',theme:'Tối',fontSize:'Lớn'}}})).statusCode).toBe(200);
 const sessionId=randomUUID();expect((await app.inject({method:'PUT',url:'/api/v1/me/preferences',headers:ownerHeaders,payload:{sessionNotes:{[sessionId]:{body:'Ôn chương 1',remind:true}}}})).statusCode).toBe(200);
 expect((await app.inject({method:'GET',url:'/api/v1/me/preferences',headers:ownerHeaders})).json()).toMatchObject({scheduleReminders:reminders,appearance:{language:'English'}});
 expect((await app.inject({method:'GET',url:'/api/v1/me/preferences',headers:ownerHeaders})).json().sessionNotes[sessionId]).toEqual({body:'Ôn chương 1',remind:true});
 expect((await app.inject({method:'GET',url:'/api/v1/me/preferences',headers:otherHeaders})).json()).toEqual({});
 expect((await app.inject({method:'PUT',url:'/api/v1/me/preferences',headers:ownerHeaders,payload:{scheduleReminders:{...reminders,advanceMinutes:-1}}})).statusCode).toBe(400);
 }finally{await pool.query('DELETE FROM accounts WHERE id IN($1,$2)',[owner,other])}
})});
