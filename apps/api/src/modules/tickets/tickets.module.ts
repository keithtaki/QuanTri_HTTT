import { Module } from '@nestjs/common';
import { CatalogModule } from '../service-catalog/catalog.module';
import { OrganizationModule } from '../organization/organization.module';
import { TicketsController } from './tickets.controller';
import { TicketsService } from './tickets.service';
import { TicketsRepository } from './tickets.repository';
@Module({
  imports: [CatalogModule, OrganizationModule],
  controllers: [TicketsController],
  providers: [TicketsService, TicketsRepository],
  exports: [TicketsService],
})
export class TicketsModule {}
