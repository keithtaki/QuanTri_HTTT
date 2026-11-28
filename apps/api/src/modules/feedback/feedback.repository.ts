import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '@/database/prisma.service';
import { FeedbackInputDto } from './dto/feedback.dto';
@Injectable()
export class FeedbackRepository {
  constructor(private readonly db: PrismaService) {}
  list(ticketId: string) {
    return this.db.feedback.findMany({
      where: { ticketId },
      orderBy: [{ cycle: 'desc' }, { revision: 'desc' }],
    });
  }
  async save(tx: Prisma.TransactionClient, ticketId: string, cycle: number, dto: FeedbackInputDto) {
    const prior = await tx.feedback.findFirst({
      where: { ticketId, cycle },
      orderBy: { revision: 'desc' },
    });
    await tx.feedback.create({
      data: {
        ticketId,
        cycle,
        revision: (prior?.revision ?? 0) + 1,
        rating: dto.rating,
        comment: dto.comment.trim(),
      },
    });
  }
}
