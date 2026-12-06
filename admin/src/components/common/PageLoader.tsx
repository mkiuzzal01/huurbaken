import { LoadingSpinner } from './LoadingSpinner';

interface PageLoaderProps {
  label?: string;
  fullScreen?: boolean;
}

/** Displays a centered loading indicator for full-screen or page content views. */
export function PageLoader({ label = 'Loading...', fullScreen = false }: PageLoaderProps) {
  return (
    <div
      className={
        fullScreen
          ? 'flex min-h-screen items-center justify-center bg-brand-ivory'
          : 'flex items-center justify-center py-24'
      }
    >
      <LoadingSpinner label={label} />
    </div>
  );
}
