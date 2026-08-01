// Listener signature for VideoHeroPause. paused true means show the play affordance.
type PlaybackListener = (paused: boolean) => void

// Module singleton so VideoHeroMedia and VideoHeroPause share one video element.
// Survives Next client navigations until the delayed detach timer removes it.
let heroVideoEl: HTMLVideoElement | null = null
// True after the first frame reveal so remounts skip the fade-in.
let heroVideoRevealed = false
// Guards against scheduling reveal twice while waiting for a frame callback.
let heroVideoRevealPending = false
// Delayed remove timer so quick navigations can reclaim the same node.
let heroVideoDetachTimer: ReturnType<typeof setTimeout> | null = null
// Pause button subscribers. Notified on native play and pause events.
const playbackListeners = new Set<PlaybackListener>()

// Notify all pause button subscribers when playback changes.
function notifyPlayback(paused: boolean) {
  playbackListeners.forEach((listener) => listener(paused))
}

// Bridge native video events into the React pause button state.
function syncPlayback(event: Event) {
  // currentTarget is the shared hero video node registered below.
  const video = event.currentTarget as HTMLVideoElement
  notifyPlayback(video.paused)
}

function detachPlaybackListeners(video: HTMLVideoElement) {
  // Remove before re-attach so registerHeroVideo never doubles listeners.
  video.removeEventListener('pause', syncPlayback)
  video.removeEventListener('play', syncPlayback)
  video.removeEventListener('playing', syncPlayback)
}

function attachPlaybackListeners(video: HTMLVideoElement) {
  detachPlaybackListeners(video)
  video.addEventListener('pause', syncPlayback)
  video.addEventListener('play', syncPlayback)
  video.addEventListener('playing', syncPlayback)
  // Push current paused flag immediately so the button matches reality.
  notifyPlayback(video.paused)
}

export function getHeroVideoElement() {
  // Used by VideoHeroPause to call play or pause on the shared node.
  return heroVideoEl
}

export function getOrCreateHeroVideoElement() {
  // Lazily create the shared video node on first hero mount.
  if (!heroVideoEl) {
    heroVideoEl = document.createElement('video')
  }
  return heroVideoEl
}

export function subscribeHeroVideoPlayback(listener: PlaybackListener) {
  // Fire once with the current state, then keep the subscriber in the set.
  if (heroVideoEl) {
    listener(heroVideoEl.paused)
  }

  playbackListeners.add(listener)
  return () => {
    playbackListeners.delete(listener)
  }
}

export function registerHeroVideo(video: HTMLVideoElement) {
  // Swap listeners when a new hero instance takes over the shared node.
  if (heroVideoEl && heroVideoEl !== video) {
    detachPlaybackListeners(heroVideoEl)
  }

  heroVideoEl = video
  attachPlaybackListeners(video)
}

export function unregisterHeroVideo() {
  if (heroVideoEl) {
    detachPlaybackListeners(heroVideoEl)
  }
  heroVideoEl = null
  // Treat missing video as paused for any remaining subscribers.
  notifyPlayback(true)
}

export function getHeroVideoRevealed() {
  // True after the first frame was shown. Remounts skip the fade-in when set.
  return heroVideoRevealed
}

export function setHeroVideoRevealed(revealed: boolean) {
  // VideoHeroMedia flips this after the first paintable frame.
  heroVideoRevealed = revealed
}

export function getHeroVideoRevealPending() {
  // True while a requestAnimationFrame reveal is already scheduled.
  return heroVideoRevealPending
}

export function setHeroVideoRevealPending(pending: boolean) {
  // Prevents double-scheduling the reveal callback on fast remounts.
  heroVideoRevealPending = pending
}

export function getHeroVideoDetachTimer() {
  // Active delayed destroy timeout, or null when none is scheduled.
  return heroVideoDetachTimer
}

export function setHeroVideoDetachTimer(timer: ReturnType<typeof setTimeout> | null) {
  // VideoHeroMedia stores or clears the delayed destroy timeout here.
  heroVideoDetachTimer = timer
}

export function resetHeroVideoState() {
  // Full teardown after the delayed detach timer removes the node.
  heroVideoEl = null
  heroVideoRevealed = false
  heroVideoRevealPending = false
  heroVideoDetachTimer = null
  // Treat missing video as paused for any remaining subscribers.
  notifyPlayback(true)
}
