import { ServiceUnavailableException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { HealthController } from './health.controller';

describe('HealthController', () => {
  it('returns ok when database ping succeeds', async () => {
    const prismaMock = {
      $runCommandRaw: jest.fn().mockResolvedValue({ ok: 1 }),
    } as unknown as PrismaService;

    const controller = new HealthController(prismaMock);
    const result = await controller.check();

    expect(result.status).toBe('ok');
    expect(result.database).toBe('connected');
    expect(typeof result.timestamp).toBe('string');
  });

  it('throws ServiceUnavailableException when database ping fails', async () => {
    const prismaMock = {
      $runCommandRaw: jest.fn().mockRejectedValue(new Error('Connection refused')),
    } as unknown as PrismaService;

    const controller = new HealthController(prismaMock);
    await expect(controller.check()).rejects.toThrow(ServiceUnavailableException);
  });
});
