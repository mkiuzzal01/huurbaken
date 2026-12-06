import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'rounded-lg border border-brand-border bg-white px-6 py-12 text-center',
        className,
      )}
    >
      <h3 className="font-heading text-base font-semibold text-brand-navy">{title}</h3>
      {description ? (
        <p className="mx-auto mt-1.5 max-w-md text-sm text-brand-charcoal/75">
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
