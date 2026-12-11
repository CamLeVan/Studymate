import { afterEach, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../src/shared/http/app.js';
import { readEnvironment } from '../src/shared/config/env.js';
import { AuthService, type AccountRecord, type SessionRecord } from '../src/modules/identity/application/auth-service.js';

class MemoryAccounts {
  readonly values = new Map<string, AccountRecord>();
  async findByEmail(email: string) { return this.values.get(email); }
  async findById(id: string) { return [...this.values.values()].find((account) => account.id === id); }
  async create(account: AccountRecord) { this.values.set(account.email, account); }
  async activate(id:string){const account=await this.findById(id);if(account)account.status='active'}
  async updatePassword(id:string,hash:string){const account=await this.findById(id);if(account)account.passwordHash=hash}
  async remove(id:string){const account=await this.findById(id);return account?this.values.delete(account.email):false}
}
class MemorySessions {
  readonly values = new Map<string, SessionRecord>();
  async create(session: SessionRecord) { this.values.set(session.id, session); }
  async findActiveByTokenHash(tokenHash: string, now: Date) {
    return [...this.values.values()].find((session) => session.refreshTokenHash === tokenHash && !session.revokedAt && session.expiresAt > now);
  }
  async revoke(sessionId: string, revokedAt: Date) { const session = this.values.get(sessionId); if (session) session.revokedAt = revokedAt; }
}
let app: FastifyInstance | undefined;
afterEach(async () => { await app?.close(); app = undefined; });

describe('POST /api/v1/auth/register', () => {
  it('creates an account, normalizes email and hides credentials', async () => {
    const repository = new MemoryAccounts();
    app = await buildApp(readEnvironment({ NODE_ENV: 'test', LOG_LEVEL: 'fatal' }), { authService: new AuthService(repository, new MemorySessions()) });
    const response = await app.inject({ method: 'POST', url: '/api/v1/auth/register', payload: { email: 'User@VKU.UDN.VN', password: 'SufficientLongPassword1!' } });
    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({ account: { email: 'user@vku.udn.vn', roles: ['student'] } });
    expect(JSON.stringify(response.json())).not.toContain('SufficientLongPassword1!');
  });

  it('returns contract errors for invalid and duplicate requests', async () => {
    const repository = new MemoryAccounts();
    app = await buildApp(readEnvironment({ NODE_ENV: 'test', LOG_LEVEL: 'fatal' }), { authService: new AuthService(repository, new MemorySessions()) });
    await app.inject({ method: 'POST', url: '/api/v1/auth/register', payload: { email: 'u@vku.udn.vn', password: 'SufficientLongPassword1!' } });
    await expect(app.inject({ method: 'POST', url: '/api/v1/auth/register', payload: { email: 'bad', password: 'short' } })).resolves.toMatchObject({ statusCode: 400 });
    await expect(app.inject({ method: 'POST', url: '/api/v1/auth/register', payload: { email: 'u@vku.udn.vn', password: 'SufficientLongPassword1!' } })).resolves.toMatchObject({ statusCode: 409 });
  });

  it('issues a short-lived access token only for an active account', async () => {
    const repository = new MemoryAccounts();
    app = await buildApp(readEnvironment({ NODE_ENV: 'test', LOG_LEVEL: 'fatal', JWT_SECRET: 'a-test-secret-that-is-at-least-thirty-two-characters' }), { authService: new AuthService(repository, new MemorySessions()) });
    await app.inject({ method: 'POST', url: '/api/v1/auth/register', payload: { email: 'active@vku.udn.vn', password: 'SufficientLongPassword1!' } });
    const account = repository.values.get('active@vku.udn.vn');
    if (!account) throw new Error('Expected registered test account');
    account.status = 'active';
    const response = await app.inject({ method: 'POST', url: '/api/v1/auth/login', payload: { email: account.email, password: 'SufficientLongPassword1!' } });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({ tokenType: 'Bearer', expiresIn: 900, account: { email: account.email } });
    expect(response.json().refreshToken).toEqual(expect.any(String));
    expect(app.jwt.verify(response.json().accessToken)).toMatchObject({ sub: account.id, roles: ['student'] });
  });

  it('rotates a refresh token once and invalidates it on logout', async () => {
    const repository = new MemoryAccounts();
    app = await buildApp(readEnvironment({ NODE_ENV: 'test', LOG_LEVEL: 'fatal', JWT_SECRET: 'a-test-secret-that-is-at-least-thirty-two-characters' }), { authService: new AuthService(repository, new MemorySessions()) });
    await app.inject({ method: 'POST', url: '/api/v1/auth/register', payload: { email: 'rotate@vku.udn.vn', password: 'SufficientLongPassword1!' } });
    const account = repository.values.get('rotate@vku.udn.vn');
    if (!account) throw new Error('Expected registered test account');
    account.status = 'active';
    const login = await app.inject({ method: 'POST', url: '/api/v1/auth/login', payload: { email: account.email, password: 'SufficientLongPassword1!' } });
    const initialToken = login.json().refreshToken;
    const refresh = await app.inject({ method: 'POST', url: '/api/v1/auth/refresh', payload: { refreshToken: initialToken } });
    expect(refresh.statusCode).toBe(200);
    expect(refresh.json().refreshToken).not.toBe(initialToken);
    await expect(app.inject({ method: 'POST', url: '/api/v1/auth/refresh', payload: { refreshToken: initialToken } })).resolves.toMatchObject({ statusCode: 401 });
    await expect(app.inject({ method: 'POST', url: '/api/v1/auth/logout', payload: { refreshToken: refresh.json().refreshToken } })).resolves.toMatchObject({ statusCode: 204 });
    await expect(app.inject({ method: 'POST', url: '/api/v1/auth/refresh', payload: { refreshToken: refresh.json().refreshToken } })).resolves.toMatchObject({ statusCode: 401 });
  });
});
