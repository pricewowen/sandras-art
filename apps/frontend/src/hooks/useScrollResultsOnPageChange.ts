'use client'

import { useCallback, useEffect, useRef, type RefObject } from 'react'

import { scheduleScrollResultsUnderHeader } from '@/lib/scrollResultsUnderHeader'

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
    return scheduleScrollResultsUnderHeader(resultsTopRef.current)
  }, [page, pageStart, resultsTopRef])

  return onPageChange
}
