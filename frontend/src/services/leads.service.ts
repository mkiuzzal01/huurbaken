import { apiRequest } from './api-client';
import {
  CreateContactPayload,
  CreateContactResponse,
  CreateLeadPayload,
  CreateLeadResponse,
} from '@/types/lead';

export async function submitPropertyLead(
  payload: CreateLeadPayload,
): Promise<CreateLeadResponse> {
  return apiRequest<CreateLeadResponse>('/leads', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function submitContactMessage(
  payload: CreateContactPayload,
): Promise<CreateContactResponse> {
  return apiRequest<CreateContactResponse>('/contact', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
