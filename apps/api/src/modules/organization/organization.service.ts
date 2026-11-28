import { Injectable } from '@nestjs/common';
import { OrganizationRepository } from './organization.repository';
import { NamedInputDto } from './dto/organization.dto';
@Injectable()
export class OrganizationService {
  constructor(private readonly repo: OrganizationRepository) {}
  async list() {
    const [departments, teams] = await this.repo.list();
    return { departments, teams };
  }
  save(kind: 'departments' | 'teams', data: NamedInputDto, actorId: string, id?: string) {
    return this.repo.save(kind, data, actorId, id);
  }
  async teamIds(userId: string) {
    return (await this.repo.teamIds(userId)).map((row) => row.teamId);
  }
  activeTeam(id: string) {
    return this.repo.activeTeam(id);
  }
}
