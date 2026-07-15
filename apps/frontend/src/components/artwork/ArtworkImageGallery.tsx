'use client'

import ImageWithFallback from '@/components/ui/ImageWithFallback'
import { MISSING_ARTWORK_SRC } from '@/lib/media/placeholders'
import { artworkFieldMaxLength } from '@/lib/validation/artwork'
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
  /** 1-based index + total of real images (0 / 0 when only the placeholder). */
  onActiveChange?: (index: number, total: number) => void
}

const ZOOM_SCALE = 2.75
const SLOT_COUNT = artworkFieldMaxLength.images
const STAGE_MAX_HEIGHT = 720
const STAGE_MAX_HEIGHT_VH = 0.68

type NaturalSize = { width: number; height: number }
type FitSize = { width: number; height: number }

function fitWithinBox(
  natural: NaturalSize,
  maxWidth: number,
  maxHeight: number,
): FitSize | null {
  if (natural.width <= 0 || natural.height <= 0) return null
  if (maxWidth <= 0 || maxHeight <= 0) return null
  const scale = Math.min(maxWidth / natural.width, maxHeight / natural.height)
  return {
    width: Math.max(1, Math.round(natural.width * scale)),
    height: Math.max(1, Math.round(natural.height * scale)),
  }
}

function stageMaxHeight() {
  if (typeof window === 'undefined') return STAGE_MAX_HEIGHT
  return Math.min(window.innerHeight * STAGE_MAX_HEIGHT_VH, STAGE_MAX_HEIGHT)
}

