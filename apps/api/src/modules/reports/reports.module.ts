import { Module } from '@nestjs/common';
import { OrganizationModule } from '../organization/organization.module';
import { SlaModule } from '../sla/sla.module';
import { ReportsService } from './reports.service';
import { ReportsRepository } from './reports.repository';
import { ReportsController } from './reports.controller';
@Module({
  imports: [OrganizationModule, SlaModule],
  providers: [ReportsService, ReportsRepository],
  controllers: [ReportsController],
})
export class ReportsModule {}
