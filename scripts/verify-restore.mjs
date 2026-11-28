import { PrismaClient } from '@prisma/client';
import { mkdir, writeFile, unlink } from 'node:fs/promises';
import { resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { backup } from './backup.mjs';
import { restore } from './restore.mjs';
import { pg } from './pg-tools.mjs';
if (
  process.env.NODE_ENV !== 'test' ||
  !new URL(process.env.DATABASE_URL).pathname.endsWith('_test')
)
  throw new Error('Requires isolated test database.');
const id = randomUUID(),
  root = resolve('.data/restore-check-' + id);
await mkdir(root, { recursive: true });
await mkdir(resolve(root, 'source-uploads'));
process.env.UPLOAD_DIR = resolve(root, 'source-uploads');
process.env.MAINTENANCE_CONFIRMED = '1';
const db = new PrismaClient();
let user, team, service, ticket;
const target = 'itsm_restore_' + id.replaceAll('-', '');
try {
  user = await db.user.create({
    data: {
      email: id + '@restore.test',
      name: 'Restore fixture',
      passwordHash: 'disabled-test-fixture',
      active: false,
    },
  });
  team = await db.team.create({ data: { name: id } });
  service = await db.service.create({ data: { name: id, teamId: team.id } });
  const bytes = Buffer.from('Minh chứng phục hồi dữ liệu ITSM.', 'utf8');
  await writeFile(resolve(process.env.UPLOAD_DIR, id), bytes);
  ticket = await db.ticket.create({
    data: {
      requestId: id,
      fingerprint: id,
      title: 'Restore fixture',
      description: 'Restore fixture',
      type: 'SERVICE_REQUEST',
      impact: 3,
      urgency: 3,
      priority: 'P4',
      requesterId: user.id,
      teamId: team.id,
      serviceId: service.id,
      responseTargetMinutes: 480,
      resolutionTargetMinutes: 2880,
      attachments: {
        create: {
          actorId: user.id,
          actorName: user.name,
          filename: 'evidence.txt',
          storageKey: id,
          contentType: 'text/plain',
          size: bytes.length,
        },
      },
    },
  });
  const manifest = await backup(resolve(root, 'backup'));
  const counts = await restore(resolve(root, 'backup'), target, resolve(root, 'restored-uploads'));
  await writeFile(
    resolve(root, 'verification.json'),
    JSON.stringify({ passed: true, counts, attachmentsVerified: manifest.files.length }, null, 2),
  );
  console.log(
    'PASS: PostgreSQL dump/restore, row counts, attachment metadata, byte size and SHA-256.',
  );
} finally {
  if (ticket) await db.ticket.delete({ where: { id: ticket.id } });
  if (service) await db.service.delete({ where: { id: service.id } });
  if (team) await db.team.delete({ where: { id: team.id } });
  if (user) await db.user.delete({ where: { id: user.id } });
  await db.$disconnect();
  await unlink(resolve(process.env.UPLOAD_DIR, id)).catch(() => {});
  pg('dropdb', ['--if-exists', target]);
}
