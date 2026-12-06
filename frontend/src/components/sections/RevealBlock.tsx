'use client';

import { ReactNode, useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface RevealBlockProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/** Smoothly reveals content on first viewport entry using native IntersectionObserver. */
export function RevealBlock({
  children,
  className,
  delay = 0,
}: RevealBlockProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      typeof IntersectionObserver === 'undefined'
    ) {
      setVisible(true);
      return;
    }

    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '-40px 0px' },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={delay > 0 ? { transitionDelay: `${Math.round(delay * 1000)}ms` } : undefined}
      className={cn(
        'transition-[opacity,transform] duration-500 ease-out motion-reduce:transform-none motion-reduce:transition-none',
        visible ? 'translate-y-0 opacity-100' : 'translate-y-3.5 opacity-0',
        className,
      )}
    >
      {children}
    </div>
  );
}
