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

const EUR_FORMATTER = new Intl.NumberFormat('de-DE', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
});

const DATE_TIME_FORMATTER = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

const DATE_SHORT_FORMATTER = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
});

/** Converts a typed enum-to-label map into sorted option entries. */
export function getLabelOptions<TKey extends string>(
  labels: Record<TKey, string>,
): Array<{ value: TKey; label: string }> {
  return (Object.keys(labels) as TKey[]).map((value) => ({
    value,
    label: labels[value],
  }));
}

export function formatCurrencyEur(value: number | null | undefined): string {
  if (value === null || value === undefined) return '—';
  return EUR_FORMATTER.format(value);
}

export function formatDateTime(iso: string): string {
  return DATE_TIME_FORMATTER.format(new Date(iso));
}

export function formatDateShort(iso: string): string {
  return DATE_SHORT_FORMATTER.format(new Date(iso));
}
