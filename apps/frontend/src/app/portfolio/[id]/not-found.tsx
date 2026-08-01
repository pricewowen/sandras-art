import ArtworkNotFound from '@/components/artwork/ArtworkNotFound'

// Nested 404 UI when portfolio detail calls notFound() after a missing artwork body.
// Distinct from soft-fail ArtworkNotFound returns that keep a 200 with retry copy.
// backHref returns the visitor to /portfolio browse. No gateway retry from this shell.
export default function PortfolioArtworkNotFound() {
  return (
    <ArtworkNotFound
      title="Piece not found"
      message="This piece may be sold, archived, or unavailable. Return to the collection to browse other work."
      backHref="/portfolio"
      backLabel="Back to Portfolio"
    />
  )
}
