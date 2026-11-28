import { Body, Controller, Get, Param, Post, Req } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { AuthRequest } from '../auth/auth.types';
import { FeedbackDto, FeedbackInputDto } from './dto/feedback.dto';
import { FeedbackService } from './feedback.service';
@ApiTags('feedback')
@Controller('tickets/:id/feedback')
export class FeedbackController {
  constructor(private readonly service: FeedbackService) {}
  @Get() @ApiOkResponse({ type: [FeedbackDto] }) list(
    @Param('id') id: string,
    @Req() req: AuthRequest,
  ) {
    return this.service.list(id, req.actor);
  }
  @Post() save(@Param('id') id: string, @Body() dto: FeedbackInputDto, @Req() req: AuthRequest) {
    return this.service.save(id, dto, req.actor);
  }
}
