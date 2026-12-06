import { LEAD_STATUS_LABELS } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import { LeadStatus } from '@/types/admin';

const STATUS_STYLES: Record<LeadStatus, string> = {
  NEW: 'border-sky-200 bg-sky-50 text-sky-900',
  CONTACTED: 'border-amber-200 bg-amber-50 text-amber-900',
  QUALIFIED: 'border-emerald-200 bg-emerald-50 text-emerald-900',
  OFFER_SENT: 'border-indigo-200 bg-indigo-50 text-indigo-900',
  COMPLETED: 'border-brand-green/30 bg-brand-green/10 text-brand-green-dark',
  REJECTED: 'border-slate-200 bg-slate-100 text-slate-700',
};

interface StatusBadgeProps {
  status: LeadStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
        STATUS_STYLES[status],
        className,
      )}
    >
      {LEAD_STATUS_LABELS[status]}
    </span>
  );
}
