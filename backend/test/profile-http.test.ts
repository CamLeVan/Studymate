import { afterEach, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../src/shared/http/app.js';
import { readEnvironment } from '../src/shared/config/env.js';
import { ProfileService, type ProfileRecord } from '../src/modules/profile/application/profile-service.js';

class MemoryProfiles {
  readonly values = new Map<string, ProfileRecord>();
  async findByAccountId(accountId: string) { return this.values.get(accountId); }
  async upsert(profile: ProfileRecord) { this.values.set(profile.accountId, profile); return profile; }
  async remove(accountId:string){return this.values.delete(accountId)}
}
let app: FastifyInstance | undefined;
afterEach(async () => { await app?.close(); app = undefined; });

describe('profile HTTP contract', () => {
  it('requires JWT and stores only the calling account profile', async () => {
    const profiles = new MemoryProfiles();
    app = await buildApp(readEnvironment({ NODE_ENV: 'test', LOG_LEVEL: 'fatal', JWT_SECRET: 'a-test-secret-that-is-at-least-thirty-two-characters' }), { profileService: new ProfileService(profiles) });
    await expect(app.inject({ method: 'GET', url: '/api/v1/me/profile' })).resolves.toMatchObject({ statusCode: 401 });
    const token = await app.jwt.sign({ sub: '4a5ee45e-9f2a-4c43-a9d4-7db3d8d96fea', roles: ['student'] });
    const response = await app.inject({ method: 'PUT', url: '/api/v1/me/profile', headers: { authorization: `Bearer ${token}` }, payload: { displayName: 'Nguyen Van A', locale: 'vi' } });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({ accountId: '4a5ee45e-9f2a-4c43-a9d4-7db3d8d96fea', displayName: 'Nguyen Van A', timezone: 'Asia/Ho_Chi_Minh' });
    await expect(app.inject({ method: 'PUT', url: '/api/v1/me/profile', headers: { authorization: `Bearer ${token}` }, payload: { displayName: '' } })).resolves.toMatchObject({ statusCode: 400 });
  });
});
