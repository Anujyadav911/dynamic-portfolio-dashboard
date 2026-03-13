import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Server-side external packages (Node.js crypto/scraping libs)
  serverExternalPackages: ['yahoo-finance2', 'cheerio', 'axios'],
  // Security headers
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          { key: 'Access-Control-Allow-Origin', value: '*' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
        ],
      },
    ];
  },
};

export default nextConfig;
