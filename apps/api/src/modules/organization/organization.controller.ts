import { Body, Controller, Get, Param, Patch, Post, Req } from '@nestjs/common';
import { ApiOkResponse, ApiCreatedResponse, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Roles } from '../auth/auth.decorators';
import { AuthRequest } from '../auth/auth.types';
import { OrganizationService } from './organization.service';
import { NamedInputDto, NamedDto, OrganizationDto } from './dto/organization.dto';
@ApiTags('organization')
@Controller('organization')
export class OrganizationController {
  constructor(private readonly service: OrganizationService) {}
  @Get() @Roles(Role.ADMIN) @ApiOkResponse({ type: OrganizationDto }) list() {
    return this.service.list();
  }
  @Post('departments') @Roles(Role.ADMIN) @ApiCreatedResponse({ type: NamedDto }) createDepartment(
    @Body() dto: NamedInputDto,
    @Req() r: AuthRequest,
  ) {
    return this.service.save('departments', dto, r.actor.id);
  }
  @Patch('departments/:id') @Roles(Role.ADMIN) @ApiOkResponse({ type: NamedDto }) updateDepartment(
    @Param('id') id: string,
    @Body() dto: NamedInputDto,
    @Req() r: AuthRequest,
  ) {
    return this.service.save('departments', dto, r.actor.id, id);
  }
  @Post('teams') @Roles(Role.ADMIN) @ApiCreatedResponse({ type: NamedDto }) createTeam(
    @Body() dto: NamedInputDto,
    @Req() r: AuthRequest,
  ) {
    return this.service.save('teams', dto, r.actor.id);
  }
  @Patch('teams/:id') @Roles(Role.ADMIN) @ApiOkResponse({ type: NamedDto }) updateTeam(
    @Param('id') id: string,
    @Body() dto: NamedInputDto,
    @Req() r: AuthRequest,
  ) {
    return this.service.save('teams', dto, r.actor.id, id);
  }
}
