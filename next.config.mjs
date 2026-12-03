/** @type {import('next').NextConfig} */
const nextConfig = {
  // Native / Node-only packages must stay external to the server bundle.
  serverExternalPackages: ['better-sqlite3', 'pdfkit'],
  images: { unoptimized: true },
  // Allow proxied preview hosts to load dev assets.
  allowedDevOrigins: ['*.e2b.app', '*.e2b.dev', 'localhost:3000', '127.0.0.1:3000'],
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
};

export default nextConfig;
