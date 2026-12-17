import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Os testes e2e buildam em outra pasta para não derrubar o `next dev` (que usa `.next`)
  distDir: process.env.NEXT_DIST_DIR || '.next',
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
    formats: ['image/webp', 'image/avif'],
    minimumCacheTTL: 60,
  },
  experimental: {
    optimizePackageImports: ['@phosphor-icons/react'],
  },
  env: {
    PRIVACY_POLICY_REVIEWED: process.env.PRIVACY_POLICY_REVIEWED ?? 'false',
  },
  compress: true,
  poweredByHeader: false,
  generateEtags: true,
  httpAgentOptions: {
    keepAlive: true,
  },
  // Otimizações de performance
  compiler: {
    removeConsole:
      process.env.NODE_ENV === 'production'
        ? { exclude: ['error', 'warn'] }
        : false,
  },
  // Configurações de cache
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: '/:lang(pt-BR|en)/images/:path*',
          destination: '/images/:path*',
        },
        {
          source: '/:lang(pt-BR|en)/fonts/:path*',
          destination: '/fonts/:path*',
        },
      ],
    }
  },

  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
        ],
      },
      {
        source: '/fonts/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/images/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ]
  },
}

export default nextConfig
