import { DashboardOverview } from '@/types/admin';
import { apiRequest } from './api-client';

export async function fetchDashboardOverview(): Promise<DashboardOverview> {
  return apiRequest<DashboardOverview>('/admin/dashboard');
}
