import {
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { SecurityService } from '../../common/services/security.service';
import { PrismaService } from '../../prisma/prisma.service';
import { AdminsService } from './admins.service';

describe('AdminsService', () => {
  let service: AdminsService;
  let prisma: {
    admin: { findUnique: jest.Mock; update: jest.Mock };
    refreshToken: { updateMany: jest.Mock };
    $transaction: jest.Mock;
  };
  let security: SecurityService;

  beforeEach(() => {
    prisma = {
      admin: {
        findUnique: jest.fn(),
        update: jest.fn(),
      },
      refreshToken: {
        updateMany: jest.fn(),
      },
      $transaction: jest.fn().mockResolvedValue([]),
    };
    security = new SecurityService();
    service = new AdminsService(prisma as unknown as PrismaService, security);
  });

  it('rejects duplicate email when updating profile', async () => {
    prisma.admin.findUnique.mockResolvedValue({ id: 'other-admin' });

    await expect(
      service.updateProfile('admin-1', { email: 'taken@huurbaken-demo.de' }),
    ).rejects.toThrow(ConflictException);
  });

  it('rejects password change when current password does not match', async () => {
    const hash = await security.hashPassword('CorrectPass123');
    prisma.admin.findUnique.mockResolvedValue({ id: 'admin-1', password: hash });

    await expect(
      service.changePassword('admin-1', {
        currentPassword: 'WrongPassword1',
        newPassword: 'NewPassword123',
      }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('updates password and revokes refresh tokens when current password matches', async () => {
    const hash = await security.hashPassword('CorrectPass123');
    prisma.admin.findUnique.mockResolvedValue({ id: 'admin-1', password: hash });

    const result = await service.changePassword('admin-1', {
      currentPassword: 'CorrectPass123',
      newPassword: 'NewPassword123',
    });

    expect(result.message).toBe('Password updated successfully');
    expect(prisma.admin.update).toHaveBeenCalledTimes(1);
    expect(prisma.refreshToken.updateMany).toHaveBeenCalledTimes(1);
  });
});
