import { afterEach, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../src/shared/http/app.js';
import { readEnvironment } from '../src/shared/config/env.js';
import { NotificationService, type Notification } from '../src/modules/notifications/application/notification-service.js';

let app: FastifyInstance | undefined;
afterEach(async () => { await app?.close(); });

describe('body-less requests from mobile clients', () => {
  it('accepts Content-Type: application/json with an empty body and rejects malformed JSON with 400', async () => {
    const accountId = '11111111-1111-4111-8111-111111111111';
    const rows = new Map<string, Notification>();
    app = await buildApp(readEnvironment({ NODE_ENV: 'test', LOG_LEVEL: 'fatal', JWT_SECRET: 'a-test-secret-that-is-at-least-thirty-two-characters' }), {
      notificationService: new NotificationService({
        list: async () => [...rows.values()],
        create: async (_id, value) => { rows.set(value.id, value); return value; },
        markRead: async (_id, key) => { const row = rows.get(key); if (!row) return false; row.readAt = new Date(); return true; },
        remove: async (_id, key) => rows.delete(key),
      }),
    });
    const token = await app.jwt.sign({ sub: accountId, roles: ['student'] });
    const headers = { authorization: `Bearer ${token}`, 'content-type': 'application/json' };
    const created = await app.inject({ method: 'POST', url: '/api/v1/notifications', headers: { ...headers, authorization: `Bearer ${await app.jwt.sign({ sub: 'admin', roles: ['admin'] })}` }, payload: { accountId, title: 'T', body: 'B' } });
    const id = created.json().id as string;
    expect((await app.inject({ method: 'PATCH', url: `/api/v1/notifications/${id}/read`, headers })).statusCode).toBe(204);
    expect((await app.inject({ method: 'DELETE', url: `/api/v1/notifications/${id}`, headers })).statusCode).toBe(204);
    expect((await app.inject({ method: 'POST', url: '/api/v1/notifications', headers, payload: '{bad' })).statusCode).toBe(400);
  });
});
