import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
const projectRoot = resolve(__dirname, '../../../..');
for (const file of [resolve(projectRoot, '.env')])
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
  const port = Number(process.env.PORT ?? 3001),
    sessionHours = Number(process.env.SESSION_HOURS ?? 8),
    trustProxyHops = Number(process.env.TRUST_PROXY_HOPS ?? 0);
  if (
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535 ||
    !Number.isFinite(sessionHours) ||
    sessionHours < 1 ||
    sessionHours > 168 ||
    ![0, 1].includes(trustProxyHops)
  )
    throw new Error('PORT, SESSION_HOURS hoặc TRUST_PROXY_HOPS không hợp lệ.');
  return {
    databaseUrl,
    production,
    origin,
    port,
    sessionHours,
    trustProxyHops,
    host: process.env.HOST ?? '127.0.0.1',
    uploadDir: resolve(projectRoot, process.env.UPLOAD_DIR ?? '.data/uploads'),
  };
}
