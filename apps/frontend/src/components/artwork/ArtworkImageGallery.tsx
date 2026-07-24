'use client'

// Detail page image gallery with inline stage and shared fullscreen ImageLightbox.
// images come from mapped Artwork.images (sorted URLs from the API DTO).
import ImageLightbox from '@/components/artwork/ImageLightbox'
import ImageWithFallback from '@/components/ui/ImageWithFallback'
import { MISSING_MEDIA_SRC } from '@/lib/media/placeholders'
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type MutableRefObject,
  type PointerEvent as ReactPointerEvent,
} from 'react'

interface ArtworkImageGalleryProps {
  images: string[]
  alt: string
  /** Artwork title for fullscreen gallery chrome. */
  previewTitle?: string
  /** 1-based index + total of real images (0 / 0 when only the placeholder). */
  onActiveChange?: (index: number, total: number) => void
}

// Horizontal swipe must beat this distance before changing the active image.
const SWIPE_THRESHOLD_PX = 48
// Movement below this still counts as a tap that can open the lightbox.
const TAP_SLOP_PX = 12
/** Fixed left-rail slots on shop/portfolio detail (matches media upload max). */
const THUMB_SLOT_COUNT = 5

type Point = { x: number; y: number }

type SwipeGesture = {
  pointerId: number
  start: Point
  moved: boolean
}

// Start a touch swipe. Mouse is ignored so desktop keeps click-to-open.
function beginSwipeGesture(
  event: ReactPointerEvent<HTMLElement>,
  gestureRef: MutableRefObject<SwipeGesture | null>,
  enabled: boolean,
) {
  if (!enabled) return
  if ((event.target as HTMLElement).closest('button')) return
  if (event.pointerType === 'mouse') return

  try {
    event.currentTarget.setPointerCapture(event.pointerId)
  } catch {
    // Some browsers reject capture on non-primary pointers.
  }

  gestureRef.current = {
    pointerId: event.pointerId,
    start: { x: event.clientX, y: event.clientY },
    moved: false,
  }
}

function moveSwipeGesture(
  event: ReactPointerEvent<HTMLElement>,
  gestureRef: MutableRefObject<SwipeGesture | null>,
) {
  const gesture = gestureRef.current
  if (!gesture || gesture.pointerId !== event.pointerId) return
  if (Math.hypot(event.clientX - gesture.start.x, event.clientY - gesture.start.y) > TAP_SLOP_PX) {
    gesture.moved = true
  }
}

function endSwipeGesture(
  event: ReactPointerEvent<HTMLElement>,
  gestureRef: MutableRefObject<SwipeGesture | null>,
  options: {
    canSwipe: boolean
    suppressClickRef: MutableRefObject<boolean>
    onSwipe: (delta: 1 | -1) => void
  },
) {
  const gesture = gestureRef.current
  if (!gesture || gesture.pointerId !== event.pointerId) return
  gestureRef.current = null

  if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
    try {
      event.currentTarget.releasePointerCapture(event.pointerId)
    } catch {
      // Already released.
    }
  }

  const dx = event.clientX - gesture.start.x
  const dy = event.clientY - gesture.start.y

  // Prefer horizontal swipes. Left swipe goes to the next image.
  if (options.canSwipe && Math.abs(dx) >= SWIPE_THRESHOLD_PX && Math.abs(dx) > Math.abs(dy)) {
    options.suppressClickRef.current = true
    options.onSwipe(dx < 0 ? 1 : -1)
    return
  }

  if (gesture.moved) {
    // Drag without a commit still suppresses the following click open.
    options.suppressClickRef.current = true
  }
}

function cancelSwipeGesture(
  event: ReactPointerEvent<HTMLElement>,
  gestureRef: MutableRefObject<SwipeGesture | null>,
) {
  if (gestureRef.current?.pointerId !== event.pointerId) return
  gestureRef.current = null
  if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
    try {
      event.currentTarget.releasePointerCapture(event.pointerId)
    } catch {
      // Already released.
    }
  }
}

