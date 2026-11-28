import { Controller, Get, Header, Query, Req, StreamableFile } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { Roles } from '../auth/auth.decorators';
import { AuthRequest } from '../auth/auth.types';
import { ReportsService } from './reports.service';
import { ReportDto, ReportQueryDto, ReportOptionsDto } from './dto/reports.dto';
@ApiTags('reports')
@Controller('reports')
@Roles('MANAGER')
export class ReportsController {
  constructor(private readonly service: ReportsService) {}
  @Get('options') @ApiOkResponse({ type: ReportOptionsDto }) options(@Req() req: AuthRequest) {
    return this.service.options(req.actor);
  }
  @Get() @ApiOkResponse({ type: ReportDto }) summary(
    @Query() query: ReportQueryDto,
    @Req() req: AuthRequest,
  ) {
    return this.service.summary(query, req.actor);
  }
  @Get('export')
  @Header('Cache-Control', 'private, no-store')
  async export(@Query() query: ReportQueryDto, @Req() req: AuthRequest) {
    return new StreamableFile(Buffer.from(await this.service.export(query, req.actor), 'utf8'), {
      type: 'text/csv; charset=utf-8',
      disposition: 'attachment; filename="itsm-yeu-cau-trong-ky.csv"',
    });
  }
}
