import { ReportsModule } from './modules/reports/reports.module';
import { HealthController } from './health.controller';
import { Module } from '@nestjs/common';
import { FeedbackModule } from './modules/feedback/feedback.module';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { OrganizationModule } from './modules/organization/organization.module';
import { CatalogModule } from './modules/service-catalog/catalog.module';
import { TicketsModule } from './modules/tickets/tickets.module';
@Module({
  controllers: [HealthController],
  imports: [
    DatabaseModule,
    AuthModule,
    UsersModule,
    OrganizationModule,
    CatalogModule,
    TicketsModule,
    FeedbackModule,
    ReportsModule,
  ],
})
export class AppModule {}
