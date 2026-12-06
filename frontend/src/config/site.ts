const defaultApiUrl =
  process.env.NODE_ENV === 'production'
    ? '/api'
    : 'http://localhost:4000/api';

const defaultSiteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : 'http://localhost:3000';

export const SITE_CONFIG = {
  brandName: 'Huurbaken',
  companyLegalName: 'Huurbaken Wohnimmobilien GmbH (Fictional Demo)',
  demoContactEmail: 'info@huurbaken-demo.de',
  demoPhone: '+49 (0) 30 5550 1400',
  demoAddress: 'Friedrichstraße 114A, 10117 Berlin, Germany',
  apiBaseUrl: process.env.NEXT_PUBLIC_API_URL || defaultApiUrl,
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || defaultSiteUrl,
} as const;
