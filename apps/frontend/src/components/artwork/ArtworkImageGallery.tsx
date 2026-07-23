'use client'

// Detail page image gallery with inline stage, fullscreen modal, zoom, and download.
import ImageWithFallback from '@/components/ui/ImageWithFallback'
import { acquireBodyScrollLock } from '@/lib/bodyScrollLock'
import { clamp } from '@/lib/clamp'
import { MISSING_ARTWORK_SRC } from '@/lib/media/placeholders'
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type MutableRefObject,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { createPortal } from 'react-dom'

interface ArtworkImageGalleryProps {
  images: string[]
  alt: string
  /** Artwork title for fullscreen gallery chrome. */
  previewTitle?: string
  /** 1-based index + total of real images (0 / 0 when only the placeholder). */
  onActiveChange?: (index: number, total: number) => void
}

/** Fullscreen zoom factor close to eBay expanded gallery magnification. */
const GALLERY_ZOOM = 2.5
const SWIPE_THRESHOLD_PX = 48
const TAP_SLOP_PX = 12

type Point = { x: number; y: number }

type SwipeGesture = {
  pointerId: number
  start: Point
  moved: boolean
}

/** Mouse position as percent inside the stage drives eBay style transform origin. */
function originFromPointer(clientX: number, clientY: number, el: HTMLElement | null): Point {
  if (!el) return { x: 50, y: 50 }
  const rect = el.getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0) return { x: 50, y: 50 }
  return {
    x: clamp(((clientX - rect.left) / rect.width) * 100, 0, 100),
    y: clamp(((clientY - rect.top) / rect.height) * 100, 0, 100),
  }
}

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
    // Some browsers reject capture on non-primary pointers. Swipe still works via target.
  }

  gestureRef.current = {
    pointerId: event.pointerId,
    start: { x: event.clientX, y: event.clientY },
    moved: false,
  }
}

