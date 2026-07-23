'use client'

import { useEffect, useRef } from 'react'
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

// Mounts and reuses a single shared video element for the home hero
interface VideoHeroMediaProps {
  src: string
}

function applyVideoAttributes(video: HTMLVideoElement, src: string) {
  // Background hero must autoplay muted inline without native controls
  video.className = 'video-hero__video'
  if (getHeroVideoRevealed()) {
    video.classList.add('video-hero__video--ready', 'video-hero__video--ready-instant')
  }

  const resolvedSrc = new URL(src, window.location.origin).href
  if (video.src !== resolvedSrc) {
    video.src = src
  }

  video.muted = true
  video.loop = true
  video.playsInline = true
  video.preload = 'auto'
  video.autoplay = true
  video.controls = false
  video.disablePictureInPicture = true
  video.setAttribute('controlsList', 'nodownload noplaybackrate noremoteplayback nofullscreen')
  video.oncontextmenu = (event) => event.preventDefault()
}

function revealVideo(video: HTMLVideoElement) {
  // Fade in the video once the first frame is ready
  if (getHeroVideoRevealed()) return

  setHeroVideoRevealed(true)
  setHeroVideoRevealPending(false)

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  video.classList.add('video-hero__video--ready')
  if (reduceMotion) {
    video.classList.add('video-hero__video--ready-instant')
  }
}

function scheduleReveal(video: HTMLVideoElement) {
  if (getHeroVideoRevealed() || getHeroVideoRevealPending()) return

  setHeroVideoRevealPending(true)

  const runReveal = () => revealVideo(video)

  if ('requestVideoFrameCallback' in video) {
    video.requestVideoFrameCallback(() => runReveal())
    return
  }

  requestAnimationFrame(() => requestAnimationFrame(runReveal))
}

function attachRevealHandler(video: HTMLVideoElement) {
  if (getHeroVideoRevealed()) {
    video.classList.add('video-hero__video--ready', 'video-hero__video--ready-instant')
    return () => {}
  }

  const onPlaying = () => scheduleReveal(video)
  video.addEventListener('playing', onPlaying)

  if (!video.paused && video.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) {
    scheduleReveal(video)
  } else {
    void video.play().catch(() => {})
  }

  return () => {
    video.removeEventListener('playing', onPlaying)
  }
}

export default function VideoHeroMedia({ src }: VideoHeroMediaProps) {
  const hostRef = useRef<HTMLDivElement>(null)

  // Reuse the same video node across navigations then park it on body before teardown
  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    const detachTimer = getHeroVideoDetachTimer()
    if (detachTimer) {
      clearTimeout(detachTimer)
      setHeroVideoDetachTimer(null)
    }

    const video = getOrCreateHeroVideoElement()
    applyVideoAttributes(video, src)
    video.style.cssText = ''
    registerHeroVideo(video)

    if (video.parentElement !== host) {
      host.insertBefore(video, host.firstChild)
    }

    const detachReveal = attachRevealHandler(video)

    return () => {
      detachReveal()
      unregisterHeroVideo()

      video.style.cssText = 'display:none;position:fixed;width:0;height:0;pointer-events:none'
      if (video.parentElement !== document.body) {
        document.body.appendChild(video)
      }

      setHeroVideoDetachTimer(
        setTimeout(() => {
          video.remove()
          resetHeroVideoState()
        }, 500),
      )
    }
  }, [src])

  return (
    <div ref={hostRef} className="video-hero__media" aria-hidden="true">
      <div className="video-hero__shade" />
    </div>
  )
}
