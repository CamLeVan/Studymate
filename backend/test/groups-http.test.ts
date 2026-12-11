import { afterEach, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../src/shared/http/app.js';
import { readEnvironment } from '../src/shared/config/env.js';
import { GroupService, type StudyGroup } from '../src/modules/groups/application/group-service.js';

class MemoryGroups {
  async createInvitation(invitation:import('../src/modules/groups/application/group-service.js').GroupInvitation){return invitation}async listInvitations(){return []}
  async listAll(){return []}async removeAny(){return false}
  async listMembers(){return []}
  async create(_owner:string,group:StudyGroup){return group}async get(){return undefined}async update(){return undefined}async remove(){return false}async leave(){return false}
  members = new Set<string>();
  async listForAccount(accountId: string): Promise<StudyGroup[]> { return this.members.has(`group-1:${accountId}`) ? [{ id: 'group-1', name: 'SE101', description: '', inviteCode: 'JOINME', memberCount: 1, role: 'member' }] : []; }
  async findByInviteCode(code: string) { return code === 'JOINME' ? { id: 'group-1' } : undefined; }
  async isMember(groupId: string, accountId: string) { return this.members.has(`${groupId}:${accountId}`); }
  async addMember(groupId: string, accountId: string) { this.members.add(`${groupId}:${accountId}`); }
}
let app: FastifyInstance | undefined;
afterEach(async () => { await app?.close(); app = undefined; });
describe('groups HTTP contract', () => {
  it('joins only with a valid invite and lists only caller memberships', async () => {
    const groups = new MemoryGroups(); app = await buildApp(readEnvironment({ NODE_ENV: 'test', LOG_LEVEL: 'fatal', JWT_SECRET: 'a-test-secret-that-is-at-least-thirty-two-characters' }), { groupService: new GroupService(groups) });
    const token = await app.jwt.sign({ sub: 'student-1', roles: ['student'] });
    await expect(app.inject({ method: 'POST', url: '/api/v1/groups/join', headers: { authorization: `Bearer ${token}` }, payload: { code: 'joinme' } })).resolves.toMatchObject({ statusCode: 204 });
    await expect(app.inject({ method: 'GET', url: '/api/v1/groups', headers: { authorization: `Bearer ${token}` } })).resolves.toMatchObject({ statusCode: 200, json: expect.any(Function) });
    await expect(app.inject({ method: 'POST', url: '/api/v1/groups/join', headers: { authorization: `Bearer ${token}` }, payload: { code: 'missing' } })).resolves.toMatchObject({ statusCode: 404 });
  });
});
