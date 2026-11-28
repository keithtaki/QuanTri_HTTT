import { Body, Controller, Get, Param, Post, Query, Req } from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { AuthRequest } from '../auth/auth.types';
import { TicketsService } from './tickets.service';
import { TicketWorkflowService } from './ticket-workflow.service';
import { WorkflowDto, WorkflowOptionsDto } from './dto/workflow.dto';
import { CreateTicketDto, TicketDto, TicketListDto, TicketQueryDto } from './dto/tickets.dto';
@ApiTags('tickets')
@Controller('tickets')
export class TicketsController {
  constructor(
    private readonly service: TicketsService,
    private readonly workflow: TicketWorkflowService,
  ) {}
  @Get(':id/options')
  @ApiOkResponse({ type: WorkflowOptionsDto })
  options(
    @Param('id') id: string,
    @Query('teamId') teamId: string | undefined,
    @Req() req: AuthRequest,
  ) {
    return this.workflow.options(id, teamId, req.actor);
  }
  @Post(':id/actions')
  @ApiOkResponse()
  act(@Param('id') id: string, @Body() dto: WorkflowDto, @Req() req: AuthRequest) {
    return this.workflow.act(id, dto, req.actor);
  }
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
