import { cva } from 'class-variance-authority';

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-brand-navy text-white hover:bg-brand-navy-dark shadow-sm',
        secondary:
          'bg-brand-green text-white hover:bg-brand-green-dark shadow-sm',
        outline:
          'border border-brand-border bg-white text-brand-navy hover:bg-brand-ivory',
        ghost: 'text-brand-navy hover:bg-brand-navy/5',
        destructive: 'bg-red-700 text-white hover:bg-red-800 shadow-sm',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-8 px-3 text-xs',
        lg: 'h-11 px-6',
        icon: 'h-9 w-9',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);
