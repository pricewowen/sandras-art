/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'sandraartdevstorage.blob.core.windows.net',
        pathname: '/artworks/**',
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
