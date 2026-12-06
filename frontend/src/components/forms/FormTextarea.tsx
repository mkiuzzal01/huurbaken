import * as React from 'react';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { FormFieldWrapper } from './FormFieldWrapper';

interface FormTextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  name: string;
  error?: string;
}

export const FormTextarea = React.forwardRef<HTMLTextAreaElement, FormTextareaProps>(
  ({ label, name, error, required, className, ...props }, ref) => {
    const textareaId = `field-${name}`;

    return (
      <FormFieldWrapper id={textareaId} label={label} required={required} error={error}>
        <Textarea
          id={textareaId}
          name={name}
          ref={ref}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${textareaId}-error` : undefined}
          className={cn(
            error && 'border-red-500 focus-visible:ring-red-600',
            className,
          )}
          {...props}
        />
      </FormFieldWrapper>
    );
  },
);
FormTextarea.displayName = 'FormTextarea';
