import { getArtworkById } from '@/lib/api'
import type { Metadata } from 'next'

export async function generateArtworkDetailMetadata(
  id: string,
  fallbackTitle: string,
): Promise<Metadata> {
  try {
    const artwork = await getArtworkById(id)
    const name = artwork?.title?.trim()
    if (name) return { title: name }
  } catch {
    // fall through
  }
  return { title: fallbackTitle }
}
