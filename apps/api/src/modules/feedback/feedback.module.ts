import { Module } from '@nestjs/common';
import { TicketsModule } from '../tickets/tickets.module';
import { FeedbackService } from './feedback.service';
import { FeedbackRepository } from './feedback.repository';
import { FeedbackController } from './feedback.controller';
@Module({
  imports: [TicketsModule],
  providers: [FeedbackService, FeedbackRepository],
  controllers: [FeedbackController],
})
export class FeedbackModule {}
