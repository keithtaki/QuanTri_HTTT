import { Body, Controller, Get, HttpCode, Post, Req, Res } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import { AuthService } from './auth.service';
import { AuthRequest } from './auth.types';
import { Public } from './auth.decorators';
import { LoginDto, SessionDto, MessageDto } from './dto/auth.dto';
import { settings } from '@/config/config';
@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}
  @Public()
  @Post('login')
  @HttpCode(200)
  @ApiOkResponse({ type: SessionDto })
  async login(
    @Body() dto: LoginDto,
    @Req() req: AuthRequest,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { token, ...session } = await this.auth.login(dto, req.ip ?? 'unknown');
    res.cookie('itsm_session', token, {
      httpOnly: true,
      secure: settings().production,
      sameSite: 'lax',
      path: '/api',
      maxAge: settings().sessionHours * 3600000,
    });
    return session;
  }
  @Get('me')
  @ApiOkResponse({ type: SessionDto })
  me(@Req() req: AuthRequest) {
    return { user: req.actor, csrfToken: req.csrfToken };
  }
  @Post('logout')
  @HttpCode(200)
  @ApiOkResponse({ type: MessageDto })
  async logout(@Req() req: AuthRequest, @Res({ passthrough: true }) res: Response) {
    await this.auth.logout(req.sessionId);
    res.clearCookie('itsm_session', {
      path: '/api',
      httpOnly: true,
      secure: settings().production,
      sameSite: 'lax',
    });
    return { message: 'Đã đăng xuất.' };
  }
}
