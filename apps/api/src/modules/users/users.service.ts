import { ForbiddenException, Injectable } from '@nestjs/common';
import * as argon2 from 'argon2';
import { Role } from '@prisma/client';
import { UsersRepository } from './users.repository';
import { CreateUserDto, UpdateUserDto } from './dto/users.dto';
@Injectable()
export class UsersService {
  constructor(private readonly repo: UsersRepository) {}
  async list() {
    return (await this.repo.list()).map(this.present);
  }
  async operators(teamId: string) {
    return (await this.repo.operators(teamId)).map(this.present);
  }
  find(id: string) {
    return this.repo.find(id);
  }
  async save(dto: CreateUserDto | UpdateUserDto, actorId: string, id?: string) {
    if (id === actorId && (dto.active === false || (dto.roles && !dto.roles.includes(Role.ADMIN))))
      throw new ForbiddenException('Không thể tự khóa hoặc tự gỡ quyền quản trị.');
    const { password, teamIds, ...data } = dto;
    const user = await this.repo.save(
      {
        ...data,
        ...(data.email ? { email: data.email.toLowerCase().trim() } : {}),
        ...(password ? { passwordHash: await argon2.hash(password) } : {}),
      },
      teamIds,
      actorId,
      id,
    );
    return this.present(user);
  }
  private present(user: Awaited<ReturnType<UsersRepository['list']>>[number]) {
    const { teams, ...result } = user;
    return { ...result, teamIds: teams.map((t) => t.teamId) };
  }
}
