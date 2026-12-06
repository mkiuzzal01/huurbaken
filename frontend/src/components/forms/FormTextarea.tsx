'use client';

import * as React from 'react';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

interface FormTextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  name: string;
  error?: string;
}

export const FormTextarea = React.forwardRef<HTMLTextAreaElement, FormTextareaProps>(
  ({ label, name, error, required, className, ...props }, ref) => {
    const textareaId = `field-${name}`;
    const errorId = `${textareaId}-error`;

    return (
      <div className="space-y-1.5">
        <Label htmlFor={textareaId}>
          {label}
          {required ? <span className="ml-1 text-red-700" aria-hidden="true">*</span> : null}
        </Label>
        <Textarea
          id={textareaId}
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
        {error ? (
          <p id={errorId} role="alert" className="text-xs font-medium text-red-700">
            {error}
          </p>
        ) : null}
      </div>
    );
  },
);
FormTextarea.displayName = 'FormTextarea';
