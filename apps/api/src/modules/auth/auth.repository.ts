import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/database/prisma.service';
@Injectable()
export class AuthRepository {
  constructor(private readonly db: PrismaService) {}
  findUser(email: string) {
    return this.db.user.findUnique({ where: { email } });
  }
  createSession(data: { tokenHash: string; csrfToken: string; userId: string; expiresAt: Date }) {
    return this.db.session.create({ data });
  }
  findSession(tokenHash: string) {
    return this.db.session.findUnique({ where: { tokenHash }, include: { user: true } });
  }
  revoke(id: string) {
    return this.db.session.deleteMany({ where: { id } });
  }
  prune() {
    return this.db.session.deleteMany({ where: { expiresAt: { lt: new Date() } } });
  }
}
