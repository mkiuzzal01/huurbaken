const defaultApiUrl =
  process.env.NODE_ENV === 'production'
    ? '/api'
    : 'http://localhost:4000/api';

const rawApiBaseUrl = process.env.NEXT_PUBLIC_API_URL || defaultApiUrl;

export const SITE_CONFIG = {
  companyLegalName: 'Huurbaken Wohnimmobilien GmbH (Fictional Demo)',
  demoContactEmail: 'info@huurbaken-demo.de',
  demoPhone: '+49 (0) 30 5550 1400',
  demoAddress: 'Friedrichstraße 114A, 10117 Berlin, Germany',
  apiBaseUrl: rawApiBaseUrl.replace(/\/+$/, ''),
} as const;
