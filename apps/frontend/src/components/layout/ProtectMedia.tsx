'use client'

// Site-wide guard that blocks drag and right-click save on images and videos.
// Mounted once from root layout. Complements the /api/download-image allowlist proxy
// used by intentional Save As buttons. This does not replace that allowlist.
import { useEffect } from 'react'

// Only direct img and video nodes are protected. Parent links still navigate.
function isProtectedMedia(target: EventTarget | null): boolean {
  return target instanceof HTMLImageElement || target instanceof HTMLVideoElement
}

/**
 * Soft media save guard mounted from the root layout.
 * Blocks drag and right-click save on images and videos. Links wrapping media still click through.
 * Not a DRM wall. Determined users can still save through other browser tools.
 */
export default function ProtectMedia() {
  // Document listeners soft-block save and drag on media without changing link navigation.
  useEffect(() => {
    const onContextMenu = (event: MouseEvent) => {
      if (isProtectedMedia(event.target)) event.preventDefault()
    }

    const onDragStart = (event: DragEvent) => {
      if (isProtectedMedia(event.target)) event.preventDefault()
    }

    document.addEventListener('contextmenu', onContextMenu)
    document.addEventListener('dragstart', onDragStart)

    return () => {
      document.removeEventListener('contextmenu', onContextMenu)
      document.removeEventListener('dragstart', onDragStart)
    }
  }, [])

  // No DOM node. Listeners alone do the work.
  return null
}
