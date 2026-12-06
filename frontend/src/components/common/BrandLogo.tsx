import { cn } from '@/lib/utils';

interface BrandLogoProps {
  variant?: 'dark' | 'light' | 'icon';
  className?: string;
}

export function BrandLogo({ variant = 'dark', className }: BrandLogoProps) {
  if (variant === 'icon') {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 40 40"
        fill="none"
        role="img"
        aria-label="Huurbaken"
        className={cn('h-9 w-9 shrink-0', className)}
      >
        <rect x="2" y="2" width="36" height="36" rx="4" fill="#193747" />
        <path
          d="M10 29V17.5L20 10L30 17.5V29"
          stroke="#F6F4EE"
          strokeWidth="2.2"
          strokeLinecap="square"
        />
        <path
          d="M15.5 29V20.5H24.5V29"
          stroke="#B69A68"
          strokeWidth="2"
          strokeLinecap="square"
        />
        <line
          x1="8"
          y1="29"
          x2="32"
          y2="29"
          stroke="#F6F4EE"
          strokeWidth="2.2"
          strokeLinecap="square"
        />
        <rect x="18.75" y="14.25" width="2.5" height="2.5" fill="#B69A68" />
      </svg>
    );
  }

  const isLight = variant === 'light';

  return (
    <span className={cn('inline-flex items-center gap-3', className)}>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 40 40"
        fill="none"
        aria-hidden="true"
        className="h-9 w-9 shrink-0"
      >
        <rect
          x="2"
          y="2"
          width="36"
          height="36"
          rx="4"
          fill={isLight ? '#F6F4EE' : '#193747'}
        />
        <path
          d="M10 29V17.5L20 10L30 17.5V29"
          stroke={isLight ? '#193747' : '#F6F4EE'}
          strokeWidth="2.2"
          strokeLinecap="square"
        />
        <path
          d="M15.5 29V20.5H24.5V29"
          stroke={isLight ? '#456B58' : '#B69A68'}
          strokeWidth="2"
          strokeLinecap="square"
        />
        <line
          x1="8"
          y1="29"
          x2="32"
          y2="29"
          stroke={isLight ? '#193747' : '#F6F4EE'}
          strokeWidth="2.2"
          strokeLinecap="square"
        />
        <rect x="18.75" y="14.25" width="2.5" height="2.5" fill="#B69A68" />
      </svg>
      <span
        className={cn(
          'font-heading text-lg font-semibold tracking-[0.06em]',
          isLight ? 'text-white' : 'text-brand-navy',
        )}
      >
        HUURBAKEN
      </span>
    </span>
  );
}
