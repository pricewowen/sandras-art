'use client'

// Play and pause toggle for the shared hero video element from videoHeroState.
// Local media only. No gateway. Icon state follows subscribeHeroVideoPlayback events.
import { useCallback, useEffect, useState } from 'react'
import { getHeroVideoElement, subscribeHeroVideoPlayback } from '@/components/home/videoHeroState'

// Pause bars shown while the shared video is playing.
function PauseIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className="video-hero__pause-icon"
    >
      <rect x="6" y="5" width="4" height="14" rx="0.75" />
      <rect x="14" y="5" width="4" height="14" rx="0.75" />
    </svg>
  )
}

// Play triangle shown while the shared video is paused.
function PlayIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className="video-hero__pause-icon"
    >
      <path d="M8 5.14v13.72a1 1 0 0 0 1.5.86l10.2-6.86a1 1 0 0 0 0-1.72L9.5 4.28A1 1 0 0 0 8 5.14Z" />
    </svg>
  )
}

export default function VideoHeroPause() {
  // Start paused in UI until the shared video reports a live play event.
  const [paused, setPaused] = useState(true)

  // Shared playback events from videoHeroState drive the play pause icon.
  useEffect(() => subscribeHeroVideoPlayback(setPaused), [])

  const togglePlayback = useCallback(() => {
    // Read the singleton video node. Null when the hero is not mounted.
    const video = getHeroVideoElement()
    if (!video) return

    if (video.paused) {
      // play() can reject when autoplay policies block it. Ignore quietly.
      void video.play()
    } else {
      video.pause()
    }
  }, [])

  return (
    <button
      type="button"
      className="video-hero__pause btn-pill btn-pill--secondary"
      onClick={togglePlayback}
      aria-label={paused ? 'Play background video' : 'Pause background video'}
      // pressed means the video is currently playing.
      aria-pressed={!paused}
    >
      {paused ? <PlayIcon /> : <PauseIcon />}
    </button>
  )
}
