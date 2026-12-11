import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export interface SqlExecutor {
  query(sql: string, values?: readonly unknown[]): Promise<{ rows: Array<{ name: string }> }>;
}

const defaultMigrationsDirectory = fileURLToPath(new URL('../../../migrations/', import.meta.url));

async function migrationFiles(directory: string): Promise<string[]> {
  const files = await readdir(directory);
  return files.filter((file) => /^\d+_.+\.sql$/.test(file)).sort();
}

export async function applyMigrations(
  database: SqlExecutor,
  migrationsDirectory = defaultMigrationsDirectory,
): Promise<string[]> {
  try {
    await database.query('SELECT name FROM schema_migrations LIMIT 1');
  } catch {
    await database.query(`
      CREATE TABLE schema_migrations (
      name TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL
      )
    `);
  }

  const applied = await database.query('SELECT name FROM schema_migrations');
  const appliedNames = new Set(applied.rows.map((row) => row.name));
  const executed: string[] = [];

  for (const file of await migrationFiles(migrationsDirectory)) {
    if (appliedNames.has(file)) continue;

    const sql = await readFile(join(migrationsDirectory, file), 'utf8');
    await database.query('BEGIN');
    try {
      await database.query(sql);
      await database.query('INSERT INTO schema_migrations (name, applied_at) VALUES ($1, NOW())', [file]);
      await database.query('COMMIT');
      executed.push(file);
    } catch (error) {
      await database.query('ROLLBACK');
      throw error;
    }
  }

  return executed;
}
