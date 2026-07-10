import { getArtworkById } from '@/lib/api'
import { mapArtworkToUi } from '@/lib/mappers/artwork'
import { redirect } from 'next/navigation'

interface BrowseDetailRedirectProps {
  params: Promise<{ id: string }>
}

export default async function BrowseDetailRedirect({ params }: BrowseDetailRedirectProps) {
  const { id } = await params

  try {
    const apiArtwork = await getArtworkById(id)
    if (!apiArtwork) redirect('/shop')
    const artwork = mapArtworkToUi(apiArtwork)
    redirect(artwork.listingType === 'shop' ? `/shop/${id}` : `/portfolio/${id}`)
  } catch {
    redirect('/shop')
  }
}
