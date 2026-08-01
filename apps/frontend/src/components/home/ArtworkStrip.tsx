'use client'

// Horizontal carousel of mapped UiArtwork cards for home and detail pages.
// Cards already carry listingType. detailPath overrides the href base when set.
import { useCallback, useEffect, useMemo, useRef } from 'react'
import ArtworkCard from '@/components/artwork/ArtworkCard'
import ScrollReveal from '@/components/ui/ScrollReveal'
import type { UiArtwork } from '@/types/artwork'

interface ArtworkStripProps {
  // Already mapped UiArtwork[] from getArtworks then mapArtworksToUi, or a related fetch.
  artworks: UiArtwork[]
  title: string
  // Base path for ArtworkCard links, usually /shop or /portfolio.
  detailPath?: string
}

// Three copies keep infinite scroll from hitting a hard edge.
const LOOP_COPIES = 3
// Auto-advance interval while the strip is idle.
const AUTO_SCROLL_MS = 2000
// How long user interaction pauses autoplay before it resumes.
const USER_IDLE_MS = 5000
// Fallback when scrollend is missing after a smooth scrollBy.
const SCROLL_END_FALLBACK_MS = 450

// True when pointer or focus has left the strip container entirely.
function hasLeftContainer(
  container: HTMLElement,
  relatedTarget: EventTarget | null,
) {
  // No related target means focus left the document or went to a non-node.
  if (!relatedTarget || !(relatedTarget instanceof Node)) {
    return true
  }

  return !container.contains(relatedTarget)
}

