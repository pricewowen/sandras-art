'use client'

// next/image wrapper that falls back to the site placeholder on missing or broken src.
// Used across shop, portfolio, admin gallery, and home strips. Soft-fails to MISSING_MEDIA_SRC.
// Does not call the download-image proxy. That route is only for intentional Save As actions.
import { MISSING_MEDIA_ALT, MISSING_MEDIA_SRC } from '@/lib/media/placeholders'
import Image, { type ImageProps } from 'next/image'
import { useEffect, useState, type SyntheticEvent } from 'react'

type ImageWithFallbackProps = Omit<ImageProps, 'src'> & {
  src?: ImageProps['src'] | null
  fallbackSrc?: string
}

// Empty strings and null become unusable so the placeholder shows immediately.
function isUsableSrc(src: ImageProps['src'] | null | undefined): src is ImageProps['src'] {
  if (src == null) return false
  if (typeof src === 'string') return src.trim().length > 0
  return true
}

// Static import objects pass through as usable without string trimming.
function srcAsString(src: ImageProps['src']): string | null {
  return typeof src === 'string' ? src : null
}

/** Skip Next image optimization so native onError fires when hosts are down. */
function shouldSkipOptimizer(src: ImageProps['src']): boolean {
  const value = srcAsString(src)
  if (!value) return false
  return (
    value.startsWith('/') ||
    value.startsWith('http://') ||
    value.startsWith('https://') ||
    value.startsWith('blob:')
  )
}

/**
 * next/image wrapper that swaps to the missing-media placeholder when the source is
 * missing or fails to load (broken URL, storage down, etc.).
 */
export default function ImageWithFallback({
  src,
  // Defaults to the shared studio missing-media asset.
  fallbackSrc = MISSING_MEDIA_SRC,
  alt,
  onError,
  onLoad,
  unoptimized,
  className = '',
  ...props
}: ImageWithFallbackProps) {
  const hasSrc = isUsableSrc(src)
  // Start on the real src when present, otherwise start on the placeholder.
  const [currentSrc, setCurrentSrc] = useState<ImageProps['src']>(hasSrc ? src : fallbackSrc)
  const [usedFallback, setUsedFallback] = useState(!hasSrc)

  // Prop src changes reset to the real URL until the next load error.
  useEffect(() => {
    if (!isUsableSrc(src)) {
      setCurrentSrc(fallbackSrc)
      setUsedFallback(true)
      return
    }
    setCurrentSrc(src)
    setUsedFallback(false)
  }, [src, fallbackSrc])

  function swapToPlaceholder() {
    // Avoid looping if the placeholder itself fails to load.
    if (usedFallback) return
    setUsedFallback(true)
    setCurrentSrc(fallbackSrc)
  }

  return (
    <Image
      {...props}
      // key forces a remount when the resolved src changes after a fallback swap.
      key={srcAsString(currentSrc) ?? 'fallback'}
      src={currentSrc}
      // Placeholder uses a fixed missing-media alt instead of the piece caption.
      alt={usedFallback ? MISSING_MEDIA_ALT : alt}
      className={`image-with-fallback${usedFallback ? ' image-with-fallback--missing' : ''}${
        className ? ` ${className}` : ''
      }`}
      // Optimizer off for remote and blob hosts so onError can fire reliably.
      unoptimized={unoptimized ?? (usedFallback || shouldSkipOptimizer(currentSrc))}
      onError={(event) => {
        onError?.(event)
        swapToPlaceholder()
      }}
      onLoad={(event: SyntheticEvent<HTMLImageElement>) => {
        onLoad?.(event)
        // Zero natural width means the decoder failed even without onError.
        if (event.currentTarget.naturalWidth === 0) swapToPlaceholder()
      }}
    />
  )
}
