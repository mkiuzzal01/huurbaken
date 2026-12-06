import * as React from 'react';
import { cn } from '@/lib/utils';
import { FORM_CONTROL_BASE } from './form-styles';

const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type, ...props }, ref) => (
    <input
      type={type}
      className={cn(FORM_CONTROL_BASE, 'h-10', className)}
      ref={ref}
      {...props}
    />
  ),
);
Input.displayName = 'Input';

export { Input };
