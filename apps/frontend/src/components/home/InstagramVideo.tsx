'use client'

interface InstagramVideoProps {
  src: string
  poster: string
  alt: string
}

export default function InstagramVideo({ src, poster, alt }: InstagramVideoProps) {
  return (
    <video
      className="instafeed-card__video"
      src={src}
      poster={poster}
      aria-label={alt}
      autoPlay
      loop
      muted
      playsInline
      preload="metadata"
    />
  )
}
