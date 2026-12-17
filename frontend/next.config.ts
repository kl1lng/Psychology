/** @type {import('next').NextConfig} */
const ContentSecurityPolicy = `
  default-src 'self';
  script-src 'self' 'unsafe-eval' 'unsafe-inline' http: https: blob:;
  style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
  img-src 'self' blob: data: https://i.ytimg.com;
  media-src 'self' blob: data:;
  font-src 'self' data: https://fonts.gstatic.com;
  connect-src 'self' ws: wss:;
  frame-src 'self' https://www.youtube-nocookie.com;
  frame-ancestors 'self';
`
  .replace(/\s{2,}/g, ' ')
  .trim();

const nextConfig = {
  reactStrictMode: false,
  output: 'standalone',
  // FastAPI list routes end with "/" (e.g. /api/v1/assessments/). Without this flag Next.js strips the
  // slash with a 308, FastAPI then answers 307 to its internal host (http://backend:8000/...), and the
  // browser cannot follow it: test lists and other list requests fail.
  skipTrailingSlashRedirect: true,
  async rewrites() {
    const backend = process.env.INTERNAL_API_URL || 'http://localhost:8000';
    return [
      { source: '/api/:path*/', destination: `${backend}/api/:path*/` },
      { source: '/api/:path*', destination: `${backend}/api/:path*` },
      { source: '/static/:path*', destination: `${backend}/static/:path*` },
    ];
  },
  async redirects() {
    return [
      { source: '/mood', destination: '/', permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: ContentSecurityPolicy,
          },
        ],
      },
    ];
  },
};

export default nextConfig;


