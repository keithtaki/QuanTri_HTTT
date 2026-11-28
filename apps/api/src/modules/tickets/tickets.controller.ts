import { Body, Controller, Get, Param, Post, Query, Req } from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { AuthRequest } from '../auth/auth.types';
import { TicketsService } from './tickets.service';
import { CreateTicketDto, TicketDto, TicketListDto, TicketQueryDto } from './dto/tickets.dto';
@ApiTags('tickets')
@Controller('tickets')
export class TicketsController {
  constructor(private readonly service: TicketsService) {}
  @Get() @ApiOkResponse({ type: TicketListDto }) list(
    @Query() query: TicketQueryDto,
    @Req() req: AuthRequest,
  ) {
    return this.service.list(query, req.actor);
  }
  @Post() @ApiCreatedResponse({ type: TicketDto }) create(
    @Body() dto: CreateTicketDto,
    @Req() req: AuthRequest,
  ) {
    return this.service.create(dto, req.actor);
  }
  @Get(':id') @ApiOkResponse({ type: TicketDto }) get(
    @Param('id') id: string,
    @Req() req: AuthRequest,
  ) {
    return this.service.get(id, req.actor);
  }
}
