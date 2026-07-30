'use client'

// Contact studio map. Google's embed iframe is heavy, so we show a skeleton until onLoad
// and only set src when the block is near the viewport (avoids a blank wait with no feedback).
import { useEffect, useRef, useState } from 'react'

type StudioMapEmbedProps = {
  title: string
  src: string
}

export default function StudioMapEmbed({ title, src }: StudioMapEmbedProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  // Empty until near viewport so the heavy Google document does not start off-screen.
  const [iframeSrc, setIframeSrc] = useState<string | null>(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    // Start the embed a screen early so the skeleton has time to cover the wait.
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        setIframeSrc(src)
        observer.disconnect()
      },
      { rootMargin: '200px 0px', threshold: 0.01 },
    )

    observer.observe(root)
    return () => observer.disconnect()
  }, [src])

  return (
    <div
      ref={rootRef}
      className={`contact-visit__map${loaded ? ' contact-visit__map--ready' : ''}`}
    >
      {/* Skeleton stays until the iframe onLoad fires so the visit band is not blank. */}
      {!loaded ? (
        <div
          className="contact-visit__map-skeleton skeleton"
          aria-hidden
        />
      ) : null}
      {/* iframeSrc is null until IntersectionObserver says the block is near the viewport. */}
      {iframeSrc ? (
        <iframe
          title={title}
          src={iframeSrc}
          onLoad={() => setLoaded(true)}
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      ) : null}
      <span className="sr-only" aria-live="polite">
        {loaded ? 'Studio map loaded.' : 'Studio map loading.'}
      </span>
    </div>
  )
}
