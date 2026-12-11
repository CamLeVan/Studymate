import { afterEach, describe, expect, it } from 'vitest';
import { newDb } from 'pg-mem';
import type { Pool } from 'pg';
import { applyMigrations } from '../src/shared/database/migration-runner.js';
import { PgAccountRepository } from '../src/modules/identity/infrastructure/pg-account-repository.js';

let pool: Pool | undefined;
afterEach(async () => { await pool?.end(); pool = undefined; });

describe('PgAccountRepository', () => {
  it('persists accounts with their role assignment', async () => {
    const adapter = newDb().adapters.createPg(); const database = new adapter.Pool(); pool = database;
    await applyMigrations(database);
    const repository = new PgAccountRepository(database);
    await repository.create({ id: '00000000-0000-0000-0000-000000000010', email: 's@vku.udn.vn', passwordHash: 'scrypt$test$test', status: 'active', roles: ['student'] });
    await expect(repository.findByEmail('s@vku.udn.vn')).resolves.toMatchObject({ email: 's@vku.udn.vn', roles: ['student'] });
  });
});
