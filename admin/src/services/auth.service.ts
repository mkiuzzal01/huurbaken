import { AdminUser, AuthSessionResponse } from '@/types/admin';
import { apiRequest } from './api-client';

export async function loginAdmin(credentials: {
  email: string;
  password: string;
}): Promise<AuthSessionResponse> {
  return apiRequest<AuthSessionResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
    skipAuthRefresh: true,
  });
}

export async function refreshAdminSession(): Promise<AuthSessionResponse> {
  return apiRequest<AuthSessionResponse>('/auth/refresh', {
    method: 'POST',
    body: JSON.stringify({}),
    skipAuthRefresh: true,
  });
}

export async function logoutAdmin(): Promise<void> {
  await apiRequest<{ message: string }>('/auth/logout', {
    method: 'POST',
    body: JSON.stringify({}),
    skipAuthRefresh: true,
  });
}

export async function fetchCurrentAdmin(): Promise<AdminUser> {
  return apiRequest<AdminUser>('/auth/me');
}
