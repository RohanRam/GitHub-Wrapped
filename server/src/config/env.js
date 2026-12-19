import 'dotenv/config';
import { z } from 'zod';

const schema = z.object({
  GITHUB_CLIENT_ID: z.string().min(1),
  GITHUB_CLIENT_SECRET: z.string().min(1),
  GITHUB_CALLBACK_URL: z.string().url(),
  TOKEN_ENCRYPTION_KEY: z.string().min(1),
  SESSION_SECRET: z.string().min(32),
  MONGODB_URI: z.string().min(1),
  CLIENT_URL: z.string().url().default('http://localhost:5173'),
  SERVER_PORT: z.coerce.number().int().positive().default(4000),
  NODE_ENV: z.enum(['development','test','production']).default('development'),
  AI_API_KEY: z.string().optional(),
  AI_API_BASE_URL: z.string().url().default('https://api.openai.com/v1'),
  AI_MODEL: z.string().default('gpt-4o-mini')
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  const missing = parsed.error.issues.map(issue => issue.path.join('.')).join(', ');
  throw new Error(`Invalid environment configuration. Check: ${missing}. Copy .env.example to .env and fill the required values.`);
}
export const env = parsed.data;
