import { getArtworkById } from '@/lib/api'
import type { Metadata } from 'next'

// Next.js metadata helper for shop and portfolio detail routes.
export async function generateArtworkDetailMetadata(
  id: string,
  fallbackTitle: string,
): Promise<Metadata> {
  try {
    // Route id to artwork title for the browser tab.
    const artwork = await getArtworkById(id)
    const name = artwork?.title?.trim()
    if (name) return { title: name }
  } catch {
    // API unreachable or missing row uses the route fallback title.
  }
  return { title: fallbackTitle }
}
