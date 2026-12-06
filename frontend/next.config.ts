import path from 'path';
import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.resolve(__dirname),
  images: {
    unoptimized: true,
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ];
  },
  async rewrites() {
    return [
      { source: '/', destination: '/nl' },
      { source: '/about', destination: '/nl/about' },
      { source: '/how-it-works', destination: '/nl/how-it-works' },
      { source: '/faq', destination: '/nl/faq' },
      { source: '/contact', destination: '/nl/contact' },
      { source: '/privacy-policy', destination: '/nl/privacy-policy' },
      { source: '/impressum', destination: '/nl/impressum' },
    ];
  },
};

export default withNextIntl(nextConfig);
