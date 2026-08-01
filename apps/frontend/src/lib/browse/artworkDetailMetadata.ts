import { getArtworkById } from '@/lib/api'
import { publicPageMetadata } from '@/lib/seo/siteMetadata'
import type { Metadata } from 'next'

// Next.js metadata helper for shop and portfolio detail routes.
// Builds title, description, Open Graph, Twitter, and canonical from artwork-service data.
// RSC hop: route param then getArtworkById (INTERNAL_API_URL / BFF) then gateway then artwork-service.
export async function generateArtworkDetailMetadata(
  id: string,
  fallbackTitle: string,
  pathPrefix: '/shop' | '/portfolio',
): Promise<Metadata> {
  const path = `${pathPrefix}/${id}`
  try {
    // id comes from the detail route param. getArtworkById goes to the API helper then gateway then artwork-service.
    const artwork = await getArtworkById(id)
    // Raw API title becomes the browser tab and share title when present.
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
      // Named artwork wins. Share cards use the cover photo or the brand logo.
      return publicPageMetadata({
        title: name,
        description:
          description ||
          `${name} by Sandra Armstrong. Handmade wood mosaic from her Calgary studio.`,
        path,
        image: image ? { url: image, alt: name } : undefined,
      })
    }
  } catch {
    // API unreachable or missing row uses the route fallback title below.
  }
  // Soft-fail path keeps the page indexable with the caller-supplied fallback title.
  return publicPageMetadata({
    title: fallbackTitle,
    description: `${fallbackTitle} by Sandra Armstrong.`,
    path,
  })
}
