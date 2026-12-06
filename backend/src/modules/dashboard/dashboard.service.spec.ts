import { LeadStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { DashboardService } from './dashboard.service';

describe('DashboardService', () => {
  it('computes live summary counts, distribution, and 6-month series', async () => {
    const now = new Date();
    const prismaMock = {
      lead: {
        groupBy: jest.fn().mockResolvedValue([
          { status: LeadStatus.NEW, _count: { _all: 3 } },
          { status: LeadStatus.QUALIFIED, _count: { _all: 2 } },
          { status: LeadStatus.COMPLETED, _count: { _all: 1 } },
        ]),
        findMany: jest
          .fn()
          .mockResolvedValueOnce([{ createdAt: now }, { createdAt: now }])
          .mockResolvedValueOnce([{ id: 'lead-1', fullName: 'Owner', status: LeadStatus.NEW }]),
      },
      leadActivity: {
        findMany: jest.fn().mockResolvedValue([{ id: 'act-1', summary: 'Submitted' }]),
      },
    } as unknown as PrismaService;

    const service = new DashboardService(prismaMock);
    const overview = await service.getOverview();

    expect(overview.summary).toEqual({
      totalLeads: 6,
      newLeads: 3,
      contactedLeads: 0,
      qualifiedLeads: 2,
      offersSent: 0,
      completedLeads: 1,
      rejectedLeads: 0,
    });
    expect(overview.statusDistribution).toHaveLength(6);
    expect(overview.monthlyInquiries).toHaveLength(6);
    expect(overview.monthlyInquiries[5].count).toBe(2);
    expect(overview.recentInquiries).toHaveLength(1);
    expect(overview.latestActivity).toHaveLength(1);
  });
});
