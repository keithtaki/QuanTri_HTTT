import { BadRequestException, Injectable } from '@nestjs/common';
import { CatalogRepository } from './catalog.repository';
import { OrganizationService } from '../organization/organization.service';
import { ServiceInputDto } from './dto/catalog.dto';
import { NamedInputDto } from '../organization/dto/organization.dto';
@Injectable()
export class CatalogService {
  constructor(
    private readonly repo: CatalogRepository,
    private readonly org: OrganizationService,
  ) {}
  async list(all = false) {
    const [services, rootCauses] = await this.repo.list(all);
    return {
      services: services.map(({ team, ...s }) => ({ ...s, teamName: team.name })),
      rootCauses,
    };
  }
  service(id: string) {
    return this.repo.service(id);
  }
  rootCause(id: string) {
    return this.repo.rootCause(id);
  }
  async saveService(dto: ServiceInputDto, actor: string, id?: string) {
    if (!(await this.org.activeTeam(dto.teamId)))
      throw new BadRequestException('Nhóm IT không hoạt động.');
    const { team, ...row } = await this.repo.saveService(dto, actor, id);
    return { ...row, teamName: team.name };
  }
  saveCause(dto: NamedInputDto, actor: string, id?: string) {
    return this.repo.saveCause(dto, actor, id);
  }
}
