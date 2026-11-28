import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/database/prisma.service';
import { ServiceInputDto } from './dto/catalog.dto';
import { NamedInputDto } from '../organization/dto/organization.dto';
@Injectable()
export class CatalogRepository {
  constructor(private readonly db: PrismaService) {}
  list(all: boolean) {
    return this.db.$transaction([
      this.db.service.findMany({
        where: all ? {} : { active: true, team: { active: true } },
        include: { team: true },
        orderBy: { name: 'asc' },
      }),
      this.db.rootCause.findMany({ where: all ? {} : { active: true }, orderBy: { name: 'asc' } }),
    ]);
  }
  service(id: string) {
    return this.db.service.findFirst({ where: { id, active: true, team: { active: true } } });
  }
  rootCause(id: string) {
    return this.db.rootCause.findFirst({ where: { id, active: true } });
  }
  saveService(data: ServiceInputDto, actorId: string, id?: string) {
    return this.db.$transaction(async (tx) => {
      const row = await (id
        ? tx.service.update({ where: { id }, data, include: { team: true } })
        : tx.service.create({ data, include: { team: true } }));
      await tx.auditLog.create({
        data: {
          actorId,
          entity: 'Service',
          entityId: row.id,
          action: id ? 'UPDATE' : 'CREATE',
          detail: { name: row.name, active: row.active },
        },
      });
      return row;
    });
  }
  saveCause(data: NamedInputDto, actorId: string, id?: string) {
    return this.db.$transaction(async (tx) => {
      const row = await (id
        ? tx.rootCause.update({ where: { id }, data })
        : tx.rootCause.create({ data }));
      await tx.auditLog.create({
        data: {
          actorId,
          entity: 'RootCause',
          entityId: row.id,
          action: id ? 'UPDATE' : 'CREATE',
          detail: { name: row.name, active: row.active },
        },
      });
      return row;
    });
  }
}
