'use client'

// Fullscreen image preview shared by shop gallery and admin/account reference thumbs.
import ImageWithFallback from '@/components/ui/ImageWithFallback'
import { acquireBodyScrollLock } from '@/lib/bodyScrollLock'
import { clamp } from '@/lib/clamp'
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type MutableRefObject,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { createPortal } from 'react-dom'

/** Fullscreen zoom factor close to eBay expanded gallery magnification. */
const GALLERY_ZOOM = 2.5
// Horizontal swipe distance before changing images.
const SWIPE_THRESHOLD_PX = 48
// Movement below this still counts as a tap for zoom toggle.
const TAP_SLOP_PX = 12

type Point = { x: number; y: number }

type SwipeGesture = {
  pointerId: number
  start: Point
  moved: boolean
}

export type ImageLightboxProps = {
  open: boolean
  onClose: () => void
  // Absolute or relative image URLs. Same shape as Artwork.images.
  images: string[]
  activeIndex: number
  onActiveIndexChange: (index: number) => void
  /** Toolbar heading and download basename source. */
  title?: string
  alt: string
}

// Convert pointer position into transform-origin percentages for zoom.
function originFromPointer(clientX: number, clientY: number, el: HTMLElement | null): Point {
  if (!el) return { x: 50, y: 50 }
  const rect = el.getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0) return { x: 50, y: 50 }
  return {
    x: clamp(((clientX - rect.left) / rect.width) * 100, 0, 100),
    y: clamp(((clientY - rect.top) / rect.height) * 100, 0, 100),
  }
}

// Start a touch swipe. Mouse stays free for click-to-zoom.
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

  // Left swipe goes to the next image. Right swipe goes to the previous.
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
}

// Prev next chevrons for the fullscreen stage.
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

