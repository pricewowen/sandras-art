'use client'

import { useCallback, useEffect, useRef, type RefObject } from 'react'

/**
 * Scroll the results panel under the sticky header after a pagination click
 * (same behavior as shop/portfolio / admin listings/works).
 */
export function useScrollResultsOnPageChange(
  resultsTopRef: RefObject<HTMLElement | null>,
  page: number,
  pageStart: number,
  setPage: (page: number) => void,
) {
  const shouldScrollRef = useRef(false)

  const onPageChange = useCallback(
    (nextPage: number) => {
      shouldScrollRef.current = true
      setPage(nextPage)
    },
    [setPage],
  )

  useEffect(() => {
    if (!shouldScrollRef.current) return
    shouldScrollRef.current = false

    let cancelled = false
    const frame = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        if (cancelled) return
        const el = resultsTopRef.current
        if (!el) return

        const header = document.querySelector('.site-header')
        const headerHeight =
          header instanceof HTMLElement ? header.getBoundingClientRect().height : 0
        const top = window.scrollY + el.getBoundingClientRect().top - headerHeight - 16

        window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' })
      })
    })

    return () => {
      cancelled = true
      window.cancelAnimationFrame(frame)
    }
  }, [page, pageStart, resultsTopRef])

  return onPageChange
}
