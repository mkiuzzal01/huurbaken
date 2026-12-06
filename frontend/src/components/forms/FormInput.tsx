import * as React from 'react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { FormFieldWrapper } from './FormFieldWrapper';

interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  name: string;
  error?: string;
}

export const FormInput = React.forwardRef<HTMLInputElement, FormInputProps>(
  ({ label, name, error, required, className, ...props }, ref) => {
    const inputId = `field-${name}`;

    return (
      <FormFieldWrapper id={inputId} label={label} required={required} error={error}>
        <Input
          id={inputId}
          name={name}
          ref={ref}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : undefined}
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
FormInput.displayName = 'FormInput';