export default function ArtworkStrip({
  artworks,
  title,
  detailPath = '/shop',
}: ArtworkStripProps) {
  const scrollerRef = useRef<HTMLUListElement>(null)
  // Pixel width of one full artwork set, used for loop jumps.
  const setWidthRef = useRef(0)
  // True while we programmatically rewrite scrollLeft so normalize ignores it.
  const isAdjustingRef = useRef(false)
  // True during smooth scrollBy until scrollend or the fallback timer.
  const isSmoothScrollingRef = useRef(false)
  // True while pointer or keyboard focus is inside the strip chrome.
  const hoverPausedRef = useRef(false)
  // Non-null while a recent swipe, drag, or button click is still cooling down.
  const interactionResumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  )
  // Fallback timer that clears isSmoothScrollingRef when scrollend never fires.
  const scrollEndTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  // Last pointer position so autoplay can detect hover without relying on enter alone.
  const pointerRef = useRef<{ x: number; y: number } | null>(null)

  // Three copies of the same list so scroll can jump between sets without a hard edge.
  const loopedItems = useMemo(
    () =>
      Array.from({ length: LOOP_COPIES }, (_, setIndex) =>
        artworks.map((artwork, itemIndex) => ({
          artwork,
          setIndex,
          itemIndex,
          // Key includes setIndex so React keeps three distinct card instances.
          key: `${artwork.id}-${setIndex}-${itemIndex}`,
        })),
      ).flat(),
    [artworks],
  )

  // Measure one full set width from DOM offsets for infinite scroll math.
  const measureSetWidth = useCallback(() => {
    const el = scrollerRef.current
    if (!el || artworks.length === 0) return 0

    const items = el.querySelectorAll<HTMLElement>('.artwork-strip__item')
    // Need at least two full sets in the DOM before the second-set offset is trustworthy.
    if (items.length < artworks.length * 2) return 0

    // Distance from first card of set 0 to first card of set 1 equals one set width.
    return items[artworks.length].offsetLeft - items[0].offsetLeft
  }, [artworks.length])

  // One card width plus gap. Used by previous and next buttons and autoplay.
  const getCardStep = useCallback(() => {
    const el = scrollerRef.current
    if (!el) return 0

    const firstItem = el.querySelector<HTMLElement>('.artwork-strip__item')
    if (!firstItem) return 0

    // Prefer columnGap, then gap, then a 16px fallback matching the strip CSS.
    const gap =
      Number.parseFloat(getComputedStyle(el).columnGap || getComputedStyle(el).gap) || 16

    return firstItem.offsetWidth + gap
  }, [])

  // Instant scroll without snap animation so loop jumps stay invisible.
  const jumpScroll = useCallback((nextLeft: number) => {
    const el = scrollerRef.current
    if (!el) return

    isAdjustingRef.current = true
    const previousSnap = el.style.scrollSnapType
    const previousBehavior = el.style.scrollBehavior

    // Disable snap and smooth behavior so the jump does not animate or bounce.
    el.style.scrollSnapType = 'none'
    el.style.scrollBehavior = 'auto'
    el.scrollLeft = nextLeft
    el.style.scrollBehavior = previousBehavior
    el.style.scrollSnapType = previousSnap || ''
    isAdjustingRef.current = false
  }, [])

  // Start in the middle copy. Jump by one set width when scroll enters the outer copies.
  const normalizeScroll = useCallback(() => {
    const el = scrollerRef.current
    const setWidth = setWidthRef.current
    if (!el || !setWidth || isAdjustingRef.current) return

    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth)
    // Half a set in from the left edge of the middle copy.
    const leftEdge = setWidth * 0.5
    // Halfway into the third copy, capped so we never jump past maxScroll.
    const rightEdge = Math.min(setWidth * 2.5, maxScroll - 1)

    // Near the start of the first copy, or left of the middle-copy guard, jump forward one set.
    if (el.scrollLeft <= 2 || el.scrollLeft < leftEdge) {
      jumpScroll(el.scrollLeft + setWidth)
      return
    }

    // Past the right guard, jump back one set so the third copy never becomes a dead end.
    if (el.scrollLeft >= rightEdge) {
      jumpScroll(el.scrollLeft - setWidth)
    }
  }, [jumpScroll])

  // Park the scroller on the middle copy after mount and resize.
  const scrollToMiddleSet = useCallback(() => {
    const el = scrollerRef.current
    const setWidth = measureSetWidth()
    if (!el || !setWidth) return

    setWidthRef.current = setWidth
    // scrollLeft equal to one set width lands on the start of the middle copy.
    jumpScroll(setWidth)
  }, [measureSetWidth, jumpScroll])

  // After smooth scroll, wait then run normalize so loop edges stay seamless.
  const scheduleNormalizeAfterScroll = useCallback(() => {
    if (scrollEndTimerRef.current) {
      clearTimeout(scrollEndTimerRef.current)
    }

    scrollEndTimerRef.current = setTimeout(() => {
      scrollEndTimerRef.current = null
      isSmoothScrollingRef.current = false
      normalizeScroll()
    }, SCROLL_END_FALLBACK_MS)
  }, [normalizeScroll])

  // Move by one card. Smooth path waits for scrollend. Instant path normalizes next frame.
  const scrollByCard = useCallback(
    (direction: -1 | 1, behavior: ScrollBehavior = 'smooth') => {
      const el = scrollerRef.current
      const step = getCardStep()
      if (!el || !step) return

      isSmoothScrollingRef.current = behavior === 'smooth'
      el.scrollBy({ left: direction * step, behavior })

      if (behavior === 'smooth') {
        scheduleNormalizeAfterScroll()
      } else {
        requestAnimationFrame(() => normalizeScroll())
      }
    },
    [getCardStep, normalizeScroll, scheduleNormalizeAfterScroll],
  )

  // Hit-test the last known pointer against strip controls so autoplay pauses under the cursor.
  const isPointerOverStrip = useCallback(() => {
    const scroller = scrollerRef.current
    const pointer = pointerRef.current
    if (!scroller || !pointer) return false

    const hit = document.elementFromPoint(pointer.x, pointer.y)
    if (!hit) return false

    return Boolean(
      hit.closest('.artwork-strip__item, .artwork-strip__btn, .artwork-strip__scroller'),
    )
  }, [])

  // Arm a timer. While it is non-null, autoplay stays paused.
  const pauseForUserInteraction = useCallback(() => {
    if (interactionResumeTimerRef.current) {
      clearTimeout(interactionResumeTimerRef.current)
    }

    interactionResumeTimerRef.current = setTimeout(() => {
      // Clearing the ref is what lets shouldPauseAutoScroll resume autoplay.
      interactionResumeTimerRef.current = null
    }, USER_IDLE_MS)
  }, [])

  // Recent interaction is still cooling down when the idle timer ref is set.
  const isInteractionPaused = useCallback(() => {
    return interactionResumeTimerRef.current !== null
  }, [])

  // Any of hover, recent interaction, or pointer-over-strip blocks the autoplay tick.
  const shouldPauseAutoScroll = useCallback(() => {
    return hoverPausedRef.current || isInteractionPaused() || isPointerOverStrip()
  }, [isInteractionPaused, isPointerOverStrip])

  useEffect(() => {
    const el = scrollerRef.current
    if (!el) return

    // Recenter on the middle set when layout or item count changes.
    const init = () => scrollToMiddleSet()
    init()

    const resizeObserver = new ResizeObserver(init)
    resizeObserver.observe(el)
    window.addEventListener('resize', init)

    return () => {
      resizeObserver.disconnect()
      window.removeEventListener('resize', init)
    }
  }, [scrollToMiddleSet, loopedItems])

  useEffect(() => {
    // Track pointer globally so isPointerOverStrip works during autoplay ticks.
    const onPointerMove = (event: PointerEvent) => {
      pointerRef.current = { x: event.clientX, y: event.clientY }
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    return () => window.removeEventListener('pointermove', onPointerMove)
  }, [])

  useEffect(() => {
    const el = scrollerRef.current
    if (!el) return

    const onScroll = () => {
      // Ignore programmatic jumps and in-flight smooth scrolls.
      if (isAdjustingRef.current || isSmoothScrollingRef.current) return
      // User swipe or drag. Wait before autoplay continues.
      pauseForUserInteraction()
      normalizeScroll()
    }

    const onScrollEnd = () => {
      // Preferred path on browsers that fire scrollend after smooth scrollBy.
      isSmoothScrollingRef.current = false
      if (scrollEndTimerRef.current) {
        clearTimeout(scrollEndTimerRef.current)
        scrollEndTimerRef.current = null
      }
      normalizeScroll()
    }

    el.addEventListener('scroll', onScroll, { passive: true })
    el.addEventListener('scrollend', onScrollEnd)

    return () => {
      el.removeEventListener('scroll', onScroll)
      el.removeEventListener('scrollend', onScrollEnd)
      if (scrollEndTimerRef.current) {
        clearTimeout(scrollEndTimerRef.current)
      }
    }
  }, [normalizeScroll, loopedItems, pauseForUserInteraction])

  useEffect(() => {
    if (artworks.length === 0) return

    // Auto-advance one card unless hover, recent user move, or mid-scroll.
    const id = window.setInterval(() => {
      if (
        shouldPauseAutoScroll() ||
        isAdjustingRef.current ||
        isSmoothScrollingRef.current
      ) {
        return
      }
      scrollByCard(1, 'smooth')
    }, AUTO_SCROLL_MS)

    return () => window.clearInterval(id)
  }, [artworks.length, scrollByCard, shouldPauseAutoScroll])

  useEffect(() => {
    return () => {
      // Clear the idle timer on unmount so it cannot fire into a dead strip.
      if (interactionResumeTimerRef.current) {
        clearTimeout(interactionResumeTimerRef.current)
      }
    }
  }, [])

  // Previous and next buttons pause autoplay briefly then scroll one card.
  const handleManualScroll = (direction: -1 | 1) => {
    pauseForUserInteraction()
    scrollByCard(direction, 'smooth')
  }

  return (
    <div
      className="artwork-strip"
      onPointerEnter={() => {
        hoverPausedRef.current = true
      }}
      onPointerLeave={(event) => {
        // Ignore leave events that only move between child controls.
        if (hasLeftContainer(event.currentTarget, event.relatedTarget)) {
          hoverPausedRef.current = false
        }
      }}
      onFocusCapture={() => {
        // Keyboard focus inside the strip also pauses autoplay.
        hoverPausedRef.current = true
      }}
      onBlurCapture={(event) => {
        if (hasLeftContainer(event.currentTarget, event.relatedTarget)) {
          hoverPausedRef.current = false
        }
      }}
    >
      <ScrollReveal variant="fade-up">
        <div className="artwork-strip__header">
          <h2 className="artwork-strip__title font-display">{title}</h2>
          <div
            className="artwork-strip__controls"
            role="group"
            aria-label={`${title} carousel controls`}
          >
            <button
              type="button"
              className="artwork-strip__btn btn-pill btn-pill--secondary"
              aria-label={`Show previous ${title} item`}
              onClick={() => handleManualScroll(-1)}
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
              className="artwork-strip__btn btn-pill btn-pill--secondary"
              aria-label={`Show next ${title} item`}
              onClick={() => handleManualScroll(1)}
            >
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
                <path
                  fill="currentColor"
                  d="M9.3 5.3a1 1 0 0 1 1.4 0l6 6a1 1 0 0 1 0 1.4l-6 6a1 1 0 1 1-1.4-1.4l5.3-5.3-5.3-5.3a1 1 0 0 1 0-1.4Z"
                />
              </svg>
            </button>
          </div>
        </div>
      </ScrollReveal>

      <ScrollReveal variant="fade-up" delay={120}>
        <div className="artwork-strip__row">
          <ul
            ref={scrollerRef}
            className="artwork-strip__scroller"
            aria-label={`${title} artworks`}
          >
            {/* Each card gets one mapped UiArtwork. detailPath picks shop or portfolio href. */}
            {loopedItems.map(({ artwork, key, setIndex, itemIndex }) => (
              <li key={key} className="artwork-strip__item">
                <ArtworkCard
                  artwork={artwork}
                  detailPath={detailPath}
                  // Middle loop copy is the visible band. Prioritize its first tiles.
                  priority={setIndex === 1 && itemIndex < 4}
                />
              </li>
            ))}
          </ul>
        </div>
      </ScrollReveal>
    </div>
  )
}
