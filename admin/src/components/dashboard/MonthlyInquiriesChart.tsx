import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DashboardOverview } from '@/types/admin';

interface MonthlyInquiriesChartProps {
  data: DashboardOverview['monthlyInquiries'];
}

export function MonthlyInquiriesChart({ data }: MonthlyInquiriesChartProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Monthly Property Inquiries</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E8E7E1" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: '#5A6065', fontSize: 12 }}
                axisLine={{ stroke: '#E8E7E1' }}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: '#5A6065', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: '#F6F4EE' }}
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E8E7E1',
                  borderRadius: '6px',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="count" name="Inquiries" fill="#193747" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
