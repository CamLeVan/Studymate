import { describe, expect, it } from 'vitest';
import { AuthService, AuthenticationError, RegistrationConflictError, type AccountRecord } from '../src/modules/identity/application/auth-service.js';

class MemoryAccounts {
  readonly accounts = new Map<string, AccountRecord>();
  async findByEmail(email: string) { return this.accounts.get(email); }
  async findById(id: string) { return [...this.accounts.values()].find((account) => account.id === id); }
  async create(account: AccountRecord) { this.accounts.set(account.email, account); }
  async activate(id:string){const account=await this.findById(id);if(account)account.status='active'}
  async updatePassword(id:string,hash:string){const account=await this.findById(id);if(account)account.passwordHash=hash}
  async remove(id:string){const account=await this.findById(id);return account?this.accounts.delete(account.email):false}
}

describe('AuthService', () => {
  it('registers a normalized student account without exposing a password hash', async () => {
    const repository = new MemoryAccounts(); const service = new AuthService(repository);
    await expect(service.register({ email: ' Student@VKU.UDN.VN ', password: 'SufficientLongPassword1!' }))
      .resolves.toMatchObject({ email: 'student@vku.udn.vn', roles: ['student'] });
    expect(repository.accounts.get('student@vku.udn.vn')?.passwordHash).not.toContain('SufficientLongPassword1!');
  });

  it('rejects duplicate accounts and locked/pending credentials', async () => {
    const repository = new MemoryAccounts(); const service = new AuthService(repository);
    await service.register({ email: 's@vku.udn.vn', password: 'SufficientLongPassword1!' });
    await expect(service.register({ email: 's@vku.udn.vn', password: 'SufficientLongPassword1!' })).rejects.toBeInstanceOf(RegistrationConflictError);
    await expect(service.authenticate('s@vku.udn.vn', 'SufficientLongPassword1!')).rejects.toBeInstanceOf(AuthenticationError);
  });
});
