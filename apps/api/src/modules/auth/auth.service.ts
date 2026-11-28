import { Injectable, UnauthorizedException, HttpException } from '@nestjs/common';
import { createHash, randomBytes } from 'node:crypto';
import * as argon2 from 'argon2';
import { AuthRepository } from './auth.repository';
import { settings } from '@/config/config';
import { LoginDto, UserDto } from './dto/auth.dto';
import { Role } from '@prisma/client';
export const tokenHash = (token: string) => createHash('sha256').update(token).digest('hex');
@Injectable()
export class AuthService {
  private readonly attempts = new Map<string, { count: number; until: number }>();
  private readonly dummy = argon2.hash(randomBytes(24).toString('hex'));
  constructor(private readonly repo: AuthRepository) {}
  async login(dto: LoginDto, ip: string) {
    const now = Date.now();
    for (const [key, value] of this.attempts) if (value.until < now) this.attempts.delete(key);
    const bucket = this.attempts.get(ip) ?? { count: 0, until: now + 900000 };
    if (bucket.count >= 15)
      throw new HttpException('Bạn đăng nhập quá nhiều lần. Thử lại sau 15 phút.', 429);
    bucket.count++;
    this.attempts.set(ip, bucket);
    const user = await this.repo.findUser(dto.email.toLowerCase().trim());
    const valid = await argon2.verify(user?.passwordHash ?? (await this.dummy), dto.password);
    if (!user || !valid || !user.active)
      throw new UnauthorizedException('Email hoặc mật khẩu không đúng.');
    this.attempts.delete(ip);
    await this.repo.prune();
    const token = randomBytes(32).toString('hex');
    const csrfToken = randomBytes(32).toString('hex');
    await this.repo.createSession({
      tokenHash: tokenHash(token),
      csrfToken,
      userId: user.id,
      expiresAt: new Date(now + settings().sessionHours * 3600000),
    });
    return { token, user: this.publicUser(user), csrfToken };
  }
  async authenticate(token: string) {
    const session = await this.repo.findSession(tokenHash(token));
    if (!session || session.expiresAt.getTime() <= Date.now() || !session.user.active)
      throw new UnauthorizedException('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
    return { id: session.id, user: this.publicUser(session.user), csrfToken: session.csrfToken };
  }
  logout(id: string) {
    return this.repo.revoke(id);
  }
  private publicUser(user: { id: string; name: string; email: string; roles: Role[] }): UserDto {
    return { id: user.id, name: user.name, email: user.email, roles: user.roles };
  }
}
