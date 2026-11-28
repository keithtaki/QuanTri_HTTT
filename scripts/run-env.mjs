import { existsSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
if (existsSync('.env')) process.loadEnvFile('.env');
const argv = process.argv.slice(2);
if (argv[0] === '--test') {
  argv.shift();
  const url = process.env.TEST_DATABASE_URL;
  if (!url || !new URL(url).pathname.endsWith('_test') || url === process.env.DATABASE_URL)
    throw new Error('TEST_DATABASE_URL phải là CSDL riêng có tên kết thúc bằng _test.');
  process.env.DATABASE_URL = url;
  process.env.NODE_ENV = 'test';
}
const [command, ...args] = argv;
const npm = command === 'npm';
const npmCli =
  process.env.npm_execpath ??
  join(dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npm-cli.js');
const child = spawn(npm ? process.execPath : command, npm ? [npmCli, ...args] : args, {
  stdio: 'inherit',
  env: process.env,
  shell: false,
});
child.on('error', (error) => {
  console.error(error.message);
  process.exitCode = 1;
});
child.on('exit', (code) => {
  process.exitCode = code ?? 1;
});
