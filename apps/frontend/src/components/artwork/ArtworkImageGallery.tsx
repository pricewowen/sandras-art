'use client'

import Image from 'next/image'
import { useState } from 'react'

interface ArtworkImageGalleryProps {
  images: string[]
  alt: string
  variant?: 'default' | 'shop' | 'portfolio'
}

export default function ArtworkImageGallery({
  images,
  alt,
  variant = 'default',
}: ArtworkImageGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const activeImage = images[activeIndex] ?? images[0]
  const isShop = variant === 'shop'
  const isPortfolio = variant === 'portfolio'

  if (!activeImage) return null

  const galleryClass = [
    'artwork-gallery',
    isShop ? 'artwork-gallery--shop' : '',
    isPortfolio ? 'artwork-gallery--portfolio' : '',
  ]
    .filter(Boolean)
    .join(' ')

  const heroClass = [
    'artwork-gallery__hero relative overflow-hidden',
    isShop ? 'card-border aspect-square rounded-md' : '',
    isPortfolio ? 'portfolio-detail-hero aspect-[3/2]' : '',
    !isShop && !isPortfolio ? 'aspect-[4/5] rounded-md' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={galleryClass}>
      <div className={heroClass}>
        <Image
          src={activeImage}
          alt={alt}
          fill
          className="object-cover"
          priority
          sizes={
            isPortfolio
              ? '100vw'
              : isShop
                ? '(max-width: 1024px) 100vw, 58vw'
                : '(max-width: 1024px) 100vw, 50vw'
          }
        />
      </div>

      {images.length > 1 ? (
        <ul
          className={`artwork-gallery__thumbs mt-4 flex gap-3 overflow-x-auto pb-1${
            isPortfolio ? ' artwork-gallery__thumbs--portfolio' : ''
          }`}
          aria-label="Artwork images"
        >
          {images.map((src, index) => (
            <li key={`${src}-${index}`}>
              <button
                type="button"
                className={`artwork-gallery__thumb field-control relative shrink-0 overflow-hidden border-2 transition-colors ${
                  isPortfolio ? 'h-16 w-16 rounded-none' : 'h-20 w-20 rounded-md'
                } ${
                  index === activeIndex
                    ? `artwork-gallery__thumb--active ${
                        isPortfolio ? 'border-white' : 'border-text'
                      }`
                    : 'border-transparent opacity-70 hover:opacity-100'
                }`}
                aria-label={`Show image ${index + 1} of ${images.length}`}
                aria-pressed={index === activeIndex}
                onClick={() => setActiveIndex(index)}
              >
                <Image src={src} alt="" fill className="object-cover" sizes="80px" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
