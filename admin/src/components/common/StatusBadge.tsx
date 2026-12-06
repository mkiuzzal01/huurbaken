import { LEAD_STATUS_LABELS } from '@/lib/formatters';
import { LEAD_STATUS_META } from '@/lib/status';
import { cn } from '@/lib/utils';
import { LeadStatus } from '@/types/admin';

interface StatusBadgeProps {
  status: LeadStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
        LEAD_STATUS_META[status].badgeClass,
        className,
      )}
    >
      {LEAD_STATUS_LABELS[status]}
    </span>
  );
}
