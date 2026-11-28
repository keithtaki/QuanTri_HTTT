import { PrismaClient } from '@prisma/client';
import { mkdir, readFile, copyFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { hash } from './backup.mjs';
import { pg } from './pg-tools.mjs';
export async function restore(source, targetName, uploads) {
  if (!/^itsm_restore_[a-z0-9_]+$/.test(targetName))
    throw new Error(
      'Target must start with itsm_restore_ and contain only lowercase letters/digits/underscores.',
    );
  const dir = resolve(source),
    manifest = JSON.parse(await readFile(resolve(dir, 'manifest.json'), 'utf8'));
  if (
    manifest.version !== 1 ||
    manifest.dumpSha256 !== hash(await readFile(resolve(dir, 'database.dump')))
  )
    throw new Error('Invalid backup manifest or dump checksum.');
  for (const f of manifest.files) {
    if (!/^[a-f0-9-]{36}$/.test(f.key)) throw new Error('Invalid file key.');
    const bytes = await readFile(resolve(dir, 'uploads', f.key));
    if (bytes.length !== f.size || hash(bytes) !== f.sha256)
      throw new Error('Attachment checksum mismatch.');
  }
  await mkdir(resolve(uploads), { recursive: false });
  // createdb refuses an existing database; restoration never overwrites a database.
  pg('createdb', [targetName]);
  const target = new URL(process.env.DATABASE_URL);
  target.pathname = '/' + targetName;
  pg(
    'pg_restore',
    ['--no-owner', '--no-privileges', '--dbname', targetName, resolve(dir, 'database.dump')],
    target.toString(),
  );
  for (const f of manifest.files)
    await copyFile(resolve(dir, 'uploads', f.key), resolve(uploads, f.key));
  const db = new PrismaClient({ datasources: { db: { url: target.toString() } } });
  try {
    const counts = {
      users: await db.user.count(),
      tickets: await db.ticket.count(),
      events: await db.ticketEvent.count(),
      attachments: await db.attachment.count(),
      feedback: await db.feedback.count(),
      policies: await db.slaPolicy.count(),
    };
    if (JSON.stringify(counts) !== JSON.stringify(manifest.counts))
      throw new Error('Restored row counts do not match backup.');
    const metadata = await db.attachment.findMany();
    for (const a of metadata) {
      const f = manifest.files.find((f) => f.id === a.id && f.key === a.storageKey);
      if (
        !f ||
        a.size !== f.size ||
        hash(await readFile(resolve(uploads, a.storageKey))) !== f.sha256
      )
        throw new Error('Restored metadata and files do not match.');
    }
    return counts;
  } finally {
    await db.$disconnect();
  }
}
if (process.argv[1]?.replaceAll('\\', '/').endsWith('/restore.mjs')) {
  const [source, target, uploads] = process.argv.slice(2);
  if (!source || !target || !uploads)
    throw new Error(
      'Usage: restore.mjs <backup-directory> <new-itsm_restore_name> <new-uploads-directory>',
    );
  console.log('Khôi phục và đối chiếu thành công:', await restore(source, target, uploads));
}
