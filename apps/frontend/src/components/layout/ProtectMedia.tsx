'use client'

import { useEffect } from 'react'

function isProtectedMedia(target: EventTarget | null): boolean {
  return target instanceof HTMLImageElement || target instanceof HTMLVideoElement
}

/** Blocks drag and right-click save on images/videos. Links wrapping media still click through. */
export default function ProtectMedia() {
  // Document listeners soft-block save/drag on media without changing link navigation.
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

  return null
}
