import { afterEach, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../src/shared/http/app.js';
import { readEnvironment } from '../src/shared/config/env.js';
import { CourseService, type CourseRecord } from '../src/modules/academic/application/course-service.js';

class MemoryCourses {
  async listAll():Promise<CourseRecord[]>{return []}async get(){return undefined}async create(course:CourseRecord){return course}async update(){return undefined}async remove(){return false}async enroll(){return}async unenroll(){return false}
  async listActiveForAccount(accountId: string): Promise<CourseRecord[]> {
    return accountId === 'student-1' ? [
      { id: 'course-1', code: 'SE101', title: 'Software Engineering', description: '', credits: 3, status: 'active' },
      { id: 'course-2', code: 'DB201', title: 'Database Systems', description: '', credits: 3, status: 'active' },
    ] : [];
  }
}
let app: FastifyInstance | undefined;
afterEach(async () => { await app?.close(); app = undefined; });

describe('course HTTP contract', () => {
  it('limits catalog results to the authenticated enrollment and validates search', async () => {
    app = await buildApp(readEnvironment({ NODE_ENV: 'test', LOG_LEVEL: 'fatal', JWT_SECRET: 'a-test-secret-that-is-at-least-thirty-two-characters' }), { courseService: new CourseService(new MemoryCourses()) });
    const token = await app.jwt.sign({ sub: 'student-1', roles: ['student'] });
    const response = await app.inject({ method: 'GET', url: '/api/v1/me/courses?query=database', headers: { authorization: `Bearer ${token}` } });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ items: [expect.objectContaining({ code: 'DB201' })] });
    await expect(app.inject({ method: 'GET', url: '/api/v1/me/courses' })).resolves.toMatchObject({ statusCode: 401 });
  });
});
