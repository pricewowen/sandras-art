import { getArtworkById } from '@/lib/api'
import type { Metadata } from 'next'

// Next.js metadata helper for shop and portfolio detail routes.
// Provides title, description, and Open Graph (using the artwork's own photo
// when available, falling back to the brand logo).
export async function generateArtworkDetailMetadata(
    id: string,
    fallbackTitle: string,
): Promise<Metadata> {
  try {
    const artwork = await getArtworkById(id)
    const name = artwork?.title?.trim()
    const description = artwork?.description?.trim()

    // getArtworkById doesn't run the images through a mapper, so a raw item
    // here may be a plain string URL or an object like { imageUrl: '...' }.
    const rawImage: unknown = artwork?.images?.[0]
    const image =
        typeof rawImage === 'string'
            ? rawImage
            : (rawImage as { imageUrl?: string } | undefined)?.imageUrl

    if (name) {
      return {
        title: name,
        description: description || undefined,
        openGraph: {
          title: name,
          description: description || undefined,
          images: image
              ? [{ url: image, alt: name }]
              : [{ url: '/images/brand/logo-v2.png', alt: 'Sandra Armstrong' }],
        },
      }
    }
  } catch {
    // API unreachable or missing row uses the route fallback title.
  }
  return { title: fallbackTitle }
}