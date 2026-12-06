import { useQuery } from '@tanstack/react-query';
import {
  CheckCircle2,
  ClipboardCheck,
  Inbox,
  Layers,
  MailCheck,
  PhoneCall,
} from 'lucide-react';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { LatestActivityCard } from '@/components/dashboard/LatestActivityCard';
import { MonthlyInquiriesChart } from '@/components/dashboard/MonthlyInquiriesChart';
import { RecentInquiriesCard } from '@/components/dashboard/RecentInquiriesCard';
import { StatCard } from '@/components/dashboard/StatCard';
import { StatusDistributionChart } from '@/components/dashboard/StatusDistributionChart';
import { fetchDashboardOverview } from '@/services/dashboard.service';

export function DashboardPage() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['dashboard'],
    queryFn: fetchDashboardOverview,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <LoadingSpinner label="Loading dashboard metrics..." />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <ErrorMessage
        message={
          error instanceof Error
            ? error.message
            : 'Could not load dashboard overview.'
        }
      />
    );
  }

  const { summary } = data;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold text-brand-navy sm:text-3xl">
          Acquisition Overview
        </h1>
        <p className="mt-1 text-sm text-brand-charcoal/75">
          Live property inquiry statistics and pipeline activity from PostgreSQL.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Total Leads" value={summary.totalLeads} icon={Layers} />
        <StatCard
          label="New Leads"
          value={summary.newLeads}
          icon={Inbox}
          accentClass="bg-sky-50 text-sky-800"
        />
        <StatCard
          label="Contacted"
          value={summary.contactedLeads}
          icon={PhoneCall}
          accentClass="bg-amber-50 text-amber-800"
        />
        <StatCard
          label="Qualified"
          value={summary.qualifiedLeads}
          icon={ClipboardCheck}
          accentClass="bg-emerald-50 text-emerald-800"
        />
        <StatCard
          label="Offers Sent"
          value={summary.offersSent}
          icon={MailCheck}
          accentClass="bg-indigo-50 text-indigo-800"
        />
        <StatCard
          label="Completed"
          value={summary.completedLeads}
          icon={CheckCircle2}
          accentClass="bg-brand-green/10 text-brand-green"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <MonthlyInquiriesChart data={data.monthlyInquiries} />
        <StatusDistributionChart data={data.statusDistribution} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <RecentInquiriesCard inquiries={data.recentInquiries} />
        <LatestActivityCard activities={data.latestActivity} />
      </div>
    </div>
  );
}
