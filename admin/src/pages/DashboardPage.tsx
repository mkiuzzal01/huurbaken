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
import { PageHeader } from '@/components/common/PageHeader';
import { PageLoader } from '@/components/common/PageLoader';
import { LatestActivityCard } from '@/components/dashboard/LatestActivityCard';
import { MonthlyInquiriesChart } from '@/components/dashboard/MonthlyInquiriesChart';
import { RecentInquiriesCard } from '@/components/dashboard/RecentInquiriesCard';
import { StatCard } from '@/components/dashboard/StatCard';
import { StatusDistributionChart } from '@/components/dashboard/StatusDistributionChart';
import { getErrorMessage } from '@/lib/errors';
import { LEAD_STATUS_META } from '@/lib/status';
import { fetchDashboardOverview } from '@/services/dashboard.service';

export function DashboardPage() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['dashboard'],
    queryFn: fetchDashboardOverview,
  });

  if (isLoading) {
    return <PageLoader label="Loading dashboard metrics..." />;
  }

  if (isError || !data) {
    return (
      <ErrorMessage
        message={getErrorMessage(error, 'Could not load dashboard overview.')}
      />
    );
  }

  const { summary } = data;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Acquisition Overview"
        description="Live property inquiry statistics and pipeline activity from MongoDB."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Total Leads" value={summary.totalLeads} icon={Layers} />
        <StatCard
          label="New Leads"
          value={summary.newLeads}
          icon={Inbox}
          accentClass={LEAD_STATUS_META.NEW.accentClass}
        />
        <StatCard
          label="Contacted"
          value={summary.contactedLeads}
          icon={PhoneCall}
          accentClass={LEAD_STATUS_META.CONTACTED.accentClass}
        />
        <StatCard
          label="Qualified"
          value={summary.qualifiedLeads}
          icon={ClipboardCheck}
          accentClass={LEAD_STATUS_META.QUALIFIED.accentClass}
        />
        <StatCard
          label="Offers Sent"
          value={summary.offersSent}
          icon={MailCheck}
          accentClass={LEAD_STATUS_META.OFFER_SENT.accentClass}
        />
        <StatCard
          label="Completed"
          value={summary.completedLeads}
          icon={CheckCircle2}
          accentClass={LEAD_STATUS_META.COMPLETED.accentClass}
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
