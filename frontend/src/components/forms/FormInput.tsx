'use client';

import * as React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  name: string;
  error?: string;
  helperText?: string;
}

export const FormInput = React.forwardRef<HTMLInputElement, FormInputProps>(
  ({ label, name, error, helperText, required, className, ...props }, ref) => {
    const inputId = `field-${name}`;
    const errorId = `${inputId}-error`;

    return (
      <div className="space-y-1.5">
        <Label htmlFor={inputId}>
          {label}
          {required ? <span className="ml-1 text-red-700" aria-hidden="true">*</span> : null}
        </Label>
        <Input
          id={inputId}
          name={name}
          ref={ref}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={cn(
            error && 'border-red-500 focus-visible:ring-red-600',
            className,
          )}
          {...props}
        />
        {helperText && !error ? (
          <p className="text-xs text-brand-charcoal/70">{helperText}</p>
        ) : null}
        {error ? (
          <p id={errorId} role="alert" className="text-xs font-medium text-red-700">
            {error}
          </p>
        ) : null}
      </div>
    );
  },
);
FormInput.displayName = 'FormInput';
