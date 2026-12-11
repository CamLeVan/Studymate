import { z } from 'zod';

const environmentSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),
  JWT_SECRET: z.string().min(32).default('development-only-secret-must-be-replaced'),
  DATABASE_URL: z.string().url().optional(),
});

export type Environment = z.infer<typeof environmentSchema>;

export function readEnvironment(source: Record<string, string | undefined> = process.env): Environment {
  const environment = environmentSchema.parse(source);
  if (environment.NODE_ENV === 'production' && (!environment.DATABASE_URL || environment.JWT_SECRET === 'development-only-secret-must-be-replaced')) {
    throw new Error('DATABASE_URL and a non-default JWT_SECRET are required in production');
  }
  return environment;
}
