import { Module } from '@nestjs/common';
import { CatalogModule } from '../service-catalog/catalog.module';
import { SlaService } from './sla.service';
import { SlaRepository } from './sla.repository';
import { SlaController } from './sla.controller';
@Module({
  imports: [CatalogModule],
  providers: [SlaService, SlaRepository],
  controllers: [SlaController],
  exports: [SlaService],
})
export class SlaModule {}
