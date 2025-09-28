/** @type {import('next').NextConfig} */
const nextConfig = {
  // Ensure proper client-side rendering and disable problematic optimizations
  experimental: {
    esmExternals: false,
  },
  // Force dynamic rendering to avoid SSR/hydration issues  
  reactStrictMode: false,
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:7892',
    NEXT_PUBLIC_WS_URL: process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:7892',
  },
  // Configure headers for better API communication
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
        ],
      },
    ];
  },
}

module.exports = nextConfig