'use client'

// Clickable reference image grid with shop-style hover and shared ImageLightbox.
// Used on admin and account commission or order detail views for uploaded reference URLs.
// Not part of catalog browse URL filters or the shop purchase checkout hop.
import ImageLightbox from '@/components/artwork/ImageLightbox'
import ImageWithFallback from '@/components/ui/ImageWithFallback'
import { useMemo, useState } from 'react'

// One commission or order reference slot. null means an empty placeholder tile.
type ReferenceImageSlot = {
  filename: string
  // Blob URL when the upload succeeded. Missing url keeps an empty tile.
  url?: string
} | null

type ReferenceImagesBlockProps = {
  // Fixed-length slot array from the parent so empty tiles keep grid alignment.
  slots: ReferenceImageSlot[]
  /** Lightbox title, e.g. request number or "References". */
  previewTitle: string
  /** Hide the whole block when there is nothing to show (customer pages). */
  hideWhenEmpty?: boolean
}

export default function ReferenceImagesBlock({
  slots,
  previewTitle,
  hideWhenEmpty = false,
}: ReferenceImagesBlockProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false)
  // Index into previewImages, not the raw slots array that may include empties.
  const [lightboxIndex, setLightboxIndex] = useState(0)

  // Only slots with a real URL can open in the lightbox.
  const previewImages = useMemo(
    () => slots.filter((slot): slot is { filename: string; url: string } => Boolean(slot?.url)),
    [slots],
  )

  const hasAnySlot = slots.some(Boolean)
  // Customer pages omit the block entirely when no references were uploaded.
  if (hideWhenEmpty && !hasAnySlot) return null

  // Map the clicked tile URL to the filtered previewImages index, then open fullscreen.
  function openAtUrl(url: string) {
    const index = previewImages.findIndex((image) => image.url === url)
    if (index < 0) return
    setLightboxIndex(index)
    setLightboxOpen(true)
  }

  return (
    <div className="admin-resource__refs-block">
      <p className="admin-resource__meta-label">References</p>
      <ul className="admin-resource__refs" aria-label="References">
        {slots.map((slot, index) => {
          const hasUrl = Boolean(slot?.url)
          return (
            <li
              key={slot ? `${slot.filename}-${index}` : `empty-${index}`}
              className={
                slot
                  ? 'admin-resource__ref'
                  : 'admin-resource__ref admin-resource__ref--empty'
              }
            >
              {hasUrl && slot?.url ? (
                <button
                  type="button"
                  className="admin-resource__ref-thumb admin-resource__ref-thumb--openable field-control"
                  aria-label={`Open reference ${slot.filename}`}
                  onClick={() => openAtUrl(slot.url!)}
                >
                  <ImageWithFallback
                    src={slot.url}
                    alt=""
                    fill
                    className="object-cover"
                    sizes="160px"
                  />
                </button>
              ) : (
                // Empty slot keeps grid alignment when fewer than max references exist.
                <span className="admin-resource__ref-thumb" aria-hidden />
              )}
            </li>
          )
        })}
      </ul>

      {/* Shared fullscreen viewer. Images are URL strings only. No artwork-service hop. */}
      <ImageLightbox
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        images={previewImages.map((image) => image.url)}
        activeIndex={lightboxIndex}
        onActiveIndexChange={setLightboxIndex}
        title={previewTitle}
        alt="Reference image"
      />
    </div>
  )
}
