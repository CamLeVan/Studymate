import { afterEach, describe, expect, it } from 'vitest';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { newDb } from 'pg-mem';
import type { Pool } from 'pg';
import { applyMigrations } from '../src/shared/database/migration-runner.js';
import type { SqlExecutor } from '../src/shared/database/migration-runner.js';

let pool: Pool | undefined;
let temporaryDirectory: string | undefined;

afterEach(async () => {
  await pool?.end();
  pool = undefined;
  if (temporaryDirectory) await rm(temporaryDirectory, { recursive: true, force: true });
  temporaryDirectory = undefined;
});

describe('database migrations', () => {
  it('applies each migration once and records it', async () => {
    const memoryDatabase = newDb();
    const adapter = memoryDatabase.adapters.createPg();
    const database = new adapter.Pool();
    pool = database;

    await expect(applyMigrations(database)).resolves.toEqual(['0001_platform.sql', '0002_identity.sql', '0003_profiles.sql', '0004_academic_catalog.sql', '0005_schedule.sql', '0006_groups.sql', '0007_documents.sql', '0008_assignments.sql', '0009_assessments.sql', '0010_notifications_admin.sql', '0011_group_collaboration.sql', '0012_quiz_attempts.sql', '0013_identity_codes.sql', '0014_assignment_comments.sql', '0015_document_moderation.sql', '0016_batch2_core.sql', '0017_notification_broadcasts.sql', '0018_feedback.sql', '0019_user_preferences.sql', '0020_class_sections.sql', '0021_section_enrollments.sql','0022_group_auth_profile_extras.sql']);
    await expect(applyMigrations(database)).resolves.toEqual([]);

    const migrations = await database.query('SELECT name FROM schema_migrations');
    expect(migrations.rows.map((row: {name:string}) => row.name).sort()).toEqual(['0001_platform.sql', '0002_identity.sql', '0003_profiles.sql', '0004_academic_catalog.sql', '0005_schedule.sql', '0006_groups.sql', '0007_documents.sql', '0008_assignments.sql', '0009_assessments.sql', '0010_notifications_admin.sql', '0011_group_collaboration.sql', '0012_quiz_attempts.sql', '0013_identity_codes.sql', '0014_assignment_comments.sql', '0015_document_moderation.sql', '0016_batch2_core.sql', '0017_notification_broadcasts.sql', '0018_feedback.sql', '0019_user_preferences.sql', '0020_class_sections.sql', '0021_section_enrollments.sql','0022_group_auth_profile_extras.sql']);

    const roleRows = await database.query('SELECT code FROM roles ORDER BY code');
    expect(roleRows.rows).toEqual([
      { code: 'admin' },
      { code: 'lecturer' },
      { code: 'student' },
      { code: 'super_admin' },
    ]);

    await expect(
      database.query(
        `INSERT INTO outbox_events (id, source_module, event_type, payload, occurred_at)
         VALUES ('00000000-0000-0000-0000-000000000001', 'identity', 'account.created', '{}', NOW())`,
      ),
    ).resolves.toBeDefined();
  });

  it('rolls back a failing migration and does not mark it as applied', async () => {
    temporaryDirectory = await mkdtemp(join(tmpdir(), 'studymate-migration-'));
    await writeFile(
      join(temporaryDirectory, '0001_failing.sql'),
      'SELECT trigger_failure;',
    );
    const statements: string[] = [];
    let ledgerExists = false;
    const database: SqlExecutor = {
      query: async (sql) => {
        const statement = sql.trim();
        statements.push(statement);
        if (statement.startsWith('SELECT name FROM schema_migrations') && !ledgerExists) {
          throw new Error('schema_migrations does not exist');
        }
        if (statement.startsWith('CREATE TABLE schema_migrations')) {
          ledgerExists = true;
        }
        if (statement.includes('trigger_failure')) throw new Error('forced migration failure');
        return { rows: [] };
      },
    };

    await expect(applyMigrations(database, temporaryDirectory)).rejects.toThrow();
    expect(statements).toContain('ROLLBACK');
    expect(statements.some((statement) => statement.startsWith('INSERT INTO schema_migrations'))).toBe(false);
  });
});
