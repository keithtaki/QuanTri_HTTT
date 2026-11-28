import { PrismaClient } from '@prisma/client';
import { mkdir, readFile, writeFile, copyFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { pg } from './pg-tools.mjs';
export const hash = (buffer) => createHash('sha256').update(buffer).digest('hex');
export async function backup(destination) {
  if (process.env.MAINTENANCE_CONFIRMED !== '1')
    throw new Error('Stop API/writers and set MAINTENANCE_CONFIRMED=1 before backup.');
  const dir = resolve(destination);
  await mkdir(dir, { recursive: false });
  await mkdir(resolve(dir, 'uploads'));
  const db = new PrismaClient();
  try {
    const attachments = await db.attachment.findMany();
    const files = [];
    pg('pg_dump', [
      '--format=custom',
      '--no-owner',
      '--no-privileges',
      '--file',
      resolve(dir, 'database.dump'),
    ]);
    for (const a of attachments) {
      if (!/^[a-f0-9-]{36}$/.test(a.storageKey)) throw new Error('Invalid storage key.');
      const source = resolve(process.env.UPLOAD_DIR ?? '.data/uploads', a.storageKey);
      const bytes = await readFile(source);
      if (bytes.length !== a.size) throw new Error('Attachment size mismatch.');
      await copyFile(source, resolve(dir, 'uploads', a.storageKey));
      files.push({ id: a.id, key: a.storageKey, size: bytes.length, sha256: hash(bytes) });
    }
    const counts = {
      users: await db.user.count(),
      tickets: await db.ticket.count(),
      events: await db.ticketEvent.count(),
      attachments: await db.attachment.count(),
      feedback: await db.feedback.count(),
      policies: await db.slaPolicy.count(),
    };
    const manifest = {
      version: 1,
      createdAt: new Date().toISOString(),
      database: new URL(process.env.DATABASE_URL).pathname.slice(1),
      dumpSha256: hash(await readFile(resolve(dir, 'database.dump'))),
      counts,
      files,
    };
    await writeFile(resolve(dir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
    return manifest;
  } finally {
    await db.$disconnect();
  }
}
if (process.argv[1]?.replaceAll('\\', '/').endsWith('/backup.mjs')) {
  if (!process.argv[2]) throw new Error('Usage: backup.mjs <new-directory>');
  const manifest = await backup(process.argv[2]);
  console.log('Đã sao lưu CSDL và ' + manifest.files.length + ' tệp có checksum.');
}
