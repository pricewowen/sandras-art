'use client'

import ImageWithFallback from '@/components/ui/ImageWithFallback'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { InstagramImageSlide } from '@/lib/data/instagramPosts'

const CYCLE_MS = 4000
const SWIPE_MS = 450

// Auto cycling carousel for Instagram Graph carousel album posts
interface InstagramCarouselProps {
  slides: InstagramImageSlide[]
}

export default function InstagramCarousel({ slides }: InstagramCarouselProps) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Pause auto advance while the parent card is hovered or focused
    const card = rootRef.current?.closest('.instafeed-card')
    if (!card) return

    const pause = () => setPaused(true)
    const resumeHover = () => setPaused(false)
    const resumeFocus = (event: Event) => {
      const related = 'relatedTarget' in event ? event.relatedTarget : null
      if (related instanceof Node && card.contains(related)) return
      setPaused(false)
    }

    card.addEventListener('mouseenter', pause)
    card.addEventListener('mouseleave', resumeHover)
    card.addEventListener('focusin', pause)
    card.addEventListener('focusout', resumeFocus)

    return () => {
      card.removeEventListener('mouseenter', pause)
      card.removeEventListener('mouseleave', resumeHover)
      card.removeEventListener('focusin', pause)
      card.removeEventListener('focusout', resumeFocus)
    }
  }, [])

  useEffect(() => {
    if (slides.length <= 1 || paused) return

    // Advance the track while the parent card is not hovered or focused.
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % slides.length)
    }, CYCLE_MS)

    return () => window.clearInterval(timer)
  }, [slides.length, paused])

  return (
    <>
      <div
        ref={rootRef}
        className="instafeed-carousel"
        aria-live="polite"
        style={{ '--instafeed-carousel-swipe-ms': `${SWIPE_MS}ms` } as CSSProperties}
      >
        <div
          className="instafeed-carousel__track"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {slides.map((slide) => (
            <div key={slide.src} className="instafeed-carousel__slide">
              <ImageWithFallback
                src={slide.src}
                alt={slide.alt}
                fill
                className="instafeed-carousel__image object-cover"
                sizes="(max-width: 768px) 50vw, 20vw"
              />
            </div>
          ))}
        </div>
      </div>
      <span className="instafeed-card__slides" aria-hidden="true">
        {index + 1}/{slides.length}
      </span>
    </>
  )
}