// Shared prev next chevron used on the inline stage.
function GalleryNavButton({
  direction,
  onClick,
  className,
  iconSize,
}: {
  direction: 'prev' | 'next'
  onClick: () => void
  className: string
  iconSize: number
}) {
  const isPrev = direction === 'prev'
  return (
    <button
      type="button"
      className={className}
      aria-label={isPrev ? 'Previous image' : 'Next image'}
      onClick={onClick}
    >
      <svg viewBox="0 0 24 24" width={iconSize} height={iconSize} aria-hidden="true" focusable="false">
        <path
          fill="currentColor"
          d={
            isPrev
              ? 'M14.7 5.3a1 1 0 0 1 0 1.4L9.4 12l5.3 5.3a1 1 0 1 1-1.4 1.4l-6-6a1 1 0 0 1 0-1.4l6-6a1 1 0 0 1 1.4 0Z'
              : 'M9.3 5.3a1 1 0 0 1 1.4 0l6 6a1 1 0 0 1 0 1.4l-6 6a1 1 0 1 1-1.4-1.4l5.3-5.3-5.3-5.3a1 1 0 0 1 0-1.4Z'
          }
        />
      </svg>
    </button>
  )
}

export default function ArtworkImageGallery({
  images,
  alt,
  previewTitle,
  onActiveChange,
}: ArtworkImageGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [isMobile, setIsMobile] = useState(false)
  // Controls the shared ImageLightbox portal.
  const [galleryOpen, setGalleryOpen] = useState(false)

  const expandButtonRef = useRef<HTMLButtonElement>(null)
  const gestureRef = useRef<SwipeGesture | null>(null)
  // Set by swipe end so the following click does not also open the lightbox.
  const suppressStageClickRef = useRef(false)

  const hasRealImages = images.length > 0
  // Empty mapped images still show a decorative placeholder on the stage.
  const galleryImages = hasRealImages ? images : [MISSING_MEDIA_SRC]
  const safeIndex = Math.min(activeIndex, galleryImages.length - 1)
  const activeImage = galleryImages[safeIndex] ?? galleryImages[0]
  const hasMultiple = hasRealImages && galleryImages.length > 1
  // Stable string key so image list replacements reset the active index.
  const imagesKey = images.join('\0')

  useEffect(() => {
    // Touch swipe only on narrow viewports. Desktop uses nav buttons and click open.
    const mobileLayout = window.matchMedia('(max-width: 767px)')
    const sync = () => setIsMobile(mobileLayout.matches)
    sync()
    mobileLayout.addEventListener('change', sync)
    return () => mobileLayout.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    // Artwork swap or fewer images clamps the index and closes any open lightbox.
    setActiveIndex((current) => {
      if (!hasRealImages) return 0
      return Math.min(current, galleryImages.length - 1)
    })
    setGalleryOpen(false)
  }, [imagesKey, hasRealImages, galleryImages.length])

  useEffect(() => {
    // Parents can mirror the 1-based counter without owning gallery state.
    onActiveChange?.(
      hasRealImages ? safeIndex + 1 : 0,
      hasRealImages ? galleryImages.length : 0,
    )
  }, [safeIndex, galleryImages.length, hasRealImages, onActiveChange])

  const step = useCallback(
    (delta: number) => {
      // Wrap around so last then first stays seamless.
      setActiveIndex((i) => (i + delta + galleryImages.length) % galleryImages.length)
    },
    [galleryImages.length],
  )

  const openGallery = useCallback(() => {
    // Placeholder-only galleries stay inline. No fullscreen for missing media.
    if (!hasRealImages) return
    setGalleryOpen(true)
  }, [hasRealImages])

  const closeGallery = useCallback(() => {
    setGalleryOpen(false)
  }, [])

  function handleThumbKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    setActiveIndex(index)
  }

  function onStageClick(event: ReactMouseEvent<HTMLDivElement>) {
    if (!hasRealImages) return
    if ((event.target as HTMLElement).closest('button')) return
    if (suppressStageClickRef.current) {
      suppressStageClickRef.current = false
      return
    }
    openGallery()
  }

  return (
    <div className="browse-gallery browse-gallery--rail">
      <div className="browse-gallery__stage-wrap">
        <div
          className={`browse-gallery__stage${
            hasRealImages ? ' browse-gallery__stage--openable' : ''
          }${isMobile && hasRealImages ? ' browse-gallery__stage--mobile' : ''}`}
          role={hasRealImages ? 'button' : undefined}
          tabIndex={hasRealImages ? 0 : undefined}
          aria-label={hasRealImages ? 'Open full gallery' : undefined}
          onClick={onStageClick}
          onPointerDown={(event) => beginSwipeGesture(event, gestureRef, isMobile && hasRealImages)}
          onPointerMove={(event) => moveSwipeGesture(event, gestureRef)}
          onPointerUp={(event) =>
            endSwipeGesture(event, gestureRef, {
              canSwipe: hasMultiple,
              suppressClickRef: suppressStageClickRef,
              onSwipe: step,
            })
          }
          onPointerCancel={(event) => cancelSwipeGesture(event, gestureRef)}
          onKeyDown={(event) => {
            if (!hasRealImages) return
            if (event.key !== 'Enter' && event.key !== ' ') return
            event.preventDefault()
            openGallery()
          }}
        >
          <div className="browse-gallery__frame">
            <div className="browse-gallery__image">
              <ImageWithFallback
                src={activeImage}
                alt={alt}
                fill
                className="browse-gallery__img"
                priority
                sizes="(max-width: 960px) 100vw, 60vw"
                draggable={false}
              />
            </div>
          </div>

          {hasRealImages ? (
            <p className="browse-gallery__count" aria-live="polite">
              {safeIndex + 1}/{galleryImages.length}
            </p>
          ) : null}

          {hasRealImages ? (
            <button
              ref={expandButtonRef}
              type="button"
              className="browse-gallery__expand"
              aria-label="Open full gallery"
              onClick={(event) => {
                event.stopPropagation()
                openGallery()
              }}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
                <path
                  fill="currentColor"
                  d="M4 9V4h5v2H6v3H4Zm10-5h5v5h-2V6h-3V4ZM4 15h2v3h3v2H4v-5Zm14 0h2v5h-5v-2h3v-3Z"
                />
              </svg>
            </button>
          ) : null}

          {hasMultiple ? (
            <>
              <GalleryNavButton
                direction="prev"
                className="browse-gallery__nav browse-gallery__nav--prev artwork-strip__btn btn-pill btn-pill--secondary"
                iconSize={20}
                onClick={() => step(-1)}
              />
              <GalleryNavButton
                direction="next"
                className="browse-gallery__nav browse-gallery__nav--next artwork-strip__btn btn-pill btn-pill--secondary"
                iconSize={20}
                onClick={() => step(1)}
              />
            </>
          ) : null}
        </div>
      </div>

      <ul className="browse-gallery__thumbs" aria-label="Item images">
        {/* Always render THUMB_SLOT_COUNT slots so the rail layout stays stable. */}
        {Array.from({ length: THUMB_SLOT_COUNT }, (_, index) => {
          const src = hasRealImages ? galleryImages[index] : undefined
          if (!src) {
            return (
              <li key={`thumb-empty-${index}`}>
                <span
                  className="browse-gallery__thumb browse-gallery__thumb--empty"
                  aria-hidden
                />
              </li>
            )
          }
          return (
            <li key={`thumb-${index}`}>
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
            </li>
          )
        })}
      </ul>

      {/* Fullscreen portal shares activeIndex with the inline stage. */}
      <ImageLightbox
        open={galleryOpen}
        onClose={closeGallery}
        images={images}
        activeIndex={safeIndex}
        onActiveIndexChange={setActiveIndex}
        title={previewTitle}
        alt={alt}
      />
    </div>
  )
}
