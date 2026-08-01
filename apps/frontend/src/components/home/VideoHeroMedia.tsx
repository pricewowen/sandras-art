'use client'

// Mounts and reuses a single shared video element for the home hero.
// Playback state lives in videoHeroState so pause control and remounts share one element.
// Local public video only. No gateway or blob fetch for the hero loop.
import { useEffect, useRef, useState } from 'react'
import {
  getHeroVideoDetachTimer,
  getHeroVideoRevealed,
  getHeroVideoRevealPending,
  getOrCreateHeroVideoElement,
  registerHeroVideo,
  resetHeroVideoState,
  setHeroVideoDetachTimer,
  setHeroVideoRevealPending,
  setHeroVideoRevealed,
  unregisterHeroVideo,
} from '@/components/home/videoHeroState'
import { MISSING_MEDIA_ALT, MISSING_MEDIA_SRC } from '@/lib/media/placeholders'

interface VideoHeroMediaProps {
  // Relative path under public, resolved against window.location.origin.
  src: string
}

function applyVideoAttributes(video: HTMLVideoElement, src: string) {
  // Background hero must autoplay muted inline without native controls.
  video.className = 'video-hero__video'
  if (getHeroVideoRevealed()) {
    // Remount after a prior reveal skips the fade so the loop looks continuous.
    video.classList.add('video-hero__video--ready', 'video-hero__video--ready-instant')
  }

  // Compare absolute URLs so a relative src rewrite does not restart a playing loop.
  const resolvedSrc = new URL(src, window.location.origin).href
  if (video.src !== resolvedSrc) {
    // Only rewrite src when the absolute URL changed, to avoid restarting playback.
    video.src = src
  }

  // Muted autoplay is required for browsers to allow looping without a user gesture.
  video.muted = true
  video.loop = true
  video.playsInline = true
  video.preload = 'auto'
  video.autoplay = true
  video.controls = false
  video.disablePictureInPicture = true
  video.setAttribute('controlsList', 'nodownload noplaybackrate noremoteplayback nofullscreen')
  // Block the context menu so visitors cannot easily download the hero file.
  video.oncontextmenu = (event) => event.preventDefault()
}

function revealVideo(video: HTMLVideoElement) {
  // Fade in the video once the first frame is ready.
  if (getHeroVideoRevealed()) return

  setHeroVideoRevealed(true)
  setHeroVideoRevealPending(false)

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  video.classList.add('video-hero__video--ready')
  if (reduceMotion) {
    // Skip the CSS transition when the user prefers reduced motion.
    video.classList.add('video-hero__video--ready-instant')
  }
}

function scheduleReveal(video: HTMLVideoElement) {
  // Skip if already shown or another reveal is already waiting on a frame.
  if (getHeroVideoRevealed() || getHeroVideoRevealPending()) return

  setHeroVideoRevealPending(true)

  const runReveal = () => revealVideo(video)

  if ('requestVideoFrameCallback' in video) {
    // Prefer a real decoded frame before showing the element.
    video.requestVideoFrameCallback(() => runReveal())
    return
  }

  // Double rAF approximates first paint when the frame callback API is missing.
  requestAnimationFrame(() => requestAnimationFrame(runReveal))
}

function attachRevealHandler(video: HTMLVideoElement) {
  if (getHeroVideoRevealed()) {
    // Already revealed on a prior visit. Snap to ready without waiting for playing.
    video.classList.add('video-hero__video--ready', 'video-hero__video--ready-instant')
    return () => {}
  }

  const onPlaying = () => scheduleReveal(video)
  video.addEventListener('playing', onPlaying)

  if (!video.paused && video.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) {
    // Already buffering enough frames. Reveal without waiting for another event.
    scheduleReveal(video)
  } else {
    // Autoplay may reject. Reveal still runs when a later playing event fires.
    void video.play().catch(() => {})
  }

  return () => {
    video.removeEventListener('playing', onPlaying)
  }
}

export default function VideoHeroMedia({ src }: VideoHeroMediaProps) {
  // Host div receives the shared video node via insertBefore, not React children.
  const hostRef = useRef<HTMLDivElement>(null)
  // Empty src shows the placeholder immediately without mounting a video.
  const [failed, setFailed] = useState(!src.trim())

  // Reuse the same video node across navigations then park it on body before teardown.
  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    // Empty src skips video creation and shows the missing-media placeholder.
    if (!src.trim()) {
      setFailed(true)
      return
    }

    setFailed(false)

    const detachTimer = getHeroVideoDetachTimer()
    if (detachTimer) {
      // Cancel pending destroy so a quick return to home keeps the same element.
      clearTimeout(detachTimer)
      setHeroVideoDetachTimer(null)
    }

    const video = getOrCreateHeroVideoElement()
    applyVideoAttributes(video, src)
    // Clear the parked hide styles from the previous unmount.
    video.style.cssText = ''
    // Wire play and pause events so VideoHeroPause stays in sync.
    registerHeroVideo(video)

    if (video.parentElement !== host) {
      // Move the parked body video back into the hero host.
      host.insertBefore(video, host.firstChild)
    }

    // Media error (404 or decode failure) swaps to the static missing placeholder.
    const onError = () => setFailed(true)
    video.addEventListener('error', onError)
    const detachReveal = attachRevealHandler(video)

    return () => {
      video.removeEventListener('error', onError)
      detachReveal()
      unregisterHeroVideo()

      // Hide and park on body so playback can resume if the hero remounts soon.
      video.style.cssText = 'display:none;position:fixed;width:0;height:0;pointer-events:none'
      if (video.parentElement !== document.body) {
        document.body.appendChild(video)
      }

      // After 500ms away from home, destroy the node and reset reveal flags.
      setHeroVideoDetachTimer(
        setTimeout(() => {
          video.remove()
          resetHeroVideoState()
        }, 500),
      )
    }
  }, [src])

  return (
    <div
      ref={hostRef}
      className={`video-hero__media${failed ? ' video-hero__media--missing' : ''}`}
      aria-hidden="true"
    >
      {failed ? (
        // Static placeholder when the hero video is missing or fails to load.
        // eslint-disable-next-line @next/next/no-img-element -- decorative full-bleed fallback
        <img
          src={MISSING_MEDIA_SRC}
          alt={MISSING_MEDIA_ALT}
          className="video-hero__fallback"
        />
      ) : null}
      {/* Shade sits above the video for text contrast in VideoHero. */}
      <div className="video-hero__shade" />
    </div>
  )
}
