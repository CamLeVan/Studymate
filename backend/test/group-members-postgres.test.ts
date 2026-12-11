import {randomUUID} from 'node:crypto';
import {afterAll,describe,expect,it} from 'vitest';
import {Pool} from 'pg';
import type {FastifyInstance} from 'fastify';
import {buildApp} from '../src/shared/http/app.js';
import {readEnvironment} from '../src/shared/config/env.js';
import {applyMigrations} from '../src/shared/database/migration-runner.js';
import {GroupService} from '../src/modules/groups/application/group-service.js';
import {PgGroupRepository} from '../src/modules/groups/infrastructure/pg-group-repository.js';

const pool=process.env.DATABASE_URL?new Pool({connectionString:process.env.DATABASE_URL}):undefined;
let app:FastifyInstance|undefined;
afterAll(async()=>{await app?.close();await pool?.end()});

describe.skipIf(!pool)('group members PostgreSQL',()=>{
  it('shows member names only to group members',async()=>{
    if(!pool)throw Error('DATABASE_URL required');await applyMigrations(pool);
    const owner=randomUUID(),outsider=randomUUID();
    await pool.query("INSERT INTO accounts(id,email,password_hash,status,created_at,updated_at) VALUES($1,$2,'test','active',NOW(),NOW()),($3,$4,'test','active',NOW(),NOW())",[owner,`${owner}@test.local`,outsider,`${outsider}@test.local`]);
    let groupId='';
    try{
      await pool.query("INSERT INTO profiles(account_id,display_name,created_at,updated_at) VALUES($1,'Group Owner',NOW(),NOW())",[owner]);
      app=await buildApp(readEnvironment({NODE_ENV:'test',LOG_LEVEL:'fatal',JWT_SECRET:'a-test-secret-that-is-at-least-thirty-two-characters'}),{groupService:new GroupService(new PgGroupRepository(pool))});
      const token=await app.jwt.sign({sub:owner,roles:['student']});const otherToken=await app.jwt.sign({sub:outsider,roles:['student']});
      const group=await app.inject({method:'POST',url:'/api/v1/groups',headers:{authorization:`Bearer ${token}`},payload:{name:'Study Group'}});
      expect(group.statusCode,group.body).toBe(201);
      groupId=group.json().id;
      const url=`/api/v1/groups/${groupId}/members`;
      const members=await app.inject({method:'GET',url,headers:{authorization:`Bearer ${token}`}});
      expect(members.json().items).toContainEqual(expect.objectContaining({accountId:owner,displayName:'Group Owner',role:'owner'}));
      expect((await app.inject({method:'GET',url,headers:{authorization:`Bearer ${otherToken}`}})).statusCode).toBe(404);
      expect((await app.inject({method:'GET',url:'/api/v1/admin/groups',headers:{authorization:`Bearer ${otherToken}`}})).statusCode).toBe(403);
      const adminToken=await app.jwt.sign({sub:outsider,roles:['admin']});
      expect((await app.inject({method:'GET',url:'/api/v1/admin/groups',headers:{authorization:`Bearer ${adminToken}`}})).json().items).toContainEqual(expect.objectContaining({id:groupId}));
      expect((await app.inject({method:'GET',url:`/api/v1/admin/groups/${groupId}/members`,headers:{authorization:`Bearer ${adminToken}`}})).json().items).toContainEqual(expect.objectContaining({accountId:owner}));
      expect((await app.inject({method:'DELETE',url:`/api/v1/admin/groups/${groupId}`,headers:{authorization:`Bearer ${adminToken}`}})).statusCode).toBe(204);
    }finally{if(groupId)await pool.query('DELETE FROM study_groups WHERE id=$1',[groupId]);await pool.query('DELETE FROM accounts WHERE id IN($1,$2)',[owner,outsider])}
  });
});
