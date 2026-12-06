import { Injectable } from '@nestjs/common';
import { LeadStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

export interface DashboardSummary {
  totalLeads: number;
  newLeads: number;
  contactedLeads: number;
  qualifiedLeads: number;
  offersSent: number;
  completedLeads: number;
  rejectedLeads: number;
}

export interface MonthlyInquiryPoint {
  month: string;
  label: string;
  count: number;
}

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getOverview() {
    const now = new Date();
    const sixMonthsStart = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5, 1, 0, 0, 0),
    );

    const [groupedStatuses, monthlyRows, recentInquiries, latestActivity] =
      await Promise.all([
        this.prisma.lead.groupBy({
          by: ['status'],
          _count: { _all: true },
        }),
        this.prisma.lead.findMany({
          where: { createdAt: { gte: sixMonthsStart } },
          select: { createdAt: true },
        }),
        this.prisma.lead.findMany({
          orderBy: { createdAt: 'desc' },
          take: 5,
          select: {
            id: true,
            fullName: true,
            email: true,
            city: true,
            propertyType: true,
            status: true,
            estimatedValue: true,
            createdAt: true,
          },
        }),
        this.prisma.leadActivity.findMany({
          orderBy: { createdAt: 'desc' },
          take: 8,
          select: {
            id: true,
            type: true,
            summary: true,
            createdAt: true,
            lead: {
              select: { id: true, fullName: true, city: true },
            },
            admin: {
              select: { id: true, name: true },
            },
          },
        }),
      ]);

    const statusCounts: Record<LeadStatus, number> = {
      NEW: 0,
      CONTACTED: 0,
      QUALIFIED: 0,
      OFFER_SENT: 0,
      COMPLETED: 0,
      REJECTED: 0,
    };

    for (const row of groupedStatuses) {
      statusCounts[row.status] = row._count._all;
    }

    const totalLeads = Object.values(statusCounts).reduce(
      (sum, count) => sum + count,
      0,
    );

    const summary: DashboardSummary = {
      totalLeads,
      newLeads: statusCounts.NEW,
      contactedLeads: statusCounts.CONTACTED,
      qualifiedLeads: statusCounts.QUALIFIED,
      offersSent: statusCounts.OFFER_SENT,
      completedLeads: statusCounts.COMPLETED,
      rejectedLeads: statusCounts.REJECTED,
    };

    const statusDistribution = (
      Object.keys(statusCounts) as LeadStatus[]
    ).map((status) => ({
      status,
      count: statusCounts[status],
    }));

    const monthlyInquiries = this.buildMonthlySeries(monthlyRows, now);

    return {
      summary,
      statusDistribution,
      monthlyInquiries,
      recentInquiries,
      latestActivity,
    };
  }

  private buildMonthlySeries(
    rows: Array<{ createdAt: Date }>,
    referenceDate: Date,
  ): MonthlyInquiryPoint[] {
    const monthBuckets = new Map<string, MonthlyInquiryPoint>();
    const monthFormatter = new Intl.DateTimeFormat('en-US', {
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    });

    for (let offset = 5; offset >= 0; offset--) {
      const date = new Date(
        Date.UTC(
          referenceDate.getUTCFullYear(),
          referenceDate.getUTCMonth() - offset,
          1,
        ),
      );
      const key = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
      monthBuckets.set(key, {
        month: key,
        label: monthFormatter.format(date),
        count: 0,
      });
    }

    for (const row of rows) {
      const key = `${row.createdAt.getUTCFullYear()}-${String(row.createdAt.getUTCMonth() + 1).padStart(2, '0')}`;
      const bucket = monthBuckets.get(key);
      if (bucket) {
        bucket.count += 1;
      }
    }

    return Array.from(monthBuckets.values());
  }
}
