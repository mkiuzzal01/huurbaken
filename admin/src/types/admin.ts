export type LeadStatus =
  | 'NEW'
  | 'CONTACTED'
  | 'QUALIFIED'
  | 'OFFER_SENT'
  | 'COMPLETED'
  | 'REJECTED';

export type PropertyType =
  | 'APARTMENT'
  | 'SINGLE_FAMILY_HOME'
  | 'MULTI_FAMILY_BUILDING'
  | 'RESIDENTIAL_INVESTMENT';

export type OccupancyStatus = 'FULLY_RENTED' | 'PARTIALLY_RENTED' | 'VACANT';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthSessionResponse {
  accessToken: string;
  expiresInSeconds: number;
  admin: AdminUser;
}

export interface Lead {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  propertyAddress: string;
  postalCode: string;
  city: string;
  propertyType: PropertyType;
  numberOfUnits: number;
  occupancyStatus: OccupancyStatus;
  estimatedValue: number | null;
  message: string | null;
  status: LeadStatus;
  privacyConsent: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LeadNote {
  id: string;
  leadId: string;
  adminId: string;
  content: string;
  createdAt: string;
  admin: {
    id: string;
    name: string;
    email: string;
  };
}

export interface LeadActivity {
  id: string;
  leadId: string;
  adminId: string | null;
  type: 'CREATED' | 'STATUS_CHANGED' | 'UPDATED' | 'NOTE_ADDED';
  summary: string;
  createdAt: string;
  admin: {
    id: string;
    name: string;
  } | null;
}

export interface LeadDetail extends Lead {
  notes: LeadNote[];
  activities: LeadActivity[];
}

export interface PaginatedLeadsResponse {
  items: Lead[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface LeadQueryParams {
  search?: string;
  status?: LeadStatus | '';
  propertyType?: PropertyType | '';
  dateFrom?: string;
  dateTo?: string;
  sortBy?: 'createdAt' | 'updatedAt' | 'fullName' | 'city' | 'estimatedValue' | 'status';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface DashboardOverview {
  summary: {
    totalLeads: number;
    newLeads: number;
    contactedLeads: number;
    qualifiedLeads: number;
    offersSent: number;
    completedLeads: number;
    rejectedLeads: number;
  };
  statusDistribution: Array<{
    status: LeadStatus;
    count: number;
  }>;
  monthlyInquiries: Array<{
    month: string;
    label: string;
    count: number;
  }>;
  recentInquiries: Array<{
    id: string;
    fullName: string;
    email: string;
    city: string;
    propertyType: PropertyType;
    status: LeadStatus;
    estimatedValue: number | null;
    createdAt: string;
  }>;
  latestActivity: Array<{
    id: string;
    type: string;
    summary: string;
    createdAt: string;
    lead: {
      id: string;
      fullName: string;
      city: string;
    };
    admin: {
      id: string;
      name: string;
    } | null;
  }>;
}