export default function ArtworkImageGallery({
  images,
  alt,
  onActiveChange,
}: ArtworkImageGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [zoomActive, setZoomActive] = useState(false)
  const [origin, setOrigin] = useState({ x: 50, y: 50 })
  const [canDesktopZoom, setCanDesktopZoom] = useState(false)
  const [naturalSize, setNaturalSize] = useState<NaturalSize | null>(null)
  const [fitSize, setFitSize] = useState<FitSize | null>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)

  const hasRealImages = images.length > 0
  const galleryImages = hasRealImages ? images : [MISSING_ARTWORK_SRC]
  const safeIndex = Math.min(activeIndex, galleryImages.length - 1)
  const activeImage = galleryImages[safeIndex] ?? galleryImages[0]
  const hasMultiple = hasRealImages && galleryImages.length > 1
  const imagesKey = images.join('\0')

  const thumbSlots = Array.from({ length: SLOT_COUNT }, (_, index) =>
    hasRealImages ? galleryImages[index] ?? null : null,
  )

  useEffect(() => {
    const media = window.matchMedia('(hover: hover) and (pointer: fine)')
    const sync = () => setCanDesktopZoom(media.matches)
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    setActiveIndex((current) => {
      if (!hasRealImages) return 0
      return Math.min(current, galleryImages.length - 1)
    })
    setZoomActive(false)
    setNaturalSize(null)
    setFitSize(null)
  }, [imagesKey, hasRealImages, galleryImages.length])

  // Keep prior stage size while swapping images so the page doesn't collapse/flicker.
  useEffect(() => {
    setZoomActive(false)
  }, [safeIndex, activeImage])

  useEffect(() => {
    onActiveChange?.(
      hasRealImages ? safeIndex + 1 : 0,
      hasRealImages ? galleryImages.length : 0,
    )
  }, [safeIndex, galleryImages.length, hasRealImages, onActiveChange])

  useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap || !naturalSize) return

    const measure = () => {
      const next = fitWithinBox(naturalSize, wrap.clientWidth, stageMaxHeight())
      setFitSize(next)
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(wrap)
    window.addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [naturalSize])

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
    if (!canDesktopZoom || !hasRealImages) return
    if ((event.target as HTMLElement).closest('button')) return

    if (zoomActive) {
      setZoomActive(false)
      return
    }

    updateOrigin(event.clientX, event.clientY)
    setZoomActive(true)
  }

  function onMovePointer(event: PointerEvent<HTMLDivElement>) {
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

  function step(delta: number) {
    setActiveIndex((i) => (i + delta + galleryImages.length) % galleryImages.length)
  }

  if (!activeImage) {
    return null
  }

  const zoomEnabled = canDesktopZoom && hasRealImages
  const stageStyle = fitSize
    ? { width: fitSize.width, height: fitSize.height }
    : undefined

  return (
    <div className="browse-gallery browse-gallery--rail">
      <ul className="browse-gallery__thumbs" aria-label="Item images">
        {thumbSlots.map((src, index) => (
          <li key={src ? `thumb-${index}` : `thumb-empty-${index}`}>
            {src ? (
              <button
                type="button"
                className={`browse-gallery__thumb field-control${
                  index === safeIndex ? ' browse-gallery__thumb--active' : ''
                }`}
                aria-label={`Image ${index + 1}${hasMultiple ? ` of ${galleryImages.length}` : ''}`}
                aria-pressed={index === safeIndex}
                onClick={() => setActiveIndex(index)}
                onKeyDown={(event) => handleThumbKeyDown(event, index)}
              >
                <ImageWithFallback
                  src={src}
                  alt=""
                  fill
                  className="object-cover"
                  sizes="96px"
                />
              </button>
            ) : (
              <div className="browse-gallery__thumb browse-gallery__thumb--empty" aria-hidden />
            )}
          </li>
        ))}
      </ul>

      <div ref={wrapRef} className="browse-gallery__stage-wrap">
        <div
          ref={stageRef}
          className={`browse-gallery__stage${fitSize ? ' is-sized' : ''}${
            zoomEnabled ? ' browse-gallery__stage--zoom' : ''
          }${zoomActive ? ' is-zooming' : ''}`}
          style={stageStyle}
          role={zoomEnabled ? 'button' : undefined}
          tabIndex={zoomEnabled ? 0 : undefined}
          aria-label={
            zoomEnabled
              ? zoomActive
                ? 'Zoomed image. Click to exit zoom.'
                : 'Click to zoom image'
              : undefined
          }
          aria-pressed={zoomEnabled ? zoomActive : undefined}
          onClick={onStageClick}
          onPointerMove={onMovePointer}
          onPointerLeave={onLeave}
          onKeyDown={(event) => {
            if (!zoomEnabled) return
            if (event.key !== 'Enter' && event.key !== ' ') return
            event.preventDefault()
            setZoomActive((active) => !active)
          }}
        >
          <div className="browse-gallery__frame">
            <div className="browse-gallery__image">
              <ImageWithFallback
                src={activeImage}
                alt={alt}
                fill
                className="browse-gallery__img"
                style={
                  zoomActive
                    ? {
                        transform: `scale(${ZOOM_SCALE})`,
                        transformOrigin: `${origin.x}% ${origin.y}%`,
                      }
                    : undefined
                }
                priority
                sizes="(max-width: 960px) 100vw, 60vw"
                draggable={false}
                onLoadingComplete={(img) => {
                  if (img.naturalWidth > 0 && img.naturalHeight > 0) {
                    setNaturalSize({
                      width: img.naturalWidth,
                      height: img.naturalHeight,
                    })
                  }
                }}
              />
            </div>
          </div>

          {hasMultiple ? (
            <>
              <button
                type="button"
                className="browse-gallery__nav browse-gallery__nav--prev artwork-strip__btn btn-pill btn-pill--secondary"
                aria-label="Previous image"
                onClick={() => step(-1)}
              >
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
                  <path
                    fill="currentColor"
                    d="M14.7 5.3a1 1 0 0 1 0 1.4L9.4 12l5.3 5.3a1 1 0 1 1-1.4 1.4l-6-6a1 1 0 0 1 0-1.4l6-6a1 1 0 0 1 1.4 0Z"
                  />
                </svg>
              </button>
              <button
                type="button"
                className="browse-gallery__nav browse-gallery__nav--next artwork-strip__btn btn-pill btn-pill--secondary"
                aria-label="Next image"
                onClick={() => step(1)}
              >
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
                  <path
                    fill="currentColor"
                    d="M9.3 5.3a1 1 0 0 1 1.4 0l6 6a1 1 0 0 1 0 1.4l-6 6a1 1 0 1 1-1.4-1.4l5.3-5.3-5.3-5.3a1 1 0 0 1 0-1.4Z"
                  />
                </svg>
              </button>
            </>
          ) : null}
        </div>
      </div>
    </div>
  )
}