function moveSwipeGesture(event: ReactPointerEvent<HTMLElement>, gestureRef: MutableRefObject<SwipeGesture | null>) {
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

  if (options.canSwipe && Math.abs(dx) >= SWIPE_THRESHOLD_PX && Math.abs(dx) > Math.abs(dy)) {
    options.suppressClickRef.current = true
    options.onSwipe(dx < 0 ? 1 : -1)
    return
  }

  if (gesture.moved) {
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
  const [canDesktopZoom, setCanDesktopZoom] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [galleryOpen, setGalleryOpen] = useState(false)
  const [galleryZoomActive, setGalleryZoomActive] = useState(false)
  const [galleryOrigin, setGalleryOrigin] = useState({ x: 50, y: 50 })
  const [portalReady, setPortalReady] = useState(false)

  const galleryStageRef = useRef<HTMLDivElement>(null)
  const galleryDialogRef = useRef<HTMLDivElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const expandButtonRef = useRef<HTMLButtonElement>(null)
  const gestureRef = useRef<{
    pointerId: number
    start: Point
    moved: boolean
  } | null>(null)
  const galleryGestureRef = useRef<{
    pointerId: number
    start: Point
    moved: boolean
  } | null>(null)
  const suppressStageClickRef = useRef(false)
  const suppressGalleryClickRef = useRef(false)
  const galleryTitleId = useId()

  const hasRealImages = images.length > 0
  const galleryImages = hasRealImages ? images : [MISSING_ARTWORK_SRC]
  const safeIndex = Math.min(activeIndex, galleryImages.length - 1)
  const activeImage = galleryImages[safeIndex] ?? galleryImages[0]
  const hasMultiple = hasRealImages && galleryImages.length > 1
  const imagesKey = images.join('\0')
  const galleryCountLabel = hasRealImages
    ? `${safeIndex + 1} / ${galleryImages.length}`
    : 'Gallery'
  const galleryDialogLabel = hasRealImages
    ? `Gallery image ${safeIndex + 1} of ${galleryImages.length}`
    : 'Gallery'

  useEffect(() => {
    setPortalReady(true)
  }, [])

  useEffect(() => {
    const desktopZoom = window.matchMedia('(hover: hover) and (pointer: fine)')
    const mobileLayout = window.matchMedia('(max-width: 767px)')
    const sync = () => {
      setCanDesktopZoom(desktopZoom.matches)
      setIsMobile(mobileLayout.matches)
    }
    sync()
    desktopZoom.addEventListener('change', sync)
    mobileLayout.addEventListener('change', sync)
    return () => {
      desktopZoom.removeEventListener('change', sync)
      mobileLayout.removeEventListener('change', sync)
    }
  }, [])

  useEffect(() => {
    setActiveIndex((current) => {
      if (!hasRealImages) return 0
      return Math.min(current, galleryImages.length - 1)
    })
    setGalleryOpen(false)
  }, [imagesKey, hasRealImages, galleryImages.length])

  useEffect(() => {
    setGalleryZoomActive(false)
    setGalleryOrigin({ x: 50, y: 50 })
  }, [safeIndex, activeImage])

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

  const openGallery = useCallback(() => {
    if (!hasRealImages) return
    setGalleryZoomActive(false)
    setGalleryOrigin({ x: 50, y: 50 })
    setGalleryOpen(true)
  }, [hasRealImages])

  const closeGallery = useCallback(() => {
    setGalleryOpen(false)
    setGalleryZoomActive(false)
    setGalleryOrigin({ x: 50, y: 50 })
  }, [])

  const exitGalleryZoom = useCallback(() => {
    setGalleryZoomActive(false)
    setGalleryOrigin({ x: 50, y: 50 })
  }, [])

  const triggerAnchorDownload = useCallback((href: string, filename: string) => {
    const link = document.createElement('a')
    link.href = href
    link.download = filename
    link.rel = 'noopener'
    document.body.appendChild(link)
    link.click()
    link.remove()
  }, [])

  function extensionFromImageUrl(url: string): string {
    try {
      const pathname = url.startsWith('/') ? url : new URL(url).pathname
      const match = pathname.match(/\.([a-z0-9]+)$/i)
      if (!match) return 'jpg'
      const ext = match[1].toLowerCase()
      if (ext === 'jpeg') return 'jpg'
      if (ext === 'jpg' || ext === 'png' || ext === 'webp' || ext === 'gif') return ext
    } catch {
      // Fall through to jpeg default because artwork uploads are primarily JPEG.
    }
    return 'jpg'
  }

  /** Same origin proxy download because Azure Blob has no CORS for canvas fetch. */
  const downloadCurrentImage = useCallback(async () => {
    if (!hasRealImages || !activeImage) return

    const baseName = (previewTitle?.trim() || 'artwork')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
    const ext = extensionFromImageUrl(activeImage)
    const filename = `${baseName || 'artwork'}-${safeIndex + 1}.${ext}`

    const href = activeImage.startsWith('/')
      ? activeImage
      : (() => {
          const proxy = new URL('/api/download-image', window.location.origin)
          proxy.searchParams.set('url', activeImage)
          proxy.searchParams.set('filename', filename)
          return proxy.toString()
        })()

    try {
      const response = await fetch(href)
      if (!response.ok) return
      const blob = await response.blob()
      const objectUrl = URL.createObjectURL(blob)
      try {
        triggerAnchorDownload(objectUrl, filename)
      } finally {
        URL.revokeObjectURL(objectUrl)
      }
    } catch {
      // Quiet failure so the UI does not navigate into a JSON error page.
    }
  }, [hasRealImages, activeImage, previewTitle, safeIndex, triggerAnchorDownload])

  useEffect(() => {
    if (!galleryOpen) return

    const previouslyFocused =
      expandButtonRef.current ?? (document.activeElement as HTMLElement | null)
    const releaseScrollLock = acquireBodyScrollLock()
    closeButtonRef.current?.focus()

    return () => {
      releaseScrollLock()
      previouslyFocused?.focus?.()
    }
  }, [galleryOpen])

  useEffect(() => {
    if (!galleryOpen) return

    const FOCUSABLE =
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

    function onKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        if (galleryZoomActive) {
          exitGalleryZoom()
          return
        }
        closeGallery()
        return
      }

      if (event.key === 'Tab' && galleryDialogRef.current) {
        const focusable = galleryDialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)
        if (focusable.length === 0) return
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
        return
      }

      if (galleryZoomActive) return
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
    }
  }, [galleryOpen, galleryZoomActive, hasMultiple, step, closeGallery, exitGalleryZoom])

  function handleThumbKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    setActiveIndex(index)
  }

  /** On-page stage opens fullscreen. Zoom lives only in the modal. */
  function onStageClick(event: ReactMouseEvent<HTMLDivElement>) {
    if (!hasRealImages) return
    if ((event.target as HTMLElement).closest('button')) return
    if (suppressStageClickRef.current) {
      suppressStageClickRef.current = false
      return
    }
    openGallery()
  }

  function onStagePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    moveSwipeGesture(event, gestureRef)
  }

  function onStagePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    beginSwipeGesture(event, gestureRef, isMobile && hasRealImages)
  }

  function onStagePointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    endSwipeGesture(event, gestureRef, {
      canSwipe: hasMultiple,
      suppressClickRef: suppressStageClickRef,
      onSwipe: step,
    })
  }

  function onStagePointerCancel(event: ReactPointerEvent<HTMLDivElement>) {
    cancelSwipeGesture(event, gestureRef)
  }

  function onGalleryImageClick(event: ReactMouseEvent<HTMLDivElement>) {
    if (!hasRealImages) return
    if ((event.target as HTMLElement).closest('button')) return
    if (suppressGalleryClickRef.current) {
      suppressGalleryClickRef.current = false
      return
    }
    if (!canDesktopZoom) return

    if (galleryZoomActive) {
      exitGalleryZoom()
      return
    }

    setGalleryOrigin(originFromPointer(event.clientX, event.clientY, galleryStageRef.current))
    setGalleryZoomActive(true)
  }

  function onGalleryPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    // While zoomed the origin tracks the cursor instantly without leave to exit.
    if (event.pointerType === 'mouse' && galleryZoomActive && canDesktopZoom) {
      setGalleryOrigin(originFromPointer(event.clientX, event.clientY, galleryStageRef.current))
    }

    moveSwipeGesture(event, galleryGestureRef)
  }

  function onGalleryPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    beginSwipeGesture(event, galleryGestureRef, isMobile && hasRealImages)
  }

  function onGalleryPointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    endSwipeGesture(event, galleryGestureRef, {
      canSwipe: !galleryZoomActive && hasMultiple,
      suppressClickRef: suppressGalleryClickRef,
      onSwipe: step,
    })
  }

  function onGalleryPointerCancel(event: ReactPointerEvent<HTMLDivElement>) {
    cancelSwipeGesture(event, galleryGestureRef)
  }

  if (!activeImage) {
    return null
  }

  const galleryModal =
    portalReady &&
    galleryOpen &&
    createPortal(
      <div
        ref={galleryDialogRef}
        className="browse-gallery-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={galleryTitleId}
      >
        <button
          type="button"
          className="browse-gallery-modal__scrim"
          aria-label="Close gallery"
          onClick={closeGallery}
        />

        <div className="browse-gallery-modal__shell">
          <header className="browse-gallery-modal__toolbar">
            <div className="browse-gallery-modal__toolbar-start">
              <h2 id={galleryTitleId} className="browse-gallery-modal__heading">
                {previewTitle?.trim() || 'Gallery'}
              </h2>
              {hasRealImages ? (
                <p className="browse-gallery-modal__index" aria-live="polite">
                  {galleryCountLabel}
                </p>
              ) : null}
            </div>

            <div className="browse-gallery-modal__toolbar-end">
              {hasRealImages ? (
                <button
                  type="button"
                  className="browse-gallery-modal__icon-btn artwork-strip__btn btn-pill btn-pill--secondary"
                  aria-label="Download image"
                  title="Download image"
                  onClick={downloadCurrentImage}
                >
                  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
                    <path
                      fill="currentColor"
                      d="M12 3a1 1 0 0 1 1 1v9.6l2.3-2.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L11 13.6V4a1 1 0 0 1 1-1ZM5 19a1 1 0 0 1 1-1h12a1 1 0 1 1 0 2H6a1 1 0 0 1-1-1Z"
                    />
                  </svg>
                </button>
              ) : null}
              <button
                ref={closeButtonRef}
                type="button"
                className="browse-gallery-modal__icon-btn browse-gallery__expand"
                aria-label="Close gallery"
                onClick={closeGallery}
              >
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
                  <path
                    fill="currentColor"
                    d="M6.7 6.7a1 1 0 0 1 1.4 0L12 10.6l3.9-3.9a1 1 0 1 1 1.4 1.4L13.4 12l3.9 3.9a1 1 0 1 1-1.4 1.4L12 13.4l-3.9 3.9a1 1 0 1 1-1.4-1.4L10.6 12 6.7 8.1a1 1 0 0 1 0-1.4Z"
                  />
                </svg>
              </button>
            </div>
          </header>

          <div
            className="browse-gallery-modal__viewport"
            onClick={(event) => {
              if (event.target === event.currentTarget) closeGallery()
            }}
          >
            {hasMultiple ? (
              <GalleryNavButton
                direction="prev"
                className="browse-gallery-modal__nav browse-gallery-modal__nav--prev artwork-strip__btn btn-pill btn-pill--secondary"
                iconSize={22}
                onClick={() => step(-1)}
              />
            ) : null}

            <div
              ref={galleryStageRef}
              className={`browse-gallery-modal__stage${
                galleryZoomActive ? ' is-zooming' : ''
              }${isMobile && hasRealImages ? ' browse-gallery-modal__stage--touch' : ''}`}
              role="button"
              tabIndex={0}
              aria-label={
                galleryZoomActive
                  ? `${galleryDialogLabel}. Zoomed. Move to explore. Click or press Escape to zoom out.`
                  : canDesktopZoom
                    ? `${galleryDialogLabel}. Click to zoom.`
                    : galleryDialogLabel
              }
              aria-pressed={galleryZoomActive}
              onClick={onGalleryImageClick}
              onPointerDown={onGalleryPointerDown}
              onPointerMove={onGalleryPointerMove}
              onPointerUp={onGalleryPointerUp}
              onPointerCancel={onGalleryPointerCancel}
              onKeyDown={(event) => {
                if (event.key !== 'Enter' && event.key !== ' ') return
                if (!canDesktopZoom) return
                event.preventDefault()
                if (galleryZoomActive) {
                  exitGalleryZoom()
                  return
                }
                setGalleryOrigin({ x: 50, y: 50 })
                setGalleryZoomActive(true)
              }}
            >
              <div className="browse-gallery-modal__zoom-well">
                <ImageWithFallback
                  key={activeImage}
                  src={activeImage}
                  alt={alt}
                  fill
                  className="browse-gallery-modal__img"
                  style={
                    galleryZoomActive
                      ? {
                          transform: `scale(${GALLERY_ZOOM})`,
                          transformOrigin: `${galleryOrigin.x}% ${galleryOrigin.y}%`,
                        }
                      : undefined
                  }
                  sizes="100vw"
                  priority
                  draggable={false}
                />
              </div>
            </div>

            {hasMultiple ? (
              <GalleryNavButton
                direction="next"
                className="browse-gallery-modal__nav browse-gallery-modal__nav--next artwork-strip__btn btn-pill btn-pill--secondary"
                iconSize={22}
                onClick={() => step(1)}
              />
            ) : null}
          </div>

          <footer className="browse-gallery-modal__footer">
            {hasMultiple ? (
              <div className="browse-gallery-modal__dots" role="tablist" aria-label="Gallery images">
                {galleryImages.map((_, index) => (
                  <button
                    key={`gallery-dot-${index}`}
                    type="button"
                    role="tab"
                    className={`browse-gallery-modal__dot${
                      index === safeIndex ? ' is-active' : ''
                    }`}
                    aria-label={`Show image ${index + 1}`}
                    aria-selected={index === safeIndex}
                    onClick={() => setActiveIndex(index)}
                  />
                ))}
              </div>
            ) : null}
            {canDesktopZoom && hasRealImages ? (
              <p className="browse-gallery-modal__hint">
                {galleryZoomActive
                  ? 'Move to explore · Click or Esc to zoom out'
                  : 'Click image to zoom'}
              </p>
            ) : null}
          </footer>
        </div>
      </div>,
      document.body,
    )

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
          onPointerDown={onStagePointerDown}
          onPointerMove={onStagePointerMove}
          onPointerUp={onStagePointerUp}
          onPointerCancel={onStagePointerCancel}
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

      {hasRealImages && galleryImages.length > 0 ? (
        <ul className="browse-gallery__thumbs" aria-label="Item images">
          {galleryImages.map((src, index) => (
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
          ))}
        </ul>
      ) : null}

      {galleryModal}
    </div>
  )
}
