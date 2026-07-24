import { getArtworkById } from '@/lib/api'
import type { Metadata } from 'next'

// Next.js metadata helper for shop and portfolio detail routes.
export async function generateArtworkDetailMetadata(
  id: string,
  fallbackTitle: string,
): Promise<Metadata> {
  try {
    // Route id goes to the API helper then gateway then artwork-service.
    const artwork = await getArtworkById(id)
    const name = artwork?.title?.trim()
    // Successful title becomes the browser tab title for the detail page.
    if (name) return { title: name }
  } catch {
    // API unreachable or missing row uses the route fallback title.
  }
  return { title: fallbackTitle }
}
