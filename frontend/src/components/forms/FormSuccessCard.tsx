import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface FormSuccessCardProps {
  title: string;
  description: string;
  resetLabel: string;
  onReset: () => void;
  className?: string;
}

/** Displays a consistent confirmation panel after a public form submission succeeds. */
export function FormSuccessCard({
  title,
  description,
  resetLabel,
  onReset,
  className,
}: FormSuccessCardProps) {
  return (
    <div
      role="status"
      className={cn(
        'rounded-lg border border-brand-green/30 bg-white p-8 text-center',
        className,
      )}
    >
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-brand-green/10 text-brand-green">
        <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="mt-4 font-heading text-xl font-semibold text-brand-navy">
        {title}
      </h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-brand-charcoal/85">
        {description}
      </p>
      <div className="mt-5">
        <Button type="button" variant="outline" onClick={onReset}>
          {resetLabel}
        </Button>
      </div>
    </div>
  );
}
