'use client'

import { MISSING_ARTWORK_SRC } from '@/lib/media/placeholders'
import { useEffect, useState } from 'react'

// Autoplaying Instagram video card with poster soft fail
interface InstagramVideoProps {
  src: string
  poster: string
  alt: string
}

export default function InstagramVideo({ src, poster, alt }: InstagramVideoProps) {
  const [posterSrc, setPosterSrc] = useState(poster || MISSING_ARTWORK_SRC)

  // Probe the poster URL and fall back to the shared missing artwork asset
  useEffect(() => {
    if (!poster) {
      setPosterSrc(MISSING_ARTWORK_SRC)
      return
    }

    const probe = new window.Image()
    probe.onload = () => setPosterSrc(poster)
    probe.onerror = () => setPosterSrc(MISSING_ARTWORK_SRC)
    probe.src = poster
  }, [poster])

  return (
    <video
      className="instafeed-card__video"
      src={src}
      poster={posterSrc}
      aria-label={alt}
      autoPlay
      loop
      muted
      playsInline
      preload="metadata"
    />
  )
}
