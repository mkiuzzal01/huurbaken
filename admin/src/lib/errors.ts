import { QueryClient } from '@tanstack/react-query';
import { ApiError } from '@/services/api-client';

/** Extracts a safe display message from API or runtime errors. */
export function getErrorMessage(error: unknown, fallback: string): string {
  return (error instanceof ApiError || error instanceof Error) && error.message
    ? error.message
    : fallback;
}

/** Invalidates shared lead list, dashboard overview, and optional single-lead caches. */
export async function invalidateLeadQueries(
  queryClient: QueryClient,
  leadId?: string,
): Promise<void> {
  const invalidations = [
    queryClient.invalidateQueries({ queryKey: ['leads'] }),
    queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
  ];

  if (leadId) {
    invalidations.push(queryClient.invalidateQueries({ queryKey: ['lead', leadId] }));
  }

  await Promise.all(invalidations);
}
