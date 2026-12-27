/** @type {import('next').NextConfig} */
const CANONICAL_HOST = 'socal-or.org';

/** The filters each list page takes. A page with none of them set is made ahead of time. */
const LISTS = {
  posts: ['search', 'type', 'ageGroup', 'level', 'region'],
  players: ['search', 'position', 'ageGroup', 'level', 'region', 'sort'],
  coaches: ['search', 'level', 'region', 'sort'],
  pickup: ['search', 'ageGroup', 'level', 'region'],
  tournaments: ['search', 'ageGroup', 'gender', 'region'],
  scrimmages: [],
};
const SIGNED_IN = ['__Secure-next-auth.session-token', 'next-auth.session-token'];

const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  poweredByHeader: false,
  experimental: {
    // How long a page fetched ahead of a click can still be used, in seconds.
    staleTimes: { dynamic: 30, static: 60 },
    // Each page made at the same time opens its own database connections, and 8 at once ran out of them.
    staticGenerationMaxConcurrency: 1,
  },
  // Share images read these from disk, which the bundler can't see.
  outputFileTracingIncludes: {
    '/**/opengraph-image': ['./assets/fonts/**', './public/photos/share-*.jpg', './public/wordmark.svg'],
  },
  async rewrites() {
    return {
      beforeFiles: Object.entries(LISTS).map(([list, filters]) => ({
        source: `/${list}`,
        destination: `/open/${list}`,
        missing: [
          ...[...filters, 'page'].map((key) => ({ type: 'query', key })),
          // Coaches look the same to everyone. The rest show members more.
          ...(list === 'coaches' ? [] : SIGNED_IN.map((key) => ({ type: 'cookie', key }))),
        ],
      })),
    };
  },
  async headers() {
    return [
      {
        // Browsers keep these for a month, so a new picture needs a new file name.
        source: '/:file(photos/.*|.*\\.svg)',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=31536000' }],
      },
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
      // However members get here (a bookmark, a search, the icon on their phone), they land on their own home page.
      // The front page is made ahead of time and is the same for everyone, so this can't wait until it renders.
      ...SIGNED_IN.map((key) => ({ source: '/', has: [{ type: 'cookie', key }], destination: '/home', permanent: false })),
      // Moved under the profile in December 2026.
      { source: '/messages/:id*', destination: '/profile/messages/:id*', permanent: false },
      { source: '/profile/edit', destination: '/profile', permanent: false },
      { source: '/posts/my-posts', destination: '/profile/posts', permanent: false },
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

