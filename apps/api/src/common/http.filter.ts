import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { Response } from 'express';
@Catch()
export class HttpErrorFilter implements ExceptionFilter {
  private readonly logger = new Logger('HTTP');
  catch(error: unknown, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();
    let status = 500;
    let message: string | string[] = 'Không thể xử lý yêu cầu. Vui lòng thử lại.';
    if (error instanceof HttpException) {
      status = error.getStatus();
      const body = error.getResponse();
      message =
        typeof body === 'string'
          ? body
          : ((body as { message?: string | string[] }).message ?? message);
    } else if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        status = 409;
        message = 'Dữ liệu đã tồn tại. Vui lòng kiểm tra lại.';
      }
      if (error.code === 'P2025') {
        status = 404;
        message = 'Không tìm thấy dữ liệu.';
      }
      if (error.code === 'P2034') {
        status = 409;
        message = 'Dữ liệu vừa thay đổi. Vui lòng tải lại.';
      }
    }
    if (status === 500) this.logger.error(error instanceof Error ? error.stack : 'Unknown error');
    response.status(status).json({ statusCode: status, message });
  }
}
