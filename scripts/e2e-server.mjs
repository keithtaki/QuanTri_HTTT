import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
if (
  process.env.NODE_ENV !== 'test' ||
  !new URL(process.env.DATABASE_URL).pathname.endsWith('_test')
)
  throw new Error('E2E requires isolated test database.');
const root = process.cwd();
const env = {
  ...process.env,
  PORT: '5301',
  HOST: '127.0.0.1',
  APP_ORIGIN: 'http://localhost:5300',
  UPLOAD_DIR: resolve(root, '.data/e2e-uploads'),
  API_PROXY_TARGET: 'http://127.0.0.1:5301',
};
const api = spawn(process.execPath, [resolve(root, 'apps/api/dist/main.js')], {
  cwd: resolve(root, 'apps/api'),
  env,
  stdio: 'inherit',
});
const web = spawn(
  process.execPath,
  [
    resolve(root, 'node_modules/vite/bin/vite.js'),
    'apps/web',
    '--host',
    '127.0.0.1',
    '--port',
    '5300',
    '--strictPort',
  ],
  { cwd: root, env, stdio: 'inherit' },
);
for (const child of [api, web])
  child.on('error', (error) => {
    console.error(error.message);
    api.kill();
    web.kill();
    process.exitCode = 1;
  });
for (const signal of ['SIGINT', 'SIGTERM'])
  process.on(signal, () => {
    api.kill();
    web.kill();
  });
