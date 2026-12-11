import { afterEach, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../src/shared/http/app.js';
import { readEnvironment } from '../src/shared/config/env.js';
import { SettingsService, type Setting } from '../src/modules/admin/application/settings-service.js';

let app: FastifyInstance | undefined;
afterEach(async () => { await app?.close(); app = undefined; });
describe('admin settings and audit HTTP', () => {
  it('rejects students and audits an administrator setting write', async () => {
    const values = new Map<string, Setting>();
    const actions: string[] = [];
    const repository = {
      list: async () => [...values.values()], get: async (key:string) => values.get(key),
      save: async (key:string,value:unknown,actorId:string) => { const item={key,value,updatedAt:new Date()}; values.set(key,item); actions.push(`${actorId}:upsert`); return item; },
      remove: async (key:string,actorId:string) => { const removed=values.delete(key); if(removed) actions.push(`${actorId}:delete`); return removed; },
      audit: async () => actions.map((action,index) => ({id:String(index),actorId:'admin-1',action,subjectType:'system_setting',subjectId:'test.flag',createdAt:new Date()})),
    };
    app=await buildApp(readEnvironment({NODE_ENV:'test',LOG_LEVEL:'fatal',JWT_SECRET:'a-test-secret-that-is-at-least-thirty-two-characters'}),{settingsService:new SettingsService(repository)});
    const student=await app.jwt.sign({sub:'student-1',roles:['student']});
    const admin=await app.jwt.sign({sub:'admin-1',roles:['admin']});
    const url='/api/v1/admin/settings/test.flag';
    expect((await app.inject({method:'PUT',url,headers:{authorization:`Bearer ${student}`},payload:{value:true}})).statusCode).toBe(403);
    expect((await app.inject({method:'PUT',url,headers:{authorization:`Bearer ${admin}`},payload:{value:true}})).statusCode).toBe(200);
    expect((await app.inject({method:'GET',url,headers:{authorization:`Bearer ${admin}`}})).json()).toMatchObject({key:'test.flag',value:true});
    expect((await app.inject({method:'GET',url:'/api/v1/admin/audit',headers:{authorization:`Bearer ${admin}`}})).json().items).toHaveLength(1);
    expect((await app.inject({method:'DELETE',url,headers:{authorization:`Bearer ${admin}`}})).statusCode).toBe(204);
  });
});
