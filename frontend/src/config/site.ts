export const SITE_CONFIG = {
  brandName: 'Huurbaken',
  companyLegalName: 'Huurbaken Wohnimmobilien GmbH (Fictional Demo)',
  demoContactEmail: 'info@huurbaken-demo.de',
  demoPhone: '+49 (0) 30 5550 1400',
  demoAddress: 'Friedrichstraße 114A, 10117 Berlin, Germany',
  apiBaseUrl: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api',
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
} as const;
