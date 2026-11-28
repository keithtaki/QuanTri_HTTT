import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '@/database/prisma.service';
import { Prisma, Role } from '@prisma/client';
export const userSelect = {
  id: true,
  email: true,
  name: true,
  roles: true,
  active: true,
  departmentId: true,
  teams: { select: { teamId: true } },
} satisfies Prisma.UserSelect;
@Injectable()
export class UsersRepository {
  constructor(private readonly db: PrismaService) {}
  list() {
    return this.db.user.findMany({ select: userSelect, orderBy: { name: 'asc' } });
  }
  find(id: string) {
    return this.db.user.findUnique({ where: { id }, select: userSelect });
  }
  operators(teamId: string) {
    return this.db.user.findMany({
      where: {
        active: true,
        roles: { hasSome: [Role.TECHNICIAN, Role.MANAGER] },
        teams: { some: { teamId, team: { active: true } } },
      },
      select: userSelect,
      orderBy: { name: 'asc' },
    });
  }
  async save(
    data: {
      email?: string;
      name?: string;
      passwordHash?: string;
      roles?: Role[];
      active?: boolean;
      departmentId?: string | null;
    },
    teamIds: string[] | undefined,
    actorId: string,
    id?: string,
  ) {
    return this.db.$transaction(async (tx) => {
      if (
        data.departmentId &&
        !(await tx.department.findFirst({ where: { id: data.departmentId, active: true } }))
      )
        throw new BadRequestException('Phòng ban không hoạt động.');
      if (
        teamIds &&
        (await tx.team.count({ where: { id: { in: teamIds }, active: true } })) !== teamIds.length
      )
        throw new BadRequestException('Nhóm IT không hợp lệ.');
      const user = id
        ? await tx.user.update({ where: { id }, data })
        : await tx.user.create({
            data: {
              ...data,
              email: data.email!,
              name: data.name!,
              passwordHash: data.passwordHash!,
            },
          });
      if (teamIds) {
        await tx.teamMember.deleteMany({ where: { userId: user.id } });
        await tx.teamMember.createMany({
          data: teamIds.map((teamId) => ({ userId: user.id, teamId })),
        });
      }
      if (data.passwordHash || data.active === false)
        await tx.session.deleteMany({ where: { userId: user.id } });
      await tx.auditLog.create({
        data: {
          actorId,
          entity: 'User',
          entityId: user.id,
          action: id ? 'UPDATE' : 'CREATE',
          detail: { email: user.email, roles: user.roles, active: user.active },
        },
      });
      return tx.user.findUniqueOrThrow({ where: { id: user.id }, select: userSelect });
    });
  }
}
