import { Module } from '@nestjs/common';
import { UsersModule } from '../users/users.module';
import { TicketWorkflowService } from './ticket-workflow.service';
import { CatalogModule } from '../service-catalog/catalog.module';
import { OrganizationModule } from '../organization/organization.module';
import { TicketsController } from './tickets.controller';
import { TicketsService } from './tickets.service';
import { TicketsRepository } from './tickets.repository';
@Module({
  imports: [CatalogModule, OrganizationModule, UsersModule],
  controllers: [TicketsController],
  providers: [TicketsService, TicketsRepository, TicketWorkflowService],
  exports: [TicketsService],
})
export class TicketsModule {}
