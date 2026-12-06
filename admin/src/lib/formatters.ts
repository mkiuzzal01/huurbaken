import { LeadStatus, OccupancyStatus, PropertyType } from '@/types/admin';

export const PROPERTY_TYPE_LABELS: Record<PropertyType, string> = {
  APARTMENT: 'Apartment',
  SINGLE_FAMILY_HOME: 'Single-family home',
  MULTI_FAMILY_BUILDING: 'Multi-family building',
  RESIDENTIAL_INVESTMENT: 'Residential investment',
};

export const OCCUPANCY_STATUS_LABELS: Record<OccupancyStatus, string> = {
  FULLY_RENTED: 'Fully rented',
  PARTIALLY_RENTED: 'Partially rented',
  VACANT: 'Vacant',
};

export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  NEW: 'New',
  CONTACTED: 'Contacted',
  QUALIFIED: 'Qualified',
  OFFER_SENT: 'Offer Sent',
  COMPLETED: 'Completed',
  REJECTED: 'Rejected',
};

export function formatCurrencyEur(value: number | null | undefined): string {
  if (value === null || value === undefined) return '—';
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(iso));
}

export function formatDateShort(iso: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
  }).format(new Date(iso));
}
