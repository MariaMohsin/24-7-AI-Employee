import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  output: 'standalone',   // enables multi-stage Docker build
  async rewrites() {
    return [
      {
        source: '/api/backend/:path*',
        destination: `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/:path*`,
      },
    ]
  },
}

export default nextConfig
