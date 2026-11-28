import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthService } from './auth.service';
import { AuthRequest } from './auth.types';
import { Role } from '@prisma/client';
import { settings } from '@/config/config';
export function checkOrigin(origin: string | undefined) {
  if (origin && origin !== settings().origin)
    throw new ForbiddenException('Nguồn yêu cầu không hợp lệ.');
}
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly auth: AuthService,
  ) {}
  async canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest<AuthRequest>();
    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method)) checkOrigin(req.get('origin'));
    if (
      this.reflector.getAllAndOverride<boolean>('public', [
        context.getHandler(),
        context.getClass(),
      ])
    )
      return true;
    const cookies = req.cookies as Record<string, unknown> | undefined;
    const token = cookies?.itsm_session;
    if (typeof token !== 'string') throw new UnauthorizedException('Vui lòng đăng nhập.');
    const session = await this.auth.authenticate(token);
    req.actor = session.user;
    req.sessionId = session.id;
    req.csrfToken = session.csrfToken;
    if (
      !['GET', 'HEAD', 'OPTIONS'].includes(req.method) &&
      req.get('x-csrf-token') !== session.csrfToken
    )
      throw new ForbiddenException('Phiên bảo vệ đã thay đổi. Vui lòng tải lại trang.');
    const roles = this.reflector.getAllAndOverride<Role[]>('roles', [
      context.getHandler(),
      context.getClass(),
    ]);
    if (roles && !roles.some((role) => req.actor.roles.includes(role)))
      throw new ForbiddenException('Bạn không có quyền thực hiện thao tác này.');
    return true;
  }
}
