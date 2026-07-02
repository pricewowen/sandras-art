'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useCallback, useState } from 'react'
import type { Artwork } from '@/types/artwork'

interface WorksCarouselProps {
  artworks: Artwork[]
  scaled?: boolean
}

export default function WorksCarousel({ artworks, scaled = false }: WorksCarouselProps) {
  const [index, setIndex] = useState(0)
  const total = artworks.length

  const goTo = useCallback(
    (next: number) => {
      setIndex((next + total) % total)
    },
    [total]
  )

  const current = artworks[index]

  return (
    <div className="relative">
      <div
        className="relative"
        role="region"
        aria-roledescription="carousel"
        aria-label="Featured artwork"
      >
        <Link
          href={`/portfolio/${current.id}`}
          className="block overflow-hidden rounded-md card-border"
        >
          <div
            className={`media-hover relative w-full ${
              scaled
                ? 'home-carousel-scaled'
                : 'aspect-[16/10] sm:aspect-[21/9]'
            }`}
          >
            {artworks.map((artwork, i) => (
              <Image
                key={artwork.id}
                src={artwork.image}
                alt={`${artwork.title}, ${artwork.medium}`}
                fill
                className={`object-cover transition-opacity duration-700 ease-in-out ${
                  i === index ? 'opacity-100' : 'opacity-0'
                }`}
                sizes={
                  scaled
                    ? '(max-width: 1024px) 100vw, 50vw'
                    : '(max-width: 640px) 100vw, (max-width: 1024px) 90vw, 1200px'
                }
                priority={i === 0}
              />
            ))}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-6 text-white">
              <p className="font-display text-2xl font-semibold" aria-live="polite">
                {current.title}
              </p>
              <p className="mt-1 text-sm">{current.dimensions}</p>
            </div>
          </div>
        </Link>

        <div className="mt-4 flex items-center justify-between gap-4">
          <div className="flex gap-2">
            <button
              type="button"
              className="filter-pill min-h-[44px] min-w-[44px] px-4 text-sm"
              aria-label="Previous artwork"
              onClick={() => goTo(index - 1)}
            >
              ←
            </button>
            <button
              type="button"
              className="filter-pill min-h-[44px] min-w-[44px] px-4 text-sm"
              aria-label="Next artwork"
              onClick={() => goTo(index + 1)}
            >
              →
            </button>
          </div>
          <div className="flex gap-1" aria-label="Choose artwork slide">
            {artworks.map((artwork, i) => (
              <button
                key={artwork.id}
                type="button"
                className="carousel-dot"
                aria-label={`Show ${artwork.title}`}
                aria-current={i === index ? 'true' : undefined}
                onClick={() => goTo(i)}
              >
                <span className="carousel-dot-indicator" aria-hidden />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
