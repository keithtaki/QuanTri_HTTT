import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  StreamableFile,
} from '@nestjs/common';
import { mkdir, writeFile, unlink } from 'node:fs/promises';
import { createReadStream, existsSync } from 'node:fs';
import { resolve, extname } from 'node:path';
import { randomUUID } from 'node:crypto';
import { settings } from '@/config/config';
import { Actor } from '../auth/auth.types';
import { OrganizationService } from '../organization/organization.service';
import { TicketsRepository } from './tickets.repository';
import { TicketsService } from './tickets.service';
import { ticketScope, canOperateTicket } from './policies/ticket-access.policy';
import { AttachmentInputDto, CommentInputDto, ConversationDto } from './dto/conversation.dto';
@Injectable()
export class TicketConversationService {
  constructor(
    private readonly repo: TicketsRepository,
    private readonly tickets: TicketsService,
    private readonly org: OrganizationService,
  ) {}
  async list(id: string, actor: Actor): Promise<ConversationDto> {
    const t = await this.tickets.get(id, actor);
    const rows = await this.repo.conversation(id, t.canOperate);
    return {
      comments: rows.comments.map((c) => ({
        id: c.id,
        actorName: c.actorName,
        body: c.body,
        internal: c.internal,
        createdAt: c.createdAt.toISOString(),
      })),
      attachments: rows.attachments.map((a) => ({
        id: a.id,
        actorName: a.actorName,
        filename: a.filename,
        size: a.size,
        internal: a.internal,
        createdAt: a.createdAt.toISOString(),
      })),
    };
  }
  async comment(id: string, dto: CommentInputDto, actor: Actor) {
    const teams = await this.org.teamIds(actor.id);
    await this.repo.mutate(id, ticketScope(actor, teams), dto.version, actor, async (row) => {
      this.writable(row.status, dto.internal, canOperateTicket(actor, teams, row));
      return {
        ...(!dto.internal &&
        actor.id !== row.requesterId &&
        canOperateTicket(actor, teams, row) &&
        !row.firstResponseAt
          ? { firstResponseAt: new Date() }
          : {}),
        comments: {
          create: {
            actorId: actor.id,
            actorName: actor.name,
            body: dto.body,
            internal: dto.internal,
          },
        },
        ...(row.status === 'WAITING_USER' && row.requesterId === actor.id && !dto.internal
          ? { status: 'IN_PROGRESS' as const }
          : {}),
        events: {
          create: {
            actorId: actor.id,
            actorName: actor.name,
            action: 'COMMENT',
            detail:
              row.status === 'WAITING_USER' && row.requesterId === actor.id && !dto.internal
                ? 'Người gửi bổ sung thông tin; tiếp tục xử lý.'
                : 'Đã thêm trao đổi.',
            internal: dto.internal,
          },
        },
      };
    });
    return { ok: true };
  }
  async upload(
    id: string,
    dto: AttachmentInputDto,
    file: Express.Multer.File | undefined,
    actor: Actor,
  ) {
    const t = await this.tickets.get(id, actor);
    this.writable(t.status, dto.internal, t.canOperate);
    if (!file || !file.size || file.size > 5 * 1024 * 1024)
      throw new BadRequestException('Chọn tệp không rỗng và tối đa 5 MB.');
    const extension = extname(file.originalname).toLowerCase();
    const b = file.buffer;
    let type = '';
    if (
      extension === '.png' &&
      b.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
    )
      type = 'image/png';
    if (['.jpg', '.jpeg'].includes(extension) && b[0] === 255 && b[1] === 216 && b[2] === 255)
      type = 'image/jpeg';
    if (extension === '.pdf' && b.subarray(0, 5).toString() === '%PDF-') type = 'application/pdf';
    if (extension === '.txt' && !b.includes(0) && Buffer.from(b.toString('utf8'), 'utf8').equals(b))
      type = 'text/plain';
    if (!type) throw new BadRequestException('Chỉ nhận PNG, JPG, PDF hoặc TXT đúng định dạng.');
    const storageKey = randomUUID();
    const dir = resolve(settings().uploadDir);
    await mkdir(dir, { recursive: true });
    const path = resolve(dir, storageKey);
    const filename =
      Array.from(file.originalname)
        .map((c) =>
          c.charCodeAt(0) < 32 || c.charCodeAt(0) === 127 || c === '/' || c === '\\' ? '_' : c,
        )
        .join('')
        .slice(0, 180) || 'attachment';
    await writeFile(path, b, { flag: 'wx' });
    const teams = await this.org.teamIds(actor.id);
    try {
      await this.repo.mutate(id, ticketScope(actor, teams), dto.version, actor, async (row, tx) => {
        this.writable(row.status, dto.internal, canOperateTicket(actor, teams, row));
        if ((await tx.attachment.count({ where: { ticketId: id } })) >= 10)
          throw new BadRequestException('Mỗi yêu cầu tối đa 10 tệp.');
        return {
          attachments: {
            create: {
              actorId: actor.id,
              actorName: actor.name,
              filename,
              storageKey,
              contentType: type,
              size: file.size,
              internal: dto.internal,
            },
          },
          events: {
            create: {
              actorId: actor.id,
              actorName: actor.name,
              action: 'ATTACHMENT',
              detail: 'Đã thêm tệp: ' + filename,
              internal: dto.internal,
            },
          },
        };
      });
    } catch (error) {
      await unlink(path);
      throw error;
    }
    return { ok: true };
  }
  async download(id: string, attachmentId: string, actor: Actor) {
    const t = await this.tickets.get(id, actor);
    const row = await this.repo.attachment(id, attachmentId, t.canOperate);
    if (!row) throw new NotFoundException('Không tìm thấy tệp trong phạm vi truy cập.');
    const path = resolve(settings().uploadDir, row.storageKey);
    if (!existsSync(path)) throw new NotFoundException('Tệp không còn trong kho lưu trữ.');
    return new StreamableFile(createReadStream(path), {
      type: 'application/octet-stream',
      disposition: "attachment; filename*=UTF-8''" + encodeURIComponent(row.filename),
      length: row.size,
    });
  }
  private writable(status: string, internal: boolean, canOperate: boolean) {
    if (['CLOSED', 'CANCELLED'].includes(status))
      throw new BadRequestException('Yêu cầu đã đóng hoặc hủy, không thể thêm nội dung.');
    if (internal && !canOperate)
      throw new ForbiddenException('Chỉ IT trong nhóm phụ trách được thêm ghi chú nội bộ.');
  }
}
