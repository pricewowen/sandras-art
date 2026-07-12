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
}

module.exports = nextConfig
