import { Module } from '@nestjs/common';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { OrganizationModule } from './modules/organization/organization.module';
import { CatalogModule } from './modules/service-catalog/catalog.module';
@Module({ imports: [DatabaseModule, AuthModule, UsersModule, OrganizationModule, CatalogModule] })
export class AppModule {}
