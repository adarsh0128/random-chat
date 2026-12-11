import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  CLIENT_URL: z.string().url().default('http://localhost:5173'),
  ALLOWED_ORIGINS: z.string().default('http://localhost:5173'),
  MONGODB_URI: z.string().optional().default(''),
  MAX_CONNECTIONS_PER_IP: z.coerce.number().int().min(1).max(500).default(10),
  APP_VERSION: z.string().default('1.0.0'),
});

export type AppEnv = z.infer<typeof envSchema> & {
  allowedOriginsList: string[];
};

export function parseEnv(raw: NodeJS.ProcessEnv = process.env): AppEnv {
  const parsed = envSchema.safeParse(raw);
  if (!parsed.success) {
    const formatted = parsed.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${formatted}`);
  }

  const normalizeOrigin = (value: string): string => value.trim().replace(/\/+$/, '');

  const origins = parsed.data.ALLOWED_ORIGINS.split(',')
    .map(normalizeOrigin)
    .filter(Boolean);

  const normalizedClientUrl = parsed.data.CLIENT_URL ? normalizeOrigin(parsed.data.CLIENT_URL) : '';
  if (normalizedClientUrl && !origins.includes(normalizedClientUrl)) {
    origins.push(normalizedClientUrl);
  }

  return {
    ...parsed.data,
    allowedOriginsList: Array.from(new Set(origins)),
  };
}

export const env: AppEnv = parseEnv();
