import { Menu } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

interface AdminHeaderProps {
  onMenuClick: () => void;
}

export function AdminHeader({ onMenuClick }: AdminHeaderProps) {
  const { admin } = useAuth();

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-brand-border bg-white px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-brand-border text-brand-navy hover:bg-brand-ivory lg:hidden"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>
        <span className="text-xs font-medium uppercase tracking-wider text-brand-charcoal/65">
          Internal Real Estate Portal
        </span>
      </div>

      {admin ? (
        <div className="flex items-center gap-3 text-right">
          <div className="hidden sm:block">
            <p className="text-sm font-medium text-brand-navy">{admin.name}</p>
            <p className="text-xs text-brand-charcoal/65">{admin.email}</p>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-navy text-xs font-semibold text-white">
            {admin.name
              .split(' ')
              .map((part) => part[0])
              .join('')
              .slice(0, 2)
              .toUpperCase()}
          </div>
        </div>
      ) : null}
    </header>
  );
}
