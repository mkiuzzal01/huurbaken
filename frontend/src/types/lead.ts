export type PropertyType =
  | 'APARTMENT'
  | 'SINGLE_FAMILY_HOME'
  | 'MULTI_FAMILY_BUILDING'
  | 'RESIDENTIAL_INVESTMENT';

export type OccupancyStatus =
  | 'FULLY_RENTED'
  | 'PARTIALLY_RENTED'
  | 'VACANT';

export interface CreateLeadPayload {
  fullName: string;
  email: string;
  phone: string;
  propertyAddress: string;
  postalCode: string;
  city: string;
  propertyType: PropertyType;
  numberOfUnits: number;
  occupancyStatus: OccupancyStatus;
  estimatedValue?: number;
  message?: string;
  privacyConsent: boolean;
}

export interface CreateLeadResponse {
  id: string;
  status: string;
  createdAt: string;
  message: string;
}

export interface CreateContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface CreateContactResponse {
  id: string;
  createdAt: string;
  message: string;
}
