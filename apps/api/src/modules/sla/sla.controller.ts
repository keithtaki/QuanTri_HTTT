import { Body, Controller, Get, Post, Req } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { Roles } from '../auth/auth.decorators';
import { AuthRequest } from '../auth/auth.types';
import { SlaService } from './sla.service';
import { SlaPolicyDto, SlaPolicyInputDto } from './dto/sla.dto';
@ApiTags('sla')
@Controller('sla/policies')
@Roles('ADMIN')
export class SlaController {
  constructor(private readonly service: SlaService) {}
  @Get() @ApiOkResponse({ type: [SlaPolicyDto] }) list() {
    return this.service.list();
  }
  @Post() save(@Body() dto: SlaPolicyInputDto, @Req() req: AuthRequest) {
    return this.service.save(dto, req.actor.id);
  }
}
