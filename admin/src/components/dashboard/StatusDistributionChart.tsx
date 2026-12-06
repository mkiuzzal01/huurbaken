import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LEAD_STATUS_LABELS } from '@/lib/formatters';
import { DashboardOverview, LeadStatus } from '@/types/admin';

const STATUS_COLORS: Record<LeadStatus, string> = {
  NEW: '#0284C7',
  CONTACTED: '#D97706',
  QUALIFIED: '#059669',
  OFFER_SENT: '#4F46E5',
  COMPLETED: '#456B58',
  REJECTED: '#64748B',
};

interface StatusDistributionChartProps {
  data: DashboardOverview['statusDistribution'];
}

export function StatusDistributionChart({ data }: StatusDistributionChartProps) {
  const nonZero = data.filter((item) => item.count > 0);
  const chartData = nonZero.map((item) => ({
    name: LEAD_STATUS_LABELS[item.status],
    value: item.count,
    status: item.status,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Lead Status Distribution</CardTitle>
      </CardHeader>
      <CardContent>
        {chartData.length === 0 ? (
          <p className="py-24 text-center text-sm text-brand-charcoal/70">
            No lead status records available yet.
          </p>
        ) : (
          <div className="grid items-center gap-4 sm:grid-cols-2">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={82}
                    paddingAngle={2}
                  >
                    {chartData.map((entry) => (
                      <Cell
                        key={entry.status}
                        fill={STATUS_COLORS[entry.status]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E8E7E1',
                      borderRadius: '6px',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <ul className="space-y-2.5 text-sm">
              {data.map((item) => (
                <li
                  key={item.status}
                  className="flex items-center justify-between border-b border-brand-border/60 pb-1.5 last:border-b-0"
                >
                  <span className="flex items-center gap-2 text-brand-charcoal">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: STATUS_COLORS[item.status] }}
                    />
                    {LEAD_STATUS_LABELS[item.status]}
                  </span>
                  <span className="font-semibold text-brand-navy">{item.count}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
