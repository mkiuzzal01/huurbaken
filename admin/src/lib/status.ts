import type { CSSProperties } from 'react';
import { LeadStatus } from '@/types/admin';

export interface StatusStyleMeta {
  badgeClass: string;
  accentClass: string;
  chartColor: string;
}

export const LEAD_STATUS_META: Record<LeadStatus, StatusStyleMeta> = {
  NEW: {
    badgeClass: 'border-sky-200 bg-sky-50 text-sky-900',
    accentClass: 'bg-sky-50 text-sky-800',
    chartColor: '#0284C7',
  },
  CONTACTED: {
    badgeClass: 'border-amber-200 bg-amber-50 text-amber-900',
    accentClass: 'bg-amber-50 text-amber-800',
    chartColor: '#D97706',
  },
  QUALIFIED: {
    badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    accentClass: 'bg-emerald-50 text-emerald-800',
    chartColor: '#059669',
  },
  OFFER_SENT: {
    badgeClass: 'border-indigo-200 bg-indigo-50 text-indigo-900',
    accentClass: 'bg-indigo-50 text-indigo-800',
    chartColor: '#4F46E5',
  },
  COMPLETED: {
    badgeClass: 'border-brand-green/30 bg-brand-green/10 text-brand-green-dark',
    accentClass: 'bg-brand-green/10 text-brand-green',
    chartColor: '#456B58',
  },
  REJECTED: {
    badgeClass: 'border-slate-200 bg-slate-100 text-slate-700',
    accentClass: 'bg-slate-100 text-slate-700',
    chartColor: '#64748B',
  },
};

export const CHART_TOOLTIP_STYLE: CSSProperties = {
  backgroundColor: '#FFFFFF',
  border: '1px solid #E8E7E1',
  borderRadius: '6px',
  fontSize: '12px',
};
