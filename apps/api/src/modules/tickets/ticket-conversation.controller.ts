import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  UploadedFile,
  UseInterceptors,
  Header,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBody, ApiConsumes, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { AuthRequest } from '../auth/auth.types';
import { AttachmentInputDto, CommentInputDto, ConversationDto } from './dto/conversation.dto';
import { TicketConversationService } from './ticket-conversation.service';
@ApiTags('conversation')
@Controller('tickets/:id')
export class TicketConversationController {
  constructor(private readonly service: TicketConversationService) {}
  @Get('conversation') @ApiOkResponse({ type: ConversationDto }) list(
    @Param('id') id: string,
    @Req() req: AuthRequest,
  ) {
    return this.service.list(id, req.actor);
  }
  @Post('comments') comment(
    @Param('id') id: string,
    @Body() dto: CommentInputDto,
    @Req() req: AuthRequest,
  ) {
    return this.service.comment(id, dto, req.actor);
  }
  @Post('attachments')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 2, parts: 3 },
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file', 'version'],
      properties: {
        file: { type: 'string', format: 'binary' },
        version: { type: 'integer' },
        internal: { type: 'boolean' },
      },
    },
  })
  upload(
    @Param('id') id: string,
    @Body() dto: AttachmentInputDto,
    @UploadedFile() file: Express.Multer.File | undefined,
    @Req() req: AuthRequest,
  ) {
    return this.service.upload(id, dto, file, req.actor);
  }
  @Get('attachments/:attachmentId')
  @Header('Cache-Control', 'private, no-store')
  download(
    @Param('id') id: string,
    @Param('attachmentId') attachmentId: string,
    @Req() req: AuthRequest,
  ) {
    return this.service.download(id, attachmentId, req.actor);
  }
}
