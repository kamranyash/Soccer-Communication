/** @type {import('next').NextConfig} */
const CANONICAL_HOST = 'socal-or.org';

const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  poweredByHeader: false,
  experimental: {
    // Share images read these from disk, which the bundler can't see.
    outputFileTracingIncludes: {
      '/**/opengraph-image': ['./assets/fonts/**', './public/photos/share-*.jpg', './public/wordmark.svg'],
    },
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [
          {
            type: 'host',
            value: '(.*)-[a-z0-9]+\\.vercel\\.app', // preview deployments
          },
        ],
        destination: `https://${CANONICAL_HOST}/:path*`,
        permanent: false,
      },
    ];
  },
};

module.exports = nextConfig;  

