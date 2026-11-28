import { Injectable } from '@nestjs/common';
import { Priority } from '@prisma/client';
import { PrismaService } from '@/database/prisma.service';
import { SlaPolicyInputDto } from './dto/sla.dto';
@Injectable()
export class SlaRepository {
  constructor(private readonly db: PrismaService) {}
  list() {
    return this.db.slaPolicy.findMany({ orderBy: { createdAt: 'desc' } });
  }
  async select(serviceId: string, priority: Priority) {
    const specific = await this.db.slaPolicy.findFirst({
      where: { scopeKey: serviceId, priority },
      orderBy: { version: 'desc' },
    });
    return (
      specific ??
      this.db.slaPolicy.findFirst({
        where: { scopeKey: '*', priority },
        orderBy: { version: 'desc' },
      })
    );
  }
  save(dto: SlaPolicyInputDto, actorId: string) {
    return this.db.$transaction(async (tx) => {
      const scopeKey = dto.serviceId ?? '*';
      const previous = await tx.slaPolicy.findFirst({
        where: { scopeKey, priority: dto.priority },
        orderBy: { version: 'desc' },
      });
      const row = await tx.slaPolicy.create({
        data: { ...dto, scopeKey, version: (previous?.version ?? 0) + 1 },
      });
      await tx.auditLog.create({
        data: {
          actorId,
          entity: 'SlaPolicy',
          entityId: row.id,
          action: 'VERSION_CREATED',
          detail: { ...dto, version: row.version },
        },
      });
      return row;
    });
  }
}
