import { existsSync } from 'node:fs';
for (const file of ['.env', '../../.env'])
  if (existsSync(file)) {
    process.loadEnvFile(file);
    break;
  }
export function settings() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) throw new Error('Thiếu DATABASE_URL. Xem .env.example.');
  const production = process.env.NODE_ENV === 'production';
  const origin = process.env.APP_ORIGIN ?? 'http://localhost:5173';
  if (production && !origin.startsWith('https://'))
    throw new Error('APP_ORIGIN phải dùng HTTPS trong production.');
  return {
    databaseUrl,
    production,
    origin,
    port: Number(process.env.PORT ?? 3001),
    sessionHours: Number(process.env.SESSION_HOURS ?? 8),
    uploadDir: process.env.UPLOAD_DIR ?? '../../.data/uploads',
  };
}
