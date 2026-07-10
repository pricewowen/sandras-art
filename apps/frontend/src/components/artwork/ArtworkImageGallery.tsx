'use client'

import Image from 'next/image'
import { useState } from 'react'

interface ArtworkImageGalleryProps {
  images: string[]
  alt: string
}

export default function ArtworkImageGallery({ images, alt }: ArtworkImageGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const activeImage = images[activeIndex] ?? images[0]

  if (!activeImage) return null

  return (
    <div className="artwork-gallery artwork-gallery--shop">
      <div className="artwork-gallery__hero relative aspect-square overflow-hidden card-border rounded-md">
        <Image
          src={activeImage}
          alt={alt}
          fill
          className="object-cover"
          priority
          unoptimized={activeImage.startsWith('/')}
          sizes="(max-width: 1024px) 100vw, 58vw"
        />
      </div>

      {images.length > 1 ? (
        <ul
          className="artwork-gallery__thumbs mt-4 flex gap-3 overflow-x-auto pb-1"
          aria-label="Artwork images"
        >
          {images.map((src, index) => (
            <li key={`${src}-${index}`}>
              <button
                type="button"
                className={`artwork-gallery__thumb field-control relative h-20 w-20 shrink-0 overflow-hidden rounded-md border-2 transition-colors ${
                  index === activeIndex
                    ? 'artwork-gallery__thumb--active border-text'
                    : 'border-transparent opacity-70 hover:opacity-100'
                }`}
                aria-label={`Show image ${index + 1} of ${images.length}`}
                aria-pressed={index === activeIndex}
                onClick={() => setActiveIndex(index)}
              >
                <Image
                  src={src}
                  alt=""
                  fill
                  className="object-cover"
                  sizes="80px"
                  unoptimized={src.startsWith('/')}
                />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
