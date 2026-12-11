import { afterEach, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../src/shared/http/app.js';
import { readEnvironment } from '../src/shared/config/env.js';
import { ScheduleService, type ScheduleItem } from '../src/modules/schedule/application/schedule-service.js';

class MemorySchedule {
  async createPersonal(_id:string,item:ScheduleItem){return item}async updatePersonal(){return undefined}async removePersonal(){return false}async createCourseSession(item:ScheduleItem){return item}async updateCourseSession(){return undefined}async removeCourseSession(){return false}
  async listForAccount(accountId: string): Promise<ScheduleItem[]> {
    return accountId === 'student-1' ? [{ id: 'event-1', source: 'course', title: 'SE101 lecture', startsAt: new Date('2027-01-02T08:00:00Z'), endsAt: new Date('2027-01-02T10:00:00Z'), courseId: 'course-1', allDay: false }] : [];
  }
}
let app: FastifyInstance | undefined;
afterEach(async () => { await app?.close(); app = undefined; });

describe('schedule HTTP contract', () => {
  it('requires a token and valid time range before returning scoped events', async () => {
    app = await buildApp(readEnvironment({ NODE_ENV: 'test', LOG_LEVEL: 'fatal', JWT_SECRET: 'a-test-secret-that-is-at-least-thirty-two-characters' }), { scheduleService: new ScheduleService(new MemorySchedule()) });
    const token = await app.jwt.sign({ sub: 'student-1', roles: ['student'] });
    const response = await app.inject({ method: 'GET', url: '/api/v1/me/schedule?from=2027-01-01T00:00:00Z&to=2027-01-03T00:00:00Z', headers: { authorization: `Bearer ${token}` } });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ items: [expect.objectContaining({ id: 'event-1', source: 'course' })] });
    await expect(app.inject({ method: 'GET', url: '/api/v1/me/schedule?from=2027-01-03T00:00:00Z&to=2027-01-01T00:00:00Z', headers: { authorization: `Bearer ${token}` } })).resolves.toMatchObject({ statusCode: 400 });
  });
});
