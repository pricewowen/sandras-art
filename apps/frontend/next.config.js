// Storage account name drives the allowed image remote pattern. Falls back to
// the dev account so local builds without the env var still work.
const AZURE_STORAGE_ACCOUNT_NAME =
  process.env.AZURE_STORAGE_ACCOUNT_NAME
  ?? process.env.NEXT_PUBLIC_AZURE_STORAGE_ACCOUNT_NAME
  ?? 'sandraartdevstorage'

const nextConfig = {
  output: 'standalone',
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: `${AZURE_STORAGE_ACCOUNT_NAME}.blob.core.windows.net`,
        pathname: '/artworks/**',
      },
      {
        protocol: 'https',
        hostname: '**.cdninstagram.com',
      },
      {
        protocol: 'https',
        hostname: '**.fbcdn.net',
      },
    ],
  },
  async redirects() {
    return [
      { source: '/admin/shop', destination: '/admin/listings', permanent: true },
      { source: '/admin/portfolio', destination: '/admin/works', permanent: true },
      { source: '/admin/artworks', destination: '/admin/works', permanent: true },
      { source: '/admin/login', destination: '/sign-in', permanent: true },
      { source: '/admin', destination: '/admin/dashboard', permanent: true },
    ]
  },
}
module.exports = nextConfig