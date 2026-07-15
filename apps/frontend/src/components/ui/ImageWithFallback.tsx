'use client'

import { MISSING_ARTWORK_ALT, MISSING_ARTWORK_SRC } from '@/lib/media/placeholders'
import Image, { type ImageProps } from 'next/image'
import { useEffect, useState } from 'react'

type ImageWithFallbackProps = Omit<ImageProps, 'src'> & {
  src?: ImageProps['src'] | null
  fallbackSrc?: string
}

function isUsableSrc(src: ImageProps['src'] | null | undefined): src is ImageProps['src'] {
  if (src == null) return false
  if (typeof src === 'string') return src.trim().length > 0
  return true
}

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
 * next/image wrapper that swaps to the site placeholder when the source is
 * missing or fails to load (broken URL, storage down, etc.).
 */
export default function ImageWithFallback({
  src,
  fallbackSrc = MISSING_ARTWORK_SRC,
  alt,
  onError,
  onLoadingComplete,
  unoptimized,
  className = '',
  ...props
}: ImageWithFallbackProps) {
  const hasSrc = isUsableSrc(src)
  const [currentSrc, setCurrentSrc] = useState<ImageProps['src']>(hasSrc ? src : fallbackSrc)
  const [usedFallback, setUsedFallback] = useState(!hasSrc)

  useEffect(() => {
    if (!isUsableSrc(src)) {
      setCurrentSrc(fallbackSrc)
      setUsedFallback(true)
      return
    }

    setCurrentSrc(src)
    setUsedFallback(false)

    const remote = srcAsString(src)
    if (!remote || remote.startsWith('/')) return

    // Probe remote hosts so a down blob/CDN swaps without waiting on a broken paint.
    let cancelled = false
    const probe = new window.Image()
    probe.onerror = () => {
      if (cancelled) return
      setCurrentSrc(fallbackSrc)
      setUsedFallback(true)
    }
    probe.src = remote

    return () => {
      cancelled = true
      probe.onload = null
      probe.onerror = null
    }
  }, [src, fallbackSrc])

  function usePlaceholder() {
    if (usedFallback) return
    setUsedFallback(true)
    setCurrentSrc(fallbackSrc)
  }

  return (
    <Image
      {...props}
      key={srcAsString(currentSrc) ?? 'fallback'}
      src={currentSrc}
      alt={usedFallback ? MISSING_ARTWORK_ALT : alt}
      className={`image-with-fallback${usedFallback ? ' image-with-fallback--missing' : ''}${
        className ? ` ${className}` : ''
      }`}
      unoptimized={unoptimized ?? (usedFallback || shouldSkipOptimizer(currentSrc))}
      onError={(event) => {
        onError?.(event)
        usePlaceholder()
      }}
      onLoadingComplete={(img) => {
        onLoadingComplete?.(img)
        // Guard rare cases where the element surfaces a zero-size failed decode.
        if (img.naturalWidth === 0) usePlaceholder()
      }}
    />
  )
}
