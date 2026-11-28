import { Body, Controller, Get, Param, Patch, Post, Req } from '@nestjs/common';
import { ApiOkResponse, ApiCreatedResponse, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Roles } from '../auth/auth.decorators';
import { AuthRequest } from '../auth/auth.types';
import { CatalogService } from './catalog.service';
import { ServiceInputDto, ServiceDto, CatalogDto } from './dto/catalog.dto';
import { NamedInputDto, NamedDto } from '../organization/dto/organization.dto';
@ApiTags('catalog')
@Controller('catalog')
export class CatalogController {
  constructor(private readonly service: CatalogService) {}
  @Get() @ApiOkResponse({ type: CatalogDto }) list() {
    return this.service.list();
  }
  @Get('admin') @Roles(Role.ADMIN) @ApiOkResponse({ type: CatalogDto }) adminList() {
    return this.service.list(true);
  }
  @Post('services') @Roles(Role.ADMIN) @ApiCreatedResponse({ type: ServiceDto }) createService(
    @Body() dto: ServiceInputDto,
    @Req() r: AuthRequest,
  ) {
    return this.service.saveService(dto, r.actor.id);
  }
  @Patch('services/:id') @Roles(Role.ADMIN) @ApiOkResponse({ type: ServiceDto }) updateService(
    @Param('id') id: string,
    @Body() dto: ServiceInputDto,
    @Req() r: AuthRequest,
  ) {
    return this.service.saveService(dto, r.actor.id, id);
  }
  @Post('root-causes') @Roles(Role.ADMIN) @ApiCreatedResponse({ type: NamedDto }) createCause(
    @Body() dto: NamedInputDto,
    @Req() r: AuthRequest,
  ) {
    return this.service.saveCause(dto, r.actor.id);
  }
  @Patch('root-causes/:id') @Roles(Role.ADMIN) @ApiOkResponse({ type: NamedDto }) updateCause(
    @Param('id') id: string,
    @Body() dto: NamedInputDto,
    @Req() r: AuthRequest,
  ) {
    return this.service.saveCause(dto, r.actor.id, id);
  }
}
