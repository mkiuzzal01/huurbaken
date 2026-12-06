'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

interface FormCheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: React.ReactNode;
  name: string;
  error?: string;
}

export const FormCheckbox = React.forwardRef<HTMLInputElement, FormCheckboxProps>(
  ({ label, name, error, className, ...props }, ref) => {
    const inputId = `field-${name}`;
    const errorId = `${inputId}-error`;

    return (
      <div className="space-y-1.5">
        <div className="flex items-start gap-3">
          <input
            id={inputId}
            name={name}
            type="checkbox"
            ref={ref}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            className={cn(
              'mt-1 h-4 w-4 shrink-0 rounded border-brand-border text-brand-navy focus:ring-2 focus:ring-brand-navy',
              error && 'border-red-500',
              className,
            )}
            {...props}
          />
          <label
            htmlFor={inputId}
            className="text-sm leading-relaxed text-brand-charcoal/90"
          >
            {label}
          </label>
        </div>
        {error ? (
          <p id={errorId} role="alert" className="text-xs font-medium text-red-700">
            {error}
          </p>
        ) : null}
      </div>
    );
  },
);
FormCheckbox.displayName = 'FormCheckbox';
