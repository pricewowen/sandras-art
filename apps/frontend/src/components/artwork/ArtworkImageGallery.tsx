'use client'

import ImageWithFallback from '@/components/ui/ImageWithFallback'
import { MISSING_ARTWORK_SRC } from '@/lib/media/placeholders'
import { artworkFieldMaxLength } from '@/lib/validation/artwork'
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type TouchEvent as ReactTouchEvent,
  type WheelEvent as ReactWheelEvent,
} from 'react'
import { createPortal } from 'react-dom'

interface ArtworkImageGalleryProps {
  images: string[]
  alt: string
  /** Piece name shown in the lightbox chrome (not materials). */
  previewTitle?: string
  /** 1-based index + total of real images (0 / 0 when only the placeholder). */
  onActiveChange?: (index: number, total: number) => void
}

const LIGHTBOX_ZOOM = 2.75
const SWIPE_THRESHOLD_PX = 48
const TAP_SLOP_PX = 12
const SLOT_COUNT = artworkFieldMaxLength.images

type Point = { x: number; y: number }

export default function ArtworkImageGallery({
  images,
  alt,
  previewTitle,
  onActiveChange,
}: ArtworkImageGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [isMobile, setIsMobile] = useState(false)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [lightboxScale, setLightboxScale] = useState(1)
  const [lightboxOffset, setLightboxOffset] = useState<Point>({ x: 0, y: 0 })
  const [portalReady, setPortalReady] = useState(false)

  const lightboxViewportRef = useRef<HTMLDivElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const gestureRef = useRef<{
    pointerId: number
    start: Point
    moved: boolean
  } | null>(null)
  const pinchRef = useRef<{
    startDistance: number
    startScale: number
  } | null>(null)
  const panRef = useRef<{
    pointerId: number
    start: Point
    originOffset: Point
  } | null>(null)
  const desktopDragRef = useRef<{
    start: Point
    originOffset: Point
    moved: boolean
  } | null>(null)
  const lastTapRef = useRef<{ time: number; x: number; y: number } | null>(null)
  const suppressStageClickRef = useRef(false)
  const lightboxTitleId = useId()

  const hasRealImages = images.length > 0
  const galleryImages = hasRealImages ? images : [MISSING_ARTWORK_SRC]
  const safeIndex = Math.min(activeIndex, galleryImages.length - 1)
  const activeImage = galleryImages[safeIndex] ?? galleryImages[0]
  const hasMultiple = hasRealImages && galleryImages.length > 1
  const imagesKey = images.join('\0')
  const isZoomed = lightboxScale > 1.05

  // Fixed thumb rail length matches the artwork form image slot count.
  const thumbSlots = Array.from({ length: SLOT_COUNT }, (_, index) =>
    hasRealImages ? galleryImages[index] ?? null : null,
  )

  useEffect(() => {
    setPortalReady(true)
  }, [])

  useEffect(() => {
    const mobileLayout = window.matchMedia('(max-width: 767px)')
    const sync = () => setIsMobile(mobileLayout.matches)
    sync()
    mobileLayout.addEventListener('change', sync)
    return () => mobileLayout.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    setActiveIndex((current) => {
      if (!hasRealImages) return 0
      return Math.min(current, galleryImages.length - 1)
    })
    setLightboxOpen(false)
  }, [imagesKey, hasRealImages, galleryImages.length])

  useEffect(() => {
    setLightboxScale(1)
    setLightboxOffset({ x: 0, y: 0 })
  }, [safeIndex, lightboxOpen])

  // Parent sticky bars read 1-based index and total from this callback.
  useEffect(() => {
    onActiveChange?.(
      hasRealImages ? safeIndex + 1 : 0,
      hasRealImages ? galleryImages.length : 0,
    )
  }, [safeIndex, galleryImages.length, hasRealImages, onActiveChange])

  const step = useCallback(
    (delta: number) => {
      setActiveIndex((i) => (i + delta + galleryImages.length) % galleryImages.length)
    },
    [galleryImages.length],
  )

  const openLightbox = useCallback(() => {
    if (!hasRealImages) return
    setLightboxOpen(true)
  }, [hasRealImages])

  const closeLightbox = useCallback(() => {
    setLightboxOpen(false)
  }, [])

  useEffect(() => {
    if (!lightboxOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()

    function onKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeLightbox()
        return
      }
      if (event.key === 'ArrowLeft' && hasMultiple) {
        event.preventDefault()
        step(-1)
        return
      }
      if (event.key === 'ArrowRight' && hasMultiple) {
        event.preventDefault()
        step(1)
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [lightboxOpen, hasMultiple, step, closeLightbox])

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
    openLightbox()
  }

  function onStagePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (!isMobile || !hasRealImages) return
    if ((event.target as HTMLElement).closest('button')) return
    if (event.pointerType === 'mouse') return

    gestureRef.current = {
      pointerId: event.pointerId,
      start: { x: event.clientX, y: event.clientY },
      moved: false,
    }
  }

  function onStagePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const gesture = gestureRef.current
    if (!gesture || gesture.pointerId !== event.pointerId) return
    const dx = event.clientX - gesture.start.x
    const dy = event.clientY - gesture.start.y
    if (Math.hypot(dx, dy) > TAP_SLOP_PX) {
      gesture.moved = true
    }
  }

  function onStagePointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    const gesture = gestureRef.current
    if (!gesture || gesture.pointerId !== event.pointerId) return
    gestureRef.current = null

    const dx = event.clientX - gesture.start.x
    const dy = event.clientY - gesture.start.y

    if (hasMultiple && Math.abs(dx) >= SWIPE_THRESHOLD_PX && Math.abs(dx) > Math.abs(dy)) {
      suppressStageClickRef.current = true
      step(dx < 0 ? 1 : -1)
      return
    }

    if (!gesture.moved && Math.hypot(dx, dy) <= TAP_SLOP_PX) {
      // Click will also fire; let onStageClick open so we don't double-handle.
      return
    }

    if (gesture.moved) {
      suppressStageClickRef.current = true
    }
  }

  function onStagePointerCancel(event: ReactPointerEvent<HTMLDivElement>) {
    if (gestureRef.current?.pointerId === event.pointerId) {
      gestureRef.current = null
    }
  }

  function resetLightboxZoom() {
    setLightboxScale(1)
    setLightboxOffset({ x: 0, y: 0 })
  }

  function toggleLightboxZoomAt(clientX: number, clientY: number) {
    const viewport = lightboxViewportRef.current
    if (!viewport) return
    const rect = viewport.getBoundingClientRect()
    const localX = clientX - rect.left - rect.width / 2
    const localY = clientY - rect.top - rect.height / 2

    if (isZoomed) {
      resetLightboxZoom()
      return
    }

    setLightboxScale(LIGHTBOX_ZOOM)
    setLightboxOffset({
      x: -localX * (LIGHTBOX_ZOOM - 1),
      y: -localY * (LIGHTBOX_ZOOM - 1),
    })
  }

  function onLightboxMouseDown(event: ReactMouseEvent<HTMLDivElement>) {
    if (event.button !== 0) return
    desktopDragRef.current = {
      start: { x: event.clientX, y: event.clientY },
      originOffset: lightboxOffset,
      moved: false,
    }
  }

  function onLightboxMouseMove(event: ReactMouseEvent<HTMLDivElement>) {
    const drag = desktopDragRef.current
    if (!drag || !isZoomed) return

    const dx = event.clientX - drag.start.x
    const dy = event.clientY - drag.start.y
    if (Math.hypot(dx, dy) > TAP_SLOP_PX) {
      drag.moved = true
    }
    setLightboxOffset({
      x: drag.originOffset.x + dx,
      y: drag.originOffset.y + dy,
    })
  }

  function onLightboxMouseUp(event: ReactMouseEvent<HTMLDivElement>) {
    const drag = desktopDragRef.current
    desktopDragRef.current = null
    if (!drag) return

    if (!drag.moved) {
      toggleLightboxZoomAt(event.clientX, event.clientY)
    }
  }

  function onLightboxMouseLeave() {
    desktopDragRef.current = null
  }

  function onLightboxWheel(event: ReactWheelEvent<HTMLDivElement>) {
    event.preventDefault()
    const viewport = lightboxViewportRef.current
    if (!viewport) return

    const rect = viewport.getBoundingClientRect()
    const localX = event.clientX - rect.left - rect.width / 2
    const localY = event.clientY - rect.top - rect.height / 2
    const delta = event.deltaY > 0 ? -0.2 : 0.2
    const nextScale = Math.min(4, Math.max(1, lightboxScale + delta))

    if (nextScale <= 1.01) {
      resetLightboxZoom()
      return
    }

    const ratio = nextScale / lightboxScale
    setLightboxScale(nextScale)
    setLightboxOffset({
      x: localX + (lightboxOffset.x - localX) * ratio,
      y: localY + (lightboxOffset.y - localY) * ratio,
    })
  }

  function onLightboxTouchStart(event: ReactTouchEvent<HTMLDivElement>) {
    if (event.touches.length === 2) {
      panRef.current = null
      const [a, b] = [event.touches[0], event.touches[1]]
      const distance = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
      pinchRef.current = {
        startDistance: Math.max(distance, 1),
        startScale: lightboxScale,
      }
      return
    }

    if (event.touches.length === 1) {
      pinchRef.current = null
      const touch = event.touches[0]
      panRef.current = {
        pointerId: touch.identifier,
        start: { x: touch.clientX, y: touch.clientY },
        originOffset: lightboxOffset,
      }
    }
  }

  function onLightboxTouchMove(event: ReactTouchEvent<HTMLDivElement>) {
    if (event.touches.length === 2 && pinchRef.current) {
      event.preventDefault()
      const [a, b] = [event.touches[0], event.touches[1]]
      const distance = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
      const nextScale = Math.min(
        4,
        Math.max(1, (pinchRef.current.startScale * distance) / pinchRef.current.startDistance),
      )
      setLightboxScale(nextScale)
      if (nextScale <= 1.01) {
        setLightboxOffset({ x: 0, y: 0 })
      }
      return
    }

    if (event.touches.length === 1 && panRef.current && isZoomed) {
      event.preventDefault()
      const touch = event.touches[0]
      setLightboxOffset({
        x: panRef.current.originOffset.x + (touch.clientX - panRef.current.start.x),
        y: panRef.current.originOffset.y + (touch.clientY - panRef.current.start.y),
      })
    }
  }

  function onLightboxTouchEnd(event: ReactTouchEvent<HTMLDivElement>) {
    if (event.touches.length < 2) {
      pinchRef.current = null
    }

    if (event.touches.length === 0) {
      const pan = panRef.current
      panRef.current = null

      if (!pan) return

      const ended = event.changedTouches[0]
      if (!ended || ended.identifier !== pan.pointerId) return

      const dx = ended.clientX - pan.start.x
      const dy = ended.clientY - pan.start.y
      const distance = Math.hypot(dx, dy)
      const now = Date.now()

      const lastTap = lastTapRef.current
      if (
        !isZoomed &&
        distance <= TAP_SLOP_PX &&
        lastTap &&
        now - lastTap.time < 320 &&
        Math.hypot(ended.clientX - lastTap.x, ended.clientY - lastTap.y) < 36
      ) {
        lastTapRef.current = null
        toggleLightboxZoomAt(ended.clientX, ended.clientY)
        return
      }

      if (!isZoomed && distance <= TAP_SLOP_PX) {
        lastTapRef.current = { time: now, x: ended.clientX, y: ended.clientY }
        return
      }

      if (
        !isZoomed &&
        hasMultiple &&
        Math.abs(dx) >= SWIPE_THRESHOLD_PX &&
        Math.abs(dx) > Math.abs(dy)
      ) {
        step(dx < 0 ? 1 : -1)
      }
    }
  }

  if (!activeImage) {
    return null
  }

  const canPreview = hasRealImages
  const counterLabel =
    hasRealImages && hasMultiple ? `${safeIndex + 1} / ${galleryImages.length}` : null

  const hint = isZoomed
    ? isMobile
      ? 'Pinch or drag to explore · double-tap to reset'
      : 'Drag to explore · click or scroll to zoom out'
    : isMobile
      ? hasMultiple
        ? 'Swipe for more · double-tap to zoom · pinch to enlarge'
        : 'Double-tap or pinch to zoom'
      : hasMultiple
        ? 'Click to zoom · scroll to enlarge · arrow keys for more'
        : 'Click or scroll to zoom'

  const lightbox =
    portalReady &&
    lightboxOpen &&
    createPortal(
      <div
        className="browse-gallery-lightbox"
        role="dialog"
        aria-modal="true"
        aria-labelledby={lightboxTitleId}
      >
        <button
          type="button"
          className="browse-gallery-lightbox__backdrop"
          aria-label="Close image viewer"
          onClick={closeLightbox}
        />

        <div className="browse-gallery-lightbox__chrome">
          <p id={lightboxTitleId} className="browse-gallery-lightbox__title">
            {previewTitle?.trim() || alt}
          </p>
          {counterLabel ? (
            <span className="browse-gallery-lightbox__count" aria-live="polite">
              {counterLabel}
            </span>
          ) : null}
          <button
            ref={closeButtonRef}
            type="button"
            className="browse-gallery-lightbox__close field-control"
            aria-label="Close"
            onClick={closeLightbox}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
              <path
                fill="currentColor"
                d="M6.7 6.7a1 1 0 0 1 1.4 0L12 10.6l3.9-3.9a1 1 0 1 1 1.4 1.4L13.4 12l3.9 3.9a1 1 0 1 1-1.4 1.4L12 13.4l-3.9 3.9a1 1 0 1 1-1.4-1.4L10.6 12 6.7 8.1a1 1 0 0 1 0-1.4Z"
              />
            </svg>
          </button>
        </div>

        <div
          ref={lightboxViewportRef}
          className={`browse-gallery-lightbox__viewport${
            isZoomed ? ' is-zoomed' : ''
          }`}
          onMouseDown={onLightboxMouseDown}
          onMouseMove={onLightboxMouseMove}
          onMouseUp={onLightboxMouseUp}
          onMouseLeave={onLightboxMouseLeave}
          onWheel={onLightboxWheel}
          onTouchStart={onLightboxTouchStart}
          onTouchMove={onLightboxTouchMove}
          onTouchEnd={onLightboxTouchEnd}
          onTouchCancel={onLightboxTouchEnd}
        >
          <div
            className="browse-gallery-lightbox__image"
            style={{
              transform: `translate3d(${lightboxOffset.x}px, ${lightboxOffset.y}px, 0) scale(${lightboxScale})`,
            }}
          >
            <ImageWithFallback
              src={activeImage}
              alt={alt}
              fill
              className="browse-gallery-lightbox__img"
              sizes="100vw"
              priority
              draggable={false}
            />
          </div>

          {hasMultiple ? (
            <>
              <button
                type="button"
                className="browse-gallery-lightbox__nav browse-gallery-lightbox__nav--prev artwork-strip__btn btn-pill btn-pill--secondary"
                aria-label="Previous image"
                onClick={(event) => {
                  event.stopPropagation()
                  step(-1)
                }}
                onMouseDown={(event) => event.stopPropagation()}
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
                className="browse-gallery-lightbox__nav browse-gallery-lightbox__nav--next artwork-strip__btn btn-pill btn-pill--secondary"
                aria-label="Next image"
                onClick={(event) => {
                  event.stopPropagation()
                  step(1)
                }}
                onMouseDown={(event) => event.stopPropagation()}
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

        <p className="browse-gallery-lightbox__hint">{hint}</p>
      </div>,
      document.body,
    )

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

      <div className="browse-gallery__stage-wrap">
        <div
          className={`browse-gallery__stage${canPreview ? ' browse-gallery__stage--preview' : ''}${
            isMobile && canPreview ? ' browse-gallery__stage--mobile' : ''
          }`}
          role={canPreview ? 'button' : undefined}
          tabIndex={canPreview ? 0 : undefined}
          aria-label={canPreview ? 'Open image preview' : undefined}
          onClick={onStageClick}
          onPointerDown={onStagePointerDown}
          onPointerMove={onStagePointerMove}
          onPointerUp={onStagePointerUp}
          onPointerCancel={onStagePointerCancel}
          onKeyDown={(event) => {
            if (!canPreview) return
            if (event.key !== 'Enter' && event.key !== ' ') return
            event.preventDefault()
            openLightbox()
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

          {counterLabel ? (
            <span className="browse-gallery__counter" aria-live="polite">
              {counterLabel}
            </span>
          ) : null}

          {canPreview ? (
            <span className="browse-gallery__zoom-cue" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="16" height="16" focusable="false">
                <path
                  fill="currentColor"
                  d="M10 4a6 6 0 1 1 0 12 6 6 0 0 1 0-12Zm0 2a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm7.3 9.9 3.4 3.4a1 1 0 0 1-1.4 1.4l-3.4-3.4a1 1 0 1 1 1.4-1.4Z"
                />
              </svg>
            </span>
          ) : null}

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

      {lightbox}
    </div>
  )
}
