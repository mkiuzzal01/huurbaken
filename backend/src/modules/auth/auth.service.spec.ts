import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { SecurityService } from '../../common/services/security.service';
import { PrismaService } from '../../prisma/prisma.service';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let security: SecurityService;
  let jwtService: JwtService;
  let prisma: {
    admin: { findUnique: jest.Mock };
    refreshToken: {
      create: jest.Mock;
      findUnique: jest.Mock;
      update: jest.Mock;
      updateMany: jest.Mock;
    };
    $transaction: jest.Mock;
  };
  let configService: ConfigService;

  beforeEach(() => {
    security = new SecurityService();
    jwtService = new JwtService({});
    prisma = {
      admin: { findUnique: jest.fn() },
      refreshToken: {
        create: jest.fn().mockResolvedValue({}),
        findUnique: jest.fn(),
        update: jest.fn().mockResolvedValue({}),
        updateMany: jest.fn().mockResolvedValue({ count: 1 }),
      },
      $transaction: jest.fn().mockResolvedValue([]),
    };
    configService = {
      getOrThrow: jest.fn((key: string) => {
        if (key === 'jwt.accessSecret') return 'access-secret-test-key-123456';
        if (key === 'jwt.refreshSecret') return 'refresh-secret-test-key-123456';
        return '';
      }),
      get: jest.fn((key: string) => {
        if (key === 'jwt.accessExpiresIn') return '15m';
        if (key === 'jwt.refreshExpiresIn') return '7d';
        return undefined;
      }),
    } as unknown as ConfigService;

    service = new AuthService(
      prisma as unknown as PrismaService,
      jwtService,
      configService,
      security,
    );
  });

  it('logs in admin with valid credentials and stores hashed refresh token', async () => {
    const passwordHash = await security.hashPassword('StrongPass123!');
    prisma.admin.findUnique.mockResolvedValue({
      id: 'admin-1',
      name: 'Admin User',
      email: 'admin@huurbaken-demo.de',
      password: passwordHash,
    });

    const result = await service.login({
      email: 'admin@huurbaken-demo.de',
      password: 'StrongPass123!',
    });

    expect(result.accessToken).toBeTruthy();
    expect(result.refreshToken).toBeTruthy();
    expect(result.admin.email).toBe('admin@huurbaken-demo.de');
    expect(prisma.refreshToken.create).toHaveBeenCalledTimes(1);
    const storedHash = prisma.refreshToken.create.mock.calls[0][0].data.tokenHash;
    expect(storedHash).toBe(security.hashToken(result.refreshToken));
    expect(storedHash).not.toBe(result.refreshToken);
  });

  it('rejects invalid password', async () => {
    const passwordHash = await security.hashPassword('StrongPass123!');
    prisma.admin.findUnique.mockResolvedValue({
      id: 'admin-1',
      name: 'Admin User',
      email: 'admin@huurbaken-demo.de',
      password: passwordHash,
    });

    await expect(
      service.login({
        email: 'admin@huurbaken-demo.de',
        password: 'WrongPassword!',
      }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('rotates valid refresh token and revokes old token', async () => {
    const passwordHash = await security.hashPassword('StrongPass123!');
    prisma.admin.findUnique.mockResolvedValue({
      id: 'admin-1',
      name: 'Admin User',
      email: 'admin@huurbaken-demo.de',
      password: passwordHash,
    });

    const initial = await service.login({
      email: 'admin@huurbaken-demo.de',
      password: 'StrongPass123!',
    });

    prisma.refreshToken.findUnique.mockResolvedValue({
      id: 'rt-1',
      adminId: 'admin-1',
      tokenHash: security.hashToken(initial.refreshToken),
      expiresAt: new Date(Date.now() + 60_000),
      revokedAt: null,
      admin: {
        id: 'admin-1',
        name: 'Admin User',
        email: 'admin@huurbaken-demo.de',
      },
    });

    const rotated = await service.refresh(initial.refreshToken);
    expect(rotated.refreshToken).not.toBe(initial.refreshToken);
    expect(prisma.refreshToken.update).toHaveBeenCalledTimes(1);
    expect(prisma.refreshToken.create).toHaveBeenCalledTimes(2);
  });

  it('revokes all tokens on refresh token reuse detection', async () => {
    const token = await jwtService.signAsync(
      { sub: 'admin-1', jti: 'jti-1' },
      { secret: 'refresh-secret-test-key-123456', expiresIn: 3600 },
    );

    prisma.refreshToken.findUnique.mockResolvedValue({
      id: 'rt-1',
      adminId: 'admin-1',
      tokenHash: security.hashToken(token),
      expiresAt: new Date(Date.now() + 60_000),
      revokedAt: new Date(Date.now() - 10_000),
      admin: {
        id: 'admin-1',
        name: 'Admin User',
        email: 'admin@huurbaken-demo.de',
      },
    });

    await expect(service.refresh(token)).rejects.toThrow(UnauthorizedException);
    expect(prisma.refreshToken.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { adminId: 'admin-1', revokedAt: null },
      }),
    );
  });
});
