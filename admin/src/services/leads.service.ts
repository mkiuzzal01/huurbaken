import {
  Lead,
  LeadDetail,
  LeadNote,
  LeadQueryParams,
  LeadStatus,
  OccupancyStatus,
  PaginatedLeadsResponse,
  PropertyType,
} from '@/types/admin';
import { apiRequest } from './api-client';

export async function fetchLeads(
  params: LeadQueryParams,
): Promise<PaginatedLeadsResponse> {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') {
      searchParams.set(key, String(value));
    }
  });

  const query = searchParams.toString();
  return apiRequest<PaginatedLeadsResponse>(
    `/admin/leads${query ? `?${query}` : ''}`,
  );
}

export async function fetchLeadDetail(id: string): Promise<LeadDetail> {
  return apiRequest<LeadDetail>(`/admin/leads/${id}`);
}

export async function updateLeadStatus(
  id: string,
  status: LeadStatus,
): Promise<Lead> {
  return apiRequest<Lead>(`/admin/leads/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export interface UpdateLeadPayload {
  fullName?: string;
  email?: string;
  phone?: string;
  propertyAddress?: string;
  postalCode?: string;
  city?: string;
  propertyType?: PropertyType;
  numberOfUnits?: number;
  occupancyStatus?: OccupancyStatus;
  estimatedValue?: number | null;
  message?: string | null;
}

export async function updateLead(
  id: string,
  payload: UpdateLeadPayload,
): Promise<Lead> {
  return apiRequest<Lead>(`/admin/leads/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function deleteLead(
  id: string,
): Promise<{ id: string; deleted: boolean }> {
  return apiRequest<{ id: string; deleted: boolean }>(`/admin/leads/${id}`, {
    method: 'DELETE',
  });
}

export async function addLeadNote(
  id: string,
  content: string,
): Promise<LeadNote> {
  return apiRequest<LeadNote>(`/admin/leads/${id}/notes`, {
    method: 'POST',
    body: JSON.stringify({ content }),
  });
}
