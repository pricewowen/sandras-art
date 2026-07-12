'use client'

import Image from 'next/image'
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from 'react'

interface ArtworkImageGalleryProps {
  images: string[]
  alt: string
}

const ZOOM_SCALE = 2.75
const THUMB_SLOTS = 3

export default function ArtworkImageGallery({ images, alt }: ArtworkImageGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [zoomActive, setZoomActive] = useState(false)
  const [origin, setOrigin] = useState({ x: 50, y: 50 })
  const [canDesktopZoom, setCanDesktopZoom] = useState(false)
  const stageRef = useRef<HTMLDivElement>(null)

  const galleryImages = images.length > 0 ? images : []
  const activeImage = galleryImages[activeIndex] ?? galleryImages[0]
  const hasMultiple = galleryImages.length > 1
  const thumbSlots = Array.from({ length: THUMB_SLOTS }, (_, index) => galleryImages[index] ?? null)

  useEffect(() => {
    const media = window.matchMedia('(hover: hover) and (pointer: fine)')
    const sync = () => setCanDesktopZoom(media.matches)
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    setZoomActive(false)
  }, [activeIndex])

  const updateOrigin = useCallback((clientX: number, clientY: number) => {
    const stage = stageRef.current
    if (!stage) return
    const rect = stage.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) return
    setOrigin({
      x: Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100)),
      y: Math.min(100, Math.max(0, ((clientY - rect.top) / rect.height) * 100)),
    })
  }, [])

  function onStageClick(event: MouseEvent<HTMLDivElement>) {
    if (!canDesktopZoom) return
    if ((event.target as HTMLElement).closest('button')) return

    if (zoomActive) {
      setZoomActive(false)
      return
    }

    updateOrigin(event.clientX, event.clientY)
    setZoomActive(true)
  }

  function onMove(event: PointerEvent<HTMLDivElement>) {
    if (!canDesktopZoom || event.pointerType !== 'mouse' || !zoomActive) return
    updateOrigin(event.clientX, event.clientY)
  }

  function onLeave() {
    setZoomActive(false)
  }

  function handleThumbKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    setActiveIndex(index)
  }

  if (!activeImage) return null

  return (
    <div className="ux-photos ux-photos--multi">
      <ul className="ux-photos__thumbs" aria-label="Item images">
        {thumbSlots.map((src, index) => (
          <li key={`thumb-slot-${index}`}>
            {src ? (
              <button
                type="button"
                className={`ux-photos__thumb field-control${
                  index === activeIndex ? ' ux-photos__thumb--active' : ''
                }`}
                aria-label={`Image ${index + 1}${galleryImages.length > 1 ? ` of ${galleryImages.length}` : ''}`}
                aria-pressed={index === activeIndex}
                onClick={() => setActiveIndex(index)}
                onKeyDown={(event) => handleThumbKeyDown(event, index)}
              >
                <Image
                  src={src}
                  alt=""
                  fill
                  className="object-cover"
                  sizes="64px"
                  unoptimized={src.startsWith('/')}
                />
              </button>
            ) : (
              <div className="ux-photos__thumb ux-photos__thumb--empty" aria-hidden />
            )}
          </li>
        ))}
      </ul>

      <div
        ref={stageRef}
        className={`ux-image-carousel-container${canDesktopZoom ? ' ux-image-carousel-container--zoom' : ''}${
          zoomActive ? ' is-zooming' : ''
        }`}
        role={canDesktopZoom ? 'button' : undefined}
        tabIndex={canDesktopZoom ? 0 : undefined}
        aria-label={
          canDesktopZoom
            ? zoomActive
              ? 'Zoomed image. Click to exit zoom.'
              : 'Click to zoom image'
            : undefined
        }
        aria-pressed={canDesktopZoom ? zoomActive : undefined}
        onClick={onStageClick}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        onKeyDown={(event) => {
          if (!canDesktopZoom) return
          if (event.key !== 'Enter' && event.key !== ' ') return
          event.preventDefault()
          setZoomActive((active) => !active)
        }}
      >
        <div className="ux-image-carousel">
          <div className={`ux-image-carousel-item${zoomActive ? ' zoom' : ''}`}>
            <Image
              src={activeImage}
              alt={alt}
              fill
              className="ux-image-carousel-item__img"
              style={
                zoomActive
                  ? {
                      transform: `scale(${ZOOM_SCALE})`,
                      transformOrigin: `${origin.x}% ${origin.y}%`,
                    }
                  : undefined
              }
              priority
              unoptimized={activeImage.startsWith('/')}
              sizes="(max-width: 960px) 100vw, 55vw"
              draggable={false}
            />
          </div>
        </div>

        {hasMultiple ? (
          <>
            <button
              type="button"
              className="ux-image-carousel__btn ux-image-carousel__btn--prev field-control"
              aria-label="Previous image"
              onClick={() =>
                setActiveIndex((i) => (i - 1 + galleryImages.length) % galleryImages.length)
              }
            >
              ‹
            </button>
            <button
              type="button"
              className="ux-image-carousel__btn ux-image-carousel__btn--next field-control"
              aria-label="Next image"
              onClick={() => setActiveIndex((i) => (i + 1) % galleryImages.length)}
            >
              ›
            </button>
          </>
        ) : null}
      </div>
    </div>
  )
}