export default function ImageLightbox({
  open,
  onClose,
  images,
  activeIndex,
  onActiveIndexChange,
  title,
  alt,
}: ImageLightboxProps) {
  // Fine pointer plus hover means desktop click-to-zoom is available.
  const [canDesktopZoom, setCanDesktopZoom] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [zoomActive, setZoomActive] = useState(false)
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 })
  // Portal only after mount so document.body exists on the client.
  const [portalReady, setPortalReady] = useState(false)

  const stageRef = useRef<HTMLDivElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const gestureRef = useRef<SwipeGesture | null>(null)
  const suppressClickRef = useRef(false)
  const titleId = useId()

  const hasImages = images.length > 0
  const safeIndex = hasImages ? Math.min(activeIndex, images.length - 1) : 0
  const activeImage = hasImages ? images[safeIndex] : null
  const hasMultiple = images.length > 1
  const countLabel = hasImages ? `${safeIndex + 1} / ${images.length}` : ''
  const dialogLabel = hasImages
    ? `Gallery image ${safeIndex + 1} of ${images.length}`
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
    // Changing images exits zoom so the new frame starts at 1x.
    setZoomActive(false)
    setZoomOrigin({ x: 50, y: 50 })
  }, [safeIndex, activeImage])

  const step = useCallback(
    (delta: number) => {
      if (!hasImages) return
      // Wrap around so last then first stays seamless.
      onActiveIndexChange((safeIndex + delta + images.length) % images.length)
    },
    [hasImages, images.length, onActiveIndexChange, safeIndex],
  )

  const exitZoom = useCallback(() => {
    setZoomActive(false)
    setZoomOrigin({ x: 50, y: 50 })
  }, [])

  const handleClose = useCallback(() => {
    setZoomActive(false)
    setZoomOrigin({ x: 50, y: 50 })
    onClose()
  }, [onClose])

  // Programmatic <a download> click. Used after the blob fetch succeeds.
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
      // Fall through to jpg when the URL cannot be parsed.
    }
    return 'jpg'
  }

  const downloadCurrentImage = useCallback(async () => {
    if (!activeImage) return

    // Sanitize title into a safe download basename.
    const baseName = (title?.trim() || 'image')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
    const ext = extensionFromImageUrl(activeImage)
    const filename = `${baseName || 'image'}-${safeIndex + 1}.${ext}`

    // Same-origin paths download directly. Remote URLs go through the proxy route.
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
  }, [activeImage, title, safeIndex, triggerAnchorDownload])

  useEffect(() => {
    if (!open) return

    // Lock page scroll and move focus into the dialog while it is open.
    const previouslyFocused = document.activeElement as HTMLElement | null
    const releaseScrollLock = acquireBodyScrollLock()
    closeButtonRef.current?.focus()

    return () => {
      releaseScrollLock()
      previouslyFocused?.focus?.()
    }
  }, [open])

  useEffect(() => {
    if (!open) return

    const FOCUSABLE =
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

    function onKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        // Escape exits zoom first, then closes the dialog.
        if (zoomActive) {
          exitZoom()
          return
        }
        handleClose()
        return
      }

      if (event.key === 'Tab' && dialogRef.current) {
        // Keep Tab cycling inside the dialog while it is open.
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)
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

      if (zoomActive) return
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
  }, [open, zoomActive, hasMultiple, step, handleClose, exitZoom])

  function onImageClick(event: ReactMouseEvent<HTMLDivElement>) {
    if (!activeImage) return
    if ((event.target as HTMLElement).closest('button')) return
    if (suppressClickRef.current) {
      suppressClickRef.current = false
      return
    }
    if (!canDesktopZoom) return

    if (zoomActive) {
      exitZoom()
      return
    }

    // Zoom toward the click point so the detail under the cursor stays centered.
    setZoomOrigin(originFromPointer(event.clientX, event.clientY, stageRef.current))
    setZoomActive(true)
  }

  if (!portalReady || !open || !activeImage) return null

  return createPortal(
    <div
      ref={dialogRef}
      className="browse-gallery-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <button
        type="button"
        className="browse-gallery-modal__scrim"
        aria-label="Close gallery"
        onClick={handleClose}
      />

      <div className="browse-gallery-modal__shell">
        <header className="browse-gallery-modal__toolbar">
          <div className="browse-gallery-modal__toolbar-start">
            <h2 id={titleId} className="browse-gallery-modal__heading">
              {title?.trim() || 'Gallery'}
            </h2>
            {hasImages ? (
              <p className="browse-gallery-modal__index" aria-live="polite">
                {countLabel}
              </p>
            ) : null}
          </div>

          <div className="browse-gallery-modal__toolbar-end">
            {/* Fetch then download via blob so cross-origin images keep a filename. */}
            <button
              type="button"
              className="browse-gallery-modal__icon-btn artwork-strip__btn btn-pill btn-pill--secondary"
              aria-label="Download image"
              title="Download image"
              onClick={() => void downloadCurrentImage()}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
                <path
                  fill="currentColor"
                  d="M12 3a1 1 0 0 1 1 1v9.6l2.3-2.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L11 13.6V4a1 1 0 0 1 1-1ZM5 19a1 1 0 0 1 1-1h12a1 1 0 1 1 0 2H6a1 1 0 0 1-1-1Z"
                />
              </svg>
            </button>
            <button
              ref={closeButtonRef}
              type="button"
              className="browse-gallery-modal__icon-btn browse-gallery__expand"
              aria-label="Close gallery"
              onClick={handleClose}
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
            // Clicking empty chrome around the stage closes the dialog.
            if (event.target === event.currentTarget) handleClose()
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
            ref={stageRef}
            className={`browse-gallery-modal__stage${zoomActive ? ' is-zooming' : ''}${
              isMobile ? ' browse-gallery-modal__stage--touch' : ''
            }`}
            role="button"
            tabIndex={0}
            aria-label={
              zoomActive
                ? `${dialogLabel}. Zoomed. Move to explore. Click or press Escape to zoom out.`
                : canDesktopZoom
                  ? `${dialogLabel}. Click to zoom.`
                  : dialogLabel
            }
            aria-pressed={zoomActive}
            onClick={onImageClick}
            onPointerDown={(event) => beginSwipeGesture(event, gestureRef, isMobile)}
            onPointerMove={(event) => {
              // While zoomed on desktop, move updates the transform origin.
              if (event.pointerType === 'mouse' && zoomActive && canDesktopZoom) {
                setZoomOrigin(originFromPointer(event.clientX, event.clientY, stageRef.current))
              }
              moveSwipeGesture(event, gestureRef)
            }}
            onPointerUp={(event) =>
              endSwipeGesture(event, gestureRef, {
                canSwipe: !zoomActive && hasMultiple,
                suppressClickRef,
                onSwipe: step,
              })
            }
            onPointerCancel={(event) => cancelSwipeGesture(event, gestureRef)}
            onKeyDown={(event) => {
              if (event.key !== 'Enter' && event.key !== ' ') return
              if (!canDesktopZoom) return
              event.preventDefault()
              if (zoomActive) {
                exitZoom()
                return
              }
              setZoomOrigin({ x: 50, y: 50 })
              setZoomActive(true)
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
                  zoomActive
                    ? {
                        transform: `scale(${GALLERY_ZOOM})`,
                        transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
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
              {images.map((_, index) => (
                <button
                  key={`gallery-dot-${index}`}
                  type="button"
                  role="tab"
                  className={`browse-gallery-modal__dot${
                    index === safeIndex ? ' is-active' : ''
                  }`}
                  aria-label={`Show image ${index + 1}`}
                  aria-selected={index === safeIndex}
                  onClick={() => onActiveIndexChange(index)}
                />
              ))}
            </div>
          ) : null}
          {canDesktopZoom ? (
            <p className="browse-gallery-modal__hint">
              {zoomActive
                ? 'Move to explore · Click or Esc to zoom out'
                : 'Click image to zoom'}
            </p>
          ) : null}
        </footer>
      </div>
    </div>,
    document.body,
  )
}
