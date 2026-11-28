import { Module } from '@nestjs/common';
import { SlaModule } from '../sla/sla.module';
import { TicketConversationService } from './ticket-conversation.service';
import { TicketConversationController } from './ticket-conversation.controller';
import { UsersModule } from '../users/users.module';
import { TicketWorkflowService } from './ticket-workflow.service';
import { CatalogModule } from '../service-catalog/catalog.module';
import { OrganizationModule } from '../organization/organization.module';
import { TicketsController } from './tickets.controller';
import { TicketsService } from './tickets.service';
import { TicketsRepository } from './tickets.repository';
@Module({
  imports: [CatalogModule, OrganizationModule, UsersModule, SlaModule],
  controllers: [TicketsController, TicketConversationController],
  providers: [TicketsService, TicketsRepository, TicketWorkflowService, TicketConversationService],
  exports: [TicketsService],
})
export class TicketsModule {}
