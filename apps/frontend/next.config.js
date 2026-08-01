// Storage account name drives the allowed image remote pattern. Falls back to
// the dev account so local builds without the env var still work.
// const AZURE_STORAGE_ACCOUNT_NAME =
//  process.env.AZURE_STORAGE_ACCOUNT_NAME
  //?? process.env.NEXT_PUBLIC_AZURE_STORAGE_ACCOUNT_NAME
 // ?? 'sandraartdevstorage' 

const nextConfig = {
  // Standalone bundle for container deploy. Matches the Docker image build in CI.
  output: 'standalone',
  // Monorepo has lockfiles at repo root and apps/frontend. Pin Turbopack to this app
  // so it resolves next/ from local node_modules instead of the wrong workspace root.
  turbopack: {
    root: __dirname,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        // Dev blob storage. Artwork catalog and commission reference images.
        hostname: 'sandraartdevstorage.blob.core.windows.net',
      },
      {
        protocol: 'https',
        // Prod blob storage. Both hosts allowed so one build works on dev, staging, and prod.
        // Blob only. No CDN hostname is allowed here.
        hostname: 'sandraartprodstorage.blob.core.windows.net',
      },
      {
        protocol: 'https',
        // Instagram embed thumbnails on the homepage feed.
        hostname: '**.cdninstagram.com',
      },
      {
        protocol: 'https',
        // Fallback CDN host for Instagram media when Meta serves from fbcdn.
        hostname: '**.fbcdn.net',
      },
    ],
  },
  async redirects() {
    return [
      // Legacy admin URLs from early builds. Permanent so bookmarks update once.
      { source: '/admin/shop', destination: '/admin/listings', permanent: true },
      { source: '/admin/portfolio', destination: '/admin/works', permanent: true },
      { source: '/admin/artworks', destination: '/admin/works', permanent: true },
      // Single shared sign-in replaced the old admin-only login page.
      { source: '/admin/login', destination: '/sign-in', permanent: true },
      { source: '/admin', destination: '/admin/dashboard', permanent: true },
    ]
  },
}
module.exports = nextConfig