import { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface StatCardProps {
  label: string;
  value: number;
  icon: LucideIcon;
  accentClass?: string;
}

export function StatCard({
  label,
  value,
  icon: Icon,
  accentClass = 'bg-brand-navy/5 text-brand-navy',
}: StatCardProps) {
  return (
    <Card>
      <CardContent className="flex items-center justify-between p-5">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-brand-charcoal/70">
            {label}
          </p>
          <p className="mt-1.5 font-heading text-2xl font-semibold text-brand-navy">
            {value}
          </p>
        </div>
        <div
          className={cn(
            'flex h-10 w-10 items-center justify-center rounded-md',
            accentClass,
          )}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
      </CardContent>
    </Card>
  );
}
