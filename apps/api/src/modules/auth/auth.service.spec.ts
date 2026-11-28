import { UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthRepository } from './auth.repository';
describe('Thu hồi phiên', () => {
  it('không chấp nhận token không có trong kho session', async () => {
    const repo = { findSession: jest.fn().mockResolvedValue(null) } as unknown as AuthRepository;
    const service = new AuthService(repo);
    await expect(service.authenticate('invalid')).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
