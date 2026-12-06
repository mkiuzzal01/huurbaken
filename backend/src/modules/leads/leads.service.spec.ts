import { NotFoundException } from '@nestjs/common';
import { LeadStatus, OccupancyStatus, PropertyType } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { LeadsService } from './leads.service';

describe('LeadsService', () => {
  let service: LeadsService;
  let prisma: {
    lead: {
      create: jest.Mock;
      findMany: jest.Mock;
      count: jest.Mock;
      findUnique: jest.Mock;
      findUniqueOrThrow: jest.Mock;
      update: jest.Mock;
      delete: jest.Mock;
    };
    leadNote: { create: jest.Mock };
    leadActivity: { create: jest.Mock };
    $transaction: jest.Mock;
  };

  beforeEach(() => {
    prisma = {
      lead: {
        create: jest.fn(),
        findMany: jest.fn(),
        count: jest.fn(),
        findUnique: jest.fn(),
        findUniqueOrThrow: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
      leadNote: { create: jest.fn() },
      leadActivity: { create: jest.fn() },
      $transaction: jest.fn(),
    };
    service = new LeadsService(prisma as unknown as PrismaService);
  });

  it('creates a public lead with NEW status', async () => {
    const createdAt = new Date();
    prisma.lead.create.mockResolvedValue({
      id: '507f1f77bcf86cd799439011',
      status: LeadStatus.NEW,
      createdAt,
    });
    prisma.leadActivity.create.mockResolvedValue({ id: '507f1f77bcf86cd799439022' });

    const result = await service.createPublicLead({
      fullName: 'Test Owner',
      email: 'owner@example-huurbaken.de',
      phone: '+49 30 5550199',
      propertyAddress: 'Hauptstraße 10',
      postalCode: '10115',
      city: 'Berlin',
      propertyType: PropertyType.APARTMENT,
      numberOfUnits: 2,
      occupancyStatus: OccupancyStatus.FULLY_RENTED,
      estimatedValue: 620000,
      message: 'Sample property',
      privacyConsent: true,
    });

    expect(result.id).toBe('507f1f77bcf86cd799439011');
    expect(result.status).toBe(LeadStatus.NEW);
    expect(prisma.lead.create).toHaveBeenCalledTimes(1);
    expect(prisma.leadActivity.create).toHaveBeenCalledTimes(1);
  });

  it('returns paginated leads with metadata', async () => {
    prisma.lead.findMany.mockResolvedValue([{ id: '507f1f77bcf86cd799439011' }]);
    prisma.lead.count.mockResolvedValue(15);

    const result = await service.findAll({
      page: 2,
      limit: 10,
      sortBy: 'createdAt',
      sortOrder: 'desc',
    });

    expect(result.items).toHaveLength(1);
    expect(result.meta).toEqual({
      total: 15,
      page: 2,
      limit: 10,
      totalPages: 2,
    });
  });

  it('throws NotFoundException when lead does not exist', async () => {
    prisma.lead.findUnique.mockResolvedValue(null);

    await expect(service.findOne('507f1f77bcf86cd799439099')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('updates lead status and logs status change activity', async () => {
    prisma.lead.findUnique.mockResolvedValue({
      id: '507f1f77bcf86cd799439011',
      status: LeadStatus.NEW,
    });
    prisma.lead.update.mockResolvedValue({
      id: '507f1f77bcf86cd799439011',
      status: LeadStatus.QUALIFIED,
    });
    prisma.leadActivity.create.mockResolvedValue({ id: '507f1f77bcf86cd799439022' });

    const updated = await service.updateStatus(
      '507f1f77bcf86cd799439011',
      '507f1f77bcf86cd799439001',
      {
        status: LeadStatus.QUALIFIED,
      },
    );

    expect(updated.status).toBe(LeadStatus.QUALIFIED);
    expect(prisma.lead.update).toHaveBeenCalledTimes(1);
    expect(prisma.leadActivity.create).toHaveBeenCalledTimes(1);
  });
});
