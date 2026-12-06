import { AdminUser } from '@/types/admin';
import { apiRequest } from './api-client';

export async function fetchAdminProfile(): Promise<AdminUser> {
  return apiRequest<AdminUser>('/admin/profile');
}

export async function updateAdminProfile(payload: {
  name?: string;
  email?: string;
}): Promise<AdminUser> {
  return apiRequest<AdminUser>('/admin/profile', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function changeAdminPassword(payload: {
  currentPassword: string;
  newPassword: string;
}): Promise<{ message: string }> {
  return apiRequest<{ message: string }>('/admin/change-password', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}
