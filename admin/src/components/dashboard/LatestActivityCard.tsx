import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDateTime } from '@/lib/formatters';
import { DashboardOverview } from '@/types/admin';

interface LatestActivityCardProps {
  activities: DashboardOverview['latestActivity'];
}

export function LatestActivityCard({ activities }: LatestActivityCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Latest Activity</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {activities.length === 0 ? (
          <p className="p-6 text-sm text-brand-charcoal/70">No activity logged yet.</p>
        ) : (
          <ul className="divide-y divide-brand-border">
            {activities.map((item) => (
              <li key={item.id} className="px-6 py-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm text-brand-charcoal">
                      <span className="font-medium text-brand-navy">
                        {item.summary}
                      </span>{' '}
                      —{' '}
                      <Link
                        to={`/leads/${item.lead.id}`}
                        className="text-brand-green hover:underline"
                      >
                        {item.lead.fullName} ({item.lead.city})
                      </Link>
                    </p>
                    <p className="mt-0.5 text-xs text-brand-charcoal/65">
                      {item.admin ? `By ${item.admin.name}` : 'System'} ·{' '}
                      {formatDateTime(item.createdAt)}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
