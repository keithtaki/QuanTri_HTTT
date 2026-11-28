import { Controller, Get } from '@nestjs/common';
import { Public } from './modules/auth/auth.decorators';
import { PrismaService } from './database/prisma.service';
@Controller('health')
export class HealthController {
  constructor(private readonly db: PrismaService) {}
  @Public() @Get() async health() {
    await this.db.$queryRaw`SELECT 1`;
    return { status: 'ok' };
  }
}
