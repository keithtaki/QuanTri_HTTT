import { Injectable } from '@nestjs/common';
import { Actor } from '../auth/auth.types';
import { TicketsService } from '../tickets/tickets.service';
import { FeedbackRepository } from './feedback.repository';
import { FeedbackInputDto } from './dto/feedback.dto';
@Injectable()
export class FeedbackService {
  constructor(
    private readonly tickets: TicketsService,
    private readonly repo: FeedbackRepository,
  ) {}
  async list(id: string, actor: Actor) {
    const t = await this.tickets.get(id, actor);
    const rows = await this.repo.list(id);
    return rows.map((r, index) => ({
      ...r,
      current:
        index === 0 && r.cycle === t.reopenCount && ['RESOLVED', 'CLOSED'].includes(t.status),
      createdAt: r.createdAt.toISOString(),
    }));
  }
  save(id: string, dto: FeedbackInputDto, actor: Actor) {
    return this.tickets.withFeedback(id, dto.version, actor, (tx, cycle) =>
      this.repo.save(tx, id, cycle, dto),
    );
  }
}
