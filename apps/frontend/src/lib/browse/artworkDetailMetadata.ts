import { getArtworkById } from '@/lib/api'
import type { Metadata } from 'next'

// Next.js metadata helper for shop and portfolio detail routes.
// Builds title, description, and Open Graph from artwork-service data.
export async function generateArtworkDetailMetadata(
  id: string,
  fallbackTitle: string,
): Promise<Metadata> {
  try {
    // id comes from the detail route param. getArtworkById goes to the API helper then gateway then artwork-service.
    const artwork = await getArtworkById(id)
    // Raw API title becomes the browser tab and Open Graph title when present.
    const name = artwork?.title?.trim()
    // Raw API description becomes the meta description when present.
    const description = artwork?.description?.trim()

    // getArtworkById does not run images through mapArtworkToUi, so the first item
    // may be a plain string URL or an object like { imageUrl: '...' }.
    const rawImage: unknown = artwork?.images?.[0]
    // Prefer a string URL. Otherwise read imageUrl from the API image object.
    const image =
        typeof rawImage === 'string'
            ? rawImage
            : (rawImage as { imageUrl?: string } | undefined)?.imageUrl

    if (name) {
      // Named artwork wins. Open Graph uses the cover photo or the brand logo.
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
    // API unreachable or missing row uses the route fallback title below.
  }
  // Soft-fail path keeps the page indexable with the caller-supplied fallback title.
  return { title: fallbackTitle }
}
