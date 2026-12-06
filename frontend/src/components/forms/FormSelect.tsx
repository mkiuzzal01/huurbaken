import * as React from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { FormFieldWrapper } from './FormFieldWrapper';

interface SelectOption {
  value: string;
  label: string;
}

interface FormSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  name: string;
  options: SelectOption[];
  placeholder?: string;
  error?: string;
}

export const FormSelect = React.forwardRef<HTMLSelectElement, FormSelectProps>(
  (
    { label, name, options, placeholder, error, required, className, ...props },
    ref,
  ) => {
    const selectId = `field-${name}`;

    return (
      <FormFieldWrapper id={selectId} label={label} required={required} error={error}>
        <div className="relative">
          <select
            id={selectId}
            name={name}
            ref={ref}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${selectId}-error` : undefined}
            className={cn(
              'flex h-11 w-full appearance-none rounded-md border border-brand-border bg-white px-3.5 py-2 pr-9 text-sm text-brand-charcoal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy focus-visible:border-brand-navy disabled:cursor-not-allowed disabled:opacity-50',
              error && 'border-red-500 focus-visible:ring-red-600',
              className,
            )}
            {...props}
          >
            {placeholder ? (
              <option value="" disabled>
                {placeholder}
              </option>
            ) : null}
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-charcoal/60"
            aria-hidden="true"
          />
        </div>
      </FormFieldWrapper>
    );
  },
);
FormSelect.displayName = 'FormSelect';
