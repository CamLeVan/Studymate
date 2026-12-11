import { afterEach, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../src/shared/http/app.js';
import { readEnvironment } from '../src/shared/config/env.js';

let app: FastifyInstance | undefined;

afterEach(async () => {
  await app?.close();
  app = undefined;
});

describe('GET /health', () => {
  it('returns a backend readiness payload without external credentials', async () => {
    app = await buildApp(readEnvironment({ NODE_ENV: 'test', LOG_LEVEL: 'fatal' }));

    const response = await app.inject({ method: 'GET', url: '/health' });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ status: 'ok', service: 'studymate-backend' });
  });
});

describe('environment validation', () => {
  it('rejects an invalid network port before the server starts', () => {
    expect(() => readEnvironment({ PORT: '70000' })).toThrow();
  });
});
