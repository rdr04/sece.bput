import type { NextConfig } from 'next';
const securityHeaders = [
  {key: 'X-Content-Type-Options', value: 'nosniff'},
  {key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin'},
  {key: 'X-Frame-Options', value: 'SAMEORIGIN'},
  {key: 'Content-Security-Policy', value: "object-src 'none'; base-uri 'self'; frame-ancestors 'self'"},
  ...(process.env.NODE_ENV === 'production'
    ? [{key: 'Strict-Transport-Security', value: 'max-age=31536000'}]
    : []),
];
const config: NextConfig = {
  distDir: process.env.SECE_QA_DIST_DIR || '.next',
  reactStrictMode: true,
  images: {
    remotePatterns: [{ protocol: 'https', hostname: 'images.pexels.com', pathname: '/photos/**' }],
  },
  async headers() {
    return [{source: '/:path*', headers: securityHeaders}];
  }
};
export default config;
