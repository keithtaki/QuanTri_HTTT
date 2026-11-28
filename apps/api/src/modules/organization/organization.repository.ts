import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/database/prisma.service';
import { NamedInputDto } from './dto/organization.dto';
@Injectable()
export class OrganizationRepository {
  constructor(private readonly db: PrismaService) {}
  list() {
    return this.db.$transaction([
      this.db.department.findMany({ orderBy: { name: 'asc' } }),
      this.db.team.findMany({ orderBy: { name: 'asc' } }),
    ]);
  }
  async save(kind: 'departments' | 'teams', data: NamedInputDto, actorId: string, id?: string) {
    return this.db.$transaction(async (tx) => {
      const entity =
        kind === 'departments'
          ? await (id
              ? tx.department.update({ where: { id }, data })
              : tx.department.create({ data }))
          : await (id ? tx.team.update({ where: { id }, data }) : tx.team.create({ data }));
      await tx.auditLog.create({
        data: {
          actorId,
          entity: kind,
          entityId: entity.id,
          action: id ? 'UPDATE' : 'CREATE',
          detail: { name: entity.name, active: entity.active },
        },
      });
      return entity;
    });
  }
  teamIds(userId: string) {
    return this.db.teamMember.findMany({
      where: { userId, team: { active: true } },
      select: { teamId: true },
    });
  }
  async activeTeam(id: string) {
    return this.db.team.findFirst({ where: { id, active: true } });
  }
}
