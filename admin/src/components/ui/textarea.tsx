import * as React from 'react';
import { cn } from '@/lib/utils';
import { FORM_CONTROL_BASE } from './form-styles';

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(FORM_CONTROL_BASE, 'min-h-[96px]', className)}
    {...props}
  />
));
Textarea.displayName = 'Textarea';

export { Textarea };
