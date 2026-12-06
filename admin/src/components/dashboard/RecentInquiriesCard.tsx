import { Link } from 'react-router-dom';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  formatCurrencyEur,
  formatDateShort,
  PROPERTY_TYPE_LABELS,
} from '@/lib/formatters';
import { DashboardOverview } from '@/types/admin';

interface RecentInquiriesCardProps {
  inquiries: DashboardOverview['recentInquiries'];
}

export function RecentInquiriesCard({ inquiries }: RecentInquiriesCardProps) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle>Recent Inquiries</CardTitle>
        <Link
          to="/leads"
          className="text-xs font-medium text-brand-green hover:underline"
        >
          View all leads
        </Link>
      </CardHeader>
      <CardContent className="p-0">
        {inquiries.length === 0 ? (
          <p className="p-6 text-sm text-brand-charcoal/70">No inquiries yet.</p>
        ) : (
          <ul className="divide-y divide-brand-border">
            {inquiries.map((lead) => (
              <li key={lead.id}>
                <Link
                  to={`/leads/${lead.id}`}
                  className="flex items-center justify-between gap-4 px-6 py-3.5 transition-colors hover:bg-brand-ivory/40"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-brand-navy">
                      {lead.fullName}
                    </p>
                    <p className="truncate text-xs text-brand-charcoal/70">
                      {lead.city} · {PROPERTY_TYPE_LABELS[lead.propertyType]} ·{' '}
                      {formatCurrencyEur(lead.estimatedValue)}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <StatusBadge status={lead.status} />
                    <span className="text-[11px] text-brand-charcoal/60">
                      {formatDateShort(lead.createdAt)}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
