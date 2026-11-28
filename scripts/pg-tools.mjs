import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
export function pg(tool, args, urlValue = process.env.DATABASE_URL) {
  const url = new URL(urlValue);
  const bin =
    process.env.PG_BIN ??
    (process.platform === 'win32' && existsSync('C:/Program Files/PostgreSQL/18/bin')
      ? 'C:/Program Files/PostgreSQL/18/bin'
      : '');
  const executable = bin ? join(bin, tool + (process.platform === 'win32' ? '.exe' : '')) : tool;
  const env = {
    ...process.env,
    PGHOST: url.hostname,
    PGPORT: url.port || '5432',
    PGUSER: decodeURIComponent(url.username),
    PGPASSWORD: decodeURIComponent(url.password),
    PGDATABASE: decodeURIComponent(url.pathname.slice(1)),
  };
  const child = spawnSync(executable, args, { env, encoding: 'utf8' });
  if (child.error || child.status !== 0)
    throw new Error(tool + ' failed: ' + (child.error?.message ?? child.stderr));
  return child.stdout;
}
