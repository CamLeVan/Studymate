import { randomUUID } from 'node:crypto';
import { afterAll, describe, expect, it } from 'vitest';
import { Pool } from 'pg';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../src/shared/http/app.js';
import { readEnvironment } from '../src/shared/config/env.js';
import { applyMigrations } from '../src/shared/database/migration-runner.js';
import { AssignmentService } from '../src/modules/assignments/application/assignment-service.js';
import { PgAssignmentRepository } from '../src/modules/assignments/infrastructure/pg-assignment-repository.js';

const pool=process.env.DATABASE_URL?new Pool({connectionString:process.env.DATABASE_URL}):undefined;
let app:FastifyInstance|undefined;
afterAll(async()=>{await app?.close();await pool?.end()});

describe.skipIf(!pool)('assignment comments PostgreSQL',()=>{
  it('persists enrolled student comments and rejects outsiders',async()=>{
    if(!pool)throw Error('DATABASE_URL required');
    await applyMigrations(pool);
    const student=randomUUID(),outsider=randomUUID(),course=randomUUID(),assignment=randomUUID();
    await pool.query("INSERT INTO accounts(id,email,password_hash,status,created_at,updated_at) VALUES($1,$2,'test','active',NOW(),NOW()),($3,$4,'test','active',NOW(),NOW())",[student,`${student}@test.local`,outsider,`${outsider}@test.local`]);
    try{
      await pool.query("INSERT INTO courses(id,code,title,description,credits,status,created_at,updated_at) VALUES($1,$2,'Course','',3,'active',NOW(),NOW())",[course,course.slice(0,8)]);
      await pool.query('INSERT INTO course_enrollments(course_id,account_id,enrolled_at) VALUES($1,$2,NOW())',[course,student]);
      await pool.query("INSERT INTO assignments(id,course_id,title,instructions,created_at,updated_at) VALUES($1,$2,'Essay','Write an essay',NOW(),NOW())",[assignment,course]);
      app=await buildApp(readEnvironment({NODE_ENV:'test',LOG_LEVEL:'fatal',JWT_SECRET:'a-test-secret-that-is-at-least-thirty-two-characters'}),{assignmentService:new AssignmentService(new PgAssignmentRepository(pool))});
      const studentToken=await app.jwt.sign({sub:student,roles:['student']});
      const outsiderToken=await app.jwt.sign({sub:outsider,roles:['student']});
      const post=await app.inject({method:'POST',url:`/api/v1/assignments/${assignment}/comments`,headers:{authorization:`Bearer ${studentToken}`},payload:{body:'My question'}});
      expect(post.statusCode,post.body).toBe(201);
      const listed=await app.inject({method:'GET',url:`/api/v1/assignments/${assignment}/comments`,headers:{authorization:`Bearer ${studentToken}`}});
      expect(listed.json().items).toContainEqual(expect.objectContaining({body:'My question',authorId:student}));
      expect((await app.inject({method:'GET',url:`/api/v1/assignments/${assignment}/comments`,headers:{authorization:`Bearer ${outsiderToken}`}})).statusCode).toBe(404);
    }finally{await pool.query('DELETE FROM accounts WHERE id IN($1,$2)',[student,outsider]);await pool.query('DELETE FROM courses WHERE id=$1',[course])}
  });
});
