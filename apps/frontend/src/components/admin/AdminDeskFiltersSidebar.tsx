'use client'

// Sidebar filters for commission and order desk list pages.
// Mobile uses the same bottom filter sheet as shop/portfolio.
// Desktop commits on change. Mobile drafts locally then Show applies to the parent list.
import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from 'react'

import {
  COMMISSION_STATUS_FILTER_OPTIONS,
  CUSTOMER_COMMISSION_STATUS_FILTER_OPTIONS,
  CUSTOMER_ORDER_STATUS_FILTER_OPTIONS,
  DESK_SORT_OPTIONS,
  ORDER_PRICE_CEILING,
  ORDER_PRICE_FLOOR,
  ORDER_PRICE_STEP,
  ORDER_STATUS_FILTER_OPTIONS,
  commissionDeskFiltersActive,
  countActiveCommissionDeskFilters,
  countActiveOrderDeskFilters,
  emptyCommissionDeskFilters,
  emptyOrderDeskFilters,
  orderDeskFiltersActive,
  toggleCommissionStatus,
  toggleOrderStatus,
  type AdminListFilterOption,
  type CommissionDeskFilters,
  type DeskSort,
  type OrderDeskFilters,
} from '@/lib/adminDeskFilters'
import { acquireBodyScrollLock } from '@/lib/bodyScrollLock'
import {
  MOBILE_QUERY,
  SHEET_PEEK_HEIGHT,
  measureSheetMax,
  sheetDragMoved,
  sheetDragOffset,
  sheetShouldExpand,
  type FilterSheetDrag,
} from '@/lib/browse/filterSheet'
import { clampToStep } from '@/lib/clamp'
import { formatPriceWhole } from '@/lib/formatPrice'
import { Input } from '@/components/ui/Input'
import type { CommissionStatusKind } from '@/lib/commissionStatus'
import type { OrderStatusKind } from '@/lib/orderStatus'

type CommissionSidebarProps = {
  mode: 'commissions'
  filters: CommissionDeskFilters
  resultCount: number
  dateBounds?: { min?: string; max?: string }
  // Override admin status chip labels (e.g. customer Submitted vs Needs reply).
  statusOptions?: readonly AdminListFilterOption<CommissionStatusKind>[]
  // Account pages use customer copy and a simpler filter set.
  audience?: 'admin' | 'customer'
  // Live match count for draft filters inside the mobile sheet.
  previewCount?: (draft: CommissionDeskFilters) => number
  // Parent list page owns filter state and in-memory matching.
  onChange: (next: CommissionDeskFilters) => void
  onClear: () => void
}

type OrderSidebarProps = {
  mode: 'orders'
  filters: OrderDeskFilters
  resultCount: number
  dateBounds?: { min?: string; max?: string }
  // Slider range comes from loaded order totals (admin only).
  priceBounds: { min: number; max: number }
  statusOptions?: readonly AdminListFilterOption<OrderStatusKind>[]
  audience?: 'admin' | 'customer'
  previewCount?: (draft: OrderDeskFilters) => number
  onChange: (next: OrderDeskFilters) => void
  onClear: () => void
}

type AdminDeskFiltersSidebarProps = CommissionSidebarProps | OrderSidebarProps

// Snap order total thumbs to the shared desk price step.
function clampPrice(value: number, floor: number, ceiling: number) {
  return clampToStep(value, floor, ceiling, ORDER_PRICE_STEP)
}

// Deep copy so draft edits do not mutate committed parent filter state.
function cloneCommissionFilters(filters: CommissionDeskFilters): CommissionDeskFilters {
  return { ...filters, statuses: [...filters.statuses] }
}

function cloneOrderFilters(filters: OrderDeskFilters): OrderDeskFilters {
  return { ...filters, statuses: [...filters.statuses] }
}

// Renders sort, status checkboxes, date range, and optional price slider.
export default function AdminDeskFiltersSidebar(props: AdminDeskFiltersSidebarProps) {
  const isOrders = props.mode === 'orders'
  // Customer account pages hide admin-only price slider and use customer status labels.
  const isCustomer = props.audience === 'customer'
  const titleId = useId()
  const [isMobile, setIsMobile] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [sheetOffset, setSheetOffset] = useState(800)
  const [isDragging, setIsDragging] = useState(false)
  // Mobile sheet drafts. Desktop writes straight through props.onChange.
  const [commissionDraft, setCommissionDraft] = useState<CommissionDeskFilters>(() =>
    cloneCommissionFilters(
      props.mode === 'commissions' ? props.filters : emptyCommissionDeskFilters(),
    ),
  )
  const [orderDraft, setOrderDraft] = useState<OrderDeskFilters>(() =>
    cloneOrderFilters(props.mode === 'orders' ? props.filters : emptyOrderDeskFilters()),
  )

  // Price bounds clamp to loaded order totals when the parent supplies them.
  const priceFloor = isOrders
    ? Math.max(ORDER_PRICE_FLOOR, props.priceBounds.min)
    : ORDER_PRICE_FLOOR
  const priceCeiling = isOrders
    ? Math.min(ORDER_PRICE_CEILING, props.priceBounds.max)
    : ORDER_PRICE_CEILING

  const [rangeMin, setRangeMin] = useState(
    isOrders ? (props.filters.minPrice ?? priceFloor) : priceFloor,
  )
  const [rangeMax, setRangeMax] = useState(
    isOrders ? (props.filters.maxPrice ?? priceCeiling) : priceCeiling,
  )
  // Debounce desktop price commits so URL or list updates are not per pixel.
  const commitTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const workingRef = useRef(props.filters)
  const expandedRef = useRef(expanded)
  expandedRef.current = expanded
  const dialogRef = useRef<HTMLDivElement>(null)
  const handleRef = useRef<HTMLButtonElement>(null)
  const maxOffsetRef = useRef(400)
  const dragRef = useRef<FilterSheetDrag | null>(null)

  const committedFilters = props.filters
  // Expanded sheet edits draft. Collapsed desktop edits committed filters.
  const draftFilters = isOrders ? orderDraft : commissionDraft
  const working = expanded ? draftFilters : committedFilters

  const active = isOrders
    ? orderDeskFiltersActive(committedFilters as OrderDeskFilters)
    : commissionDeskFiltersActive(committedFilters as CommissionDeskFilters)
  const sheetActive = isOrders
    ? orderDeskFiltersActive(orderDraft)
    : commissionDeskFiltersActive(commissionDraft)

  // Sheet count uses draft preview when parent supplies previewCount.
  const sheetCount = (() => {
    if (!props.previewCount) return props.resultCount
    if (isOrders) return props.previewCount(orderDraft)
    return props.previewCount(commissionDraft)
  })()

  const panelCount = expanded ? sheetCount : props.resultCount
  const nounSingular = isOrders ? 'order' : 'request'
  const nounPlural = isOrders ? 'orders' : 'requests'
  const noun = panelCount === 1 ? nounSingular : nounPlural
  const handleNoun =
    (expanded ? sheetCount : props.resultCount) === 1 ? nounSingular : nounPlural

  // Chip on the mobile handle excludes sort so it reflects constraint filters only.
  const activeChipCount = useMemo(
    () =>
      isOrders
        ? countActiveOrderDeskFilters(committedFilters as OrderDeskFilters, {
            excludeSort: true,
          })
        : countActiveCommissionDeskFilters(committedFilters as CommissionDeskFilters, {
            excludeSort: true,
          }),
    [committedFilters, isOrders],
  )

  function syncLocalFields(next: OrderDeskFilters | CommissionDeskFilters) {
    if (!isOrders) return
    const orderNext = next as OrderDeskFilters
    setRangeMin(orderNext.minPrice ?? priceFloor)
    setRangeMax(orderNext.maxPrice ?? priceCeiling)
  }

  // Measure how far the sheet can travel before it is fully collapsed.
  function measureSheet() {
    const dialog = dialogRef.current
    if (!dialog) return maxOffsetRef.current
    const nextMax = measureSheetMax(dialog, handleRef.current, SHEET_PEEK_HEIGHT)
    maxOffsetRef.current = nextMax
    return nextMax
  }

  useEffect(() => {
    const media = window.matchMedia(MOBILE_QUERY)
    const sync = () => setIsMobile(media.matches)
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    workingRef.current = working
  }, [working])

  // Sync local inputs from committed filters when the sheet is closed.
  useEffect(() => {
    if (expanded) return
    workingRef.current = committedFilters
    syncLocalFields(committedFilters)
  }, [committedFilters, expanded, priceFloor, priceCeiling, isOrders])

  useEffect(() => {
    if (!isOrders || isCustomer) return
    setRangeMin((current) => clampPrice(current, priceFloor, priceCeiling))
    setRangeMax((current) => clampPrice(current, priceFloor, priceCeiling))
  }, [isOrders, isCustomer, priceFloor, priceCeiling])

  useEffect(() => {
    return () => {
      if (commitTimer.current) clearTimeout(commitTimer.current)
    }
  }, [])

  // Lock body scroll while the mobile sheet is expanded.
  useEffect(() => {
    if (!expanded) return
    return acquireBodyScrollLock()
  }, [expanded])

  useLayoutEffect(() => {
    if (!isMobile) return
    const max = measureSheet()
    if (!expanded && !isDragging) setSheetOffset(max)
    if (expanded && !isDragging) setSheetOffset(0)
  }, [isMobile, expanded, isDragging, sheetCount, draftFilters, committedFilters])

  useEffect(() => {
    if (!expanded) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      // Escape discards draft and collapses without applying.
      collapseSheet(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [expanded, committedFilters])

  const minPercent = useMemo(
    () =>
      priceCeiling <= priceFloor
        ? 0
        : ((rangeMin - priceFloor) / (priceCeiling - priceFloor)) * 100,
    [rangeMin, priceFloor, priceCeiling],
  )
  const maxPercent = useMemo(
    () =>
      priceCeiling <= priceFloor
        ? 100
        : ((rangeMax - priceFloor) / (priceCeiling - priceFloor)) * 100,
    [rangeMax, priceFloor, priceCeiling],
  )

  // Sheet mode writes draft. Desktop mode calls parent onChange immediately.
  function commitWorking(next: CommissionDeskFilters | OrderDeskFilters) {
    if (expandedRef.current) {
      if (isOrders) {
        const orderNext = cloneOrderFilters(next as OrderDeskFilters)
        setOrderDraft(orderNext)
        workingRef.current = orderNext
      } else {
        const commissionNext = cloneCommissionFilters(next as CommissionDeskFilters)
        setCommissionDraft(commissionNext)
        workingRef.current = commissionNext
      }
      return
    }
    props.onChange(next as never)
  }

  // Full range clears minPrice and maxPrice so the filter is inactive.
  function schedulePriceCommit(nextMin: number, nextMax: number) {
    if (!isOrders) return
    const apply = () => {
      const current = workingRef.current as OrderDeskFilters
      const atFloor = nextMin <= priceFloor
      const atCeil = nextMax >= priceCeiling
      commitWorking({
        ...current,
        minPrice: atFloor && atCeil ? undefined : nextMin,
        maxPrice: atFloor && atCeil ? undefined : nextMax,
      })
    }
    if (expandedRef.current) {
      apply()
      return
    }
    if (commitTimer.current) clearTimeout(commitTimer.current)
    commitTimer.current = setTimeout(apply, 180)
  }

  // Keep From and To ordered when either date field changes.
  function setDateFrom(value: string) {
    const nextFrom = value || undefined
    let nextTo = working.dateTo
    if (nextFrom && nextTo && nextTo < nextFrom) nextTo = nextFrom
    commitWorking({ ...working, dateFrom: nextFrom, dateTo: nextTo })
  }

  function setDateTo(value: string) {
    const nextTo = value || undefined
    let nextFrom = working.dateFrom
    if (nextTo && nextFrom && nextFrom > nextTo) nextFrom = nextTo
    commitWorking({ ...working, dateFrom: nextFrom, dateTo: nextTo })
  }

  // Flush pending price debounce into draft before Show applies filters.
  function flushDraftFromLocalFields(): CommissionDeskFilters | OrderDeskFilters {
    if (commitTimer.current) {
      clearTimeout(commitTimer.current)
      commitTimer.current = null
    }

    let next = isOrders
      ? cloneOrderFilters(workingRef.current as OrderDeskFilters)
      : cloneCommissionFilters(workingRef.current as CommissionDeskFilters)

    if (isOrders) {
      const atFloor = rangeMin <= priceFloor
      const atCeil = rangeMax >= priceCeiling
      next = {
        ...(next as OrderDeskFilters),
        minPrice: atFloor && atCeil ? undefined : rangeMin,
        maxPrice: atFloor && atCeil ? undefined : rangeMax,
      }
      setOrderDraft(next as OrderDeskFilters)
    } else {
      setCommissionDraft(next as CommissionDeskFilters)
    }

    workingRef.current = next
    return next
  }

  // Open sheet by cloning committed filters into draft.
  function expandSheet() {
    if (commitTimer.current) {
      clearTimeout(commitTimer.current)
      commitTimer.current = null
    }
    if (isOrders) {
      const next = cloneOrderFilters(props.filters)
      setOrderDraft(next)
      syncLocalFields(next)
      workingRef.current = next
    } else {
      const next = cloneCommissionFilters(props.filters)
      setCommissionDraft(next)
      workingRef.current = next
    }
    setExpanded(true)
    setSheetOffset(0)
  }

  // apply true commits draft to parent. apply false discards and restores local fields.
  function collapseSheet(apply: boolean) {
    if (apply) {
      props.onChange(flushDraftFromLocalFields() as never)
    } else {
      if (commitTimer.current) {
        clearTimeout(commitTimer.current)
        commitTimer.current = null
      }
      syncLocalFields(committedFilters)
    }
    setExpanded(false)
    setSheetOffset(measureSheet())
  }

  // Clear resets draft and parent filters then collapses the sheet.
  function clearSheet() {
    if (commitTimer.current) {
      clearTimeout(commitTimer.current)
      commitTimer.current = null
    }
    const cleared = isOrders ? emptyOrderDeskFilters() : emptyCommissionDeskFilters()
    if (isOrders) {
      setOrderDraft(cleared as OrderDeskFilters)
      syncLocalFields(cleared)
    } else {
      setCommissionDraft(cleared as CommissionDeskFilters)
    }
    workingRef.current = cleared
    props.onChange(cleared as never)
    setExpanded(false)
    setSheetOffset(measureSheet())
  }

  function clearDesktopFilters() {
    if (commitTimer.current) {
      clearTimeout(commitTimer.current)
      commitTimer.current = null
    }
    const cleared = isOrders ? emptyOrderDeskFilters() : emptyCommissionDeskFilters()
    if (isOrders) {
      setOrderDraft(cleared as OrderDeskFilters)
      syncLocalFields(cleared)
    } else {
      setCommissionDraft(cleared as CommissionDeskFilters)
    }
    workingRef.current = cleared
    props.onClear()
  }

  // Pointer drag on the handle expands, collapses, or toggles on tap.
  function onHandlePointerDown(event: ReactPointerEvent<HTMLButtonElement>) {
    if (event.button !== 0) return
    const max = measureSheet()
    dragRef.current = {
      pointerId: event.pointerId,
      startY: event.clientY,
      startOffset: expanded ? 0 : max,
      moved: false,
    }
    event.currentTarget.setPointerCapture(event.pointerId)
    setIsDragging(true)
  }

  function onHandlePointerMove(event: ReactPointerEvent<HTMLButtonElement>) {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    const max = maxOffsetRef.current
    const dy = event.clientY - drag.startY
    if (sheetDragMoved(dy)) drag.moved = true
    setSheetOffset(sheetDragOffset(drag.startOffset, event.clientY, drag.startY, max))
  }

  function onHandlePointerUp(event: ReactPointerEvent<HTMLButtonElement>) {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    const max = maxOffsetRef.current
    const dy = event.clientY - drag.startY
    const current = sheetDragOffset(drag.startOffset, event.clientY, drag.startY, max)
    const moved = drag.moved
    dragRef.current = null
    setIsDragging(false)

    if (!moved) {
      if (expanded) collapseSheet(false)
      else expandSheet()
      return
    }

    if (sheetShouldExpand(current, max, dy)) {
      if (!expanded) expandSheet()
      else setSheetOffset(0)
    } else if (expanded) {
      collapseSheet(false)
    } else {
      setSheetOffset(max)
    }
  }

  const currentSort: DeskSort = working.sort === 'oldest' ? 'oldest' : 'newest'
  const idPrefix = isOrders ? 'orders' : 'requests'
  // Status chips use customer copy on account pages when statusOptions is omitted.
  const orderStatusOptions =
    props.mode === 'orders'
      ? (props.statusOptions ??
        (isCustomer ? CUSTOMER_ORDER_STATUS_FILTER_OPTIONS : ORDER_STATUS_FILTER_OPTIONS))
      : ORDER_STATUS_FILTER_OPTIONS
  const commissionStatusOptions =
    props.mode === 'commissions'
      ? (props.statusOptions ??
        (isCustomer
          ? CUSTOMER_COMMISSION_STATUS_FILTER_OPTIONS
          : COMMISSION_STATUS_FILTER_OPTIONS))
      : COMMISSION_STATUS_FILTER_OPTIONS
  // Customer pages label the date section by ordered or submitted.
  const dateHeading = isCustomer
    ? isOrders
      ? 'Date ordered'
      : 'Date submitted'
    : 'Date received'

  // Shared panel body for desktop sidebar and mobile sheet scroll area.
  const panel = (
    <div className="browse-sidebar__panel">
      <div className="browse-sidebar__header">
        <h2 className="browse-sidebar__title" id={isMobile ? titleId : undefined}>
          Filters
        </h2>
        <p className="browse-sidebar__count">
          {panelCount} {noun}
        </p>
      </div>

      <div className="browse-sidebar__section">
        <Input
          label={isOrders ? 'Order Search' : 'Request Search'}
          name={`${idPrefix}-query`}
          id={`${idPrefix}-query`}
          value={working.query}
          placeholder={
            isOrders
              ? 'Name, email, piece, or order number'
              : 'Name, email, or request number'
          }
          onChange={(event) =>
            commitWorking({ ...working, query: event.target.value })
          }
        />
      </div>

      <div className="browse-sidebar__sort">
        <label className="browse-sidebar__heading" htmlFor={`${idPrefix}-sort`}>
          Sort
        </label>
        <select
          id={`${idPrefix}-sort`}
          className="browse-sidebar__select"
          value={currentSort}
          onChange={(event) => {
            const sort = event.target.value as DeskSort
            commitWorking({ ...working, sort })
          }}
        >
          {DESK_SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <section
        className="browse-sidebar__section"
        aria-labelledby={`${idPrefix}-filter-status`}
      >
        <h3 id={`${idPrefix}-filter-status`} className="browse-sidebar__heading">
          Status
        </h3>
        <ul className="browse-sidebar__options">
          {isOrders
            ? orderStatusOptions.map((option) => (
                <li key={option.value}>
                  <label className="browse-sidebar__option">
                    <input
                      type="checkbox"
                      checked={(working as OrderDeskFilters).statuses.includes(option.value)}
                      onChange={() =>
                        commitWorking(
                          toggleOrderStatus(working as OrderDeskFilters, option.value),
                        )
                      }
                    />
                    <span>{option.label}</span>
                  </label>
                </li>
              ))
            : commissionStatusOptions.map((option) => (
                <li key={option.value}>
                  <label className="browse-sidebar__option">
                    <input
                      type="checkbox"
                      checked={(working as CommissionDeskFilters).statuses.includes(
                        option.value,
                      )}
                      onChange={() =>
                        commitWorking(
                          toggleCommissionStatus(
                            working as CommissionDeskFilters,
                            option.value,
                          ),
                        )
                      }
                    />
                    <span>{option.label}</span>
                  </label>
                </li>
              ))}
        </ul>
      </section>

      <section
        className="browse-sidebar__section"
        aria-labelledby={`${idPrefix}-filter-date`}
      >
        <h3 id={`${idPrefix}-filter-date`} className="browse-sidebar__heading">
          {dateHeading}
        </h3>
        <div className="browse-sidebar__date-range">
          <label
            className="browse-sidebar__date-field"
            htmlFor={`${idPrefix}-date-from`}
          >
            <span className="browse-sidebar__date-label">From</span>
            <input
              id={`${idPrefix}-date-from`}
              className="browse-sidebar__date-input"
              type="date"
              value={working.dateFrom ?? ''}
              min={props.dateBounds?.min}
              max={working.dateTo ?? props.dateBounds?.max}
              onChange={(event) => setDateFrom(event.target.value)}
            />
          </label>
          <label
            className="browse-sidebar__date-field"
            htmlFor={`${idPrefix}-date-to`}
          >
            <span className="browse-sidebar__date-label">To</span>
            <input
              id={`${idPrefix}-date-to`}
              className="browse-sidebar__date-input"
              type="date"
              value={working.dateTo ?? ''}
              min={working.dateFrom ?? props.dateBounds?.min}
              max={props.dateBounds?.max}
              onChange={(event) => setDateTo(event.target.value)}
            />
          </label>
        </div>
      </section>

      {isOrders && !isCustomer ? (
        // Admin order desk only. CAD total range uses formatPriceWhole labels.
        <section
          className="browse-sidebar__section"
          aria-labelledby={`${idPrefix}-filter-price`}
        >
          <h3 id={`${idPrefix}-filter-price`} className="browse-sidebar__heading">
            Order total
          </h3>
          <p className="browse-sidebar__price-current">
            {formatPriceWhole(rangeMin)} to {formatPriceWhole(rangeMax)}
            {rangeMax >= priceCeiling ? '+' : ''}
          </p>
          <div
            className="browse-price-slider"
            style={
              {
                '--browse-price-min': `${minPercent}%`,
                '--browse-price-max': `${maxPercent}%`,
              } as CSSProperties
            }
          >
            <div className="browse-price-slider__track" aria-hidden />
            <div className="browse-price-slider__range" aria-hidden />
            <label className="sr-only" htmlFor={`${idPrefix}-price-min`}>
              Minimum order total
            </label>
            <input
              id={`${idPrefix}-price-min`}
              className="browse-price-slider__input browse-price-slider__input--min"
              type="range"
              min={priceFloor}
              max={priceCeiling}
              step={ORDER_PRICE_STEP}
              value={rangeMin}
              aria-valuetext={formatPriceWhole(rangeMin)}
              onChange={(event) => {
                const nextMin = clampPrice(
                  Math.min(Number(event.target.value), rangeMax - ORDER_PRICE_STEP),
                  priceFloor,
                  priceCeiling,
                )
                setRangeMin(nextMin)
                schedulePriceCommit(nextMin, rangeMax)
              }}
            />
            <label className="sr-only" htmlFor={`${idPrefix}-price-max`}>
              Maximum order total
            </label>
            <input
              id={`${idPrefix}-price-max`}
              className="browse-price-slider__input browse-price-slider__input--max"
              type="range"
              min={priceFloor}
              max={priceCeiling}
              step={ORDER_PRICE_STEP}
              value={rangeMax}
              aria-valuetext={formatPriceWhole(rangeMax)}
              onChange={(event) => {
                const nextMax = clampPrice(
                  Math.max(Number(event.target.value), rangeMin + ORDER_PRICE_STEP),
                  priceFloor,
                  priceCeiling,
                )
                setRangeMax(nextMax)
                schedulePriceCommit(rangeMin, nextMax)
              }}
            />
          </div>
        </section>
      ) : null}

      {!isMobile && active ? (
        <div className="browse-sidebar__footer">
          <button type="button" className="browse-sidebar__clear" onClick={clearDesktopFilters}>
            Clear all filters
          </button>
        </div>
      ) : null}
    </div>
  )

  return (
    <aside
      className="browse-sidebar"
      aria-label={isOrders ? 'Order filters' : 'Request filters'}
    >
      {!isMobile ? (
        <div className="browse-sidebar__body browse-sidebar__body--desktop">{panel}</div>
      ) : null}

      {isMobile ? (
        <div
          className={`browse-filter-sheet${expanded ? ' browse-filter-sheet--expanded' : ''}${
            isDragging ? ' browse-filter-sheet--dragging' : ''
          }`}
          id={`${idPrefix}-filter-sheet`}
        >
          <button
            type="button"
            className="browse-filter-sheet__backdrop"
            aria-label="Close filters"
            tabIndex={expanded ? 0 : -1}
            onClick={() => collapseSheet(false)}
          />
          <div
            ref={dialogRef}
            className="browse-filter-sheet__dialog"
            role="dialog"
            aria-modal={expanded}
            aria-labelledby={titleId}
            style={{ transform: `translate3d(-50%, ${sheetOffset}px, 0)` }}
          >
            <button
              type="button"
              ref={handleRef}
              className="browse-filter-sheet__handle"
              aria-expanded={expanded}
              aria-controls={`${idPrefix}-filter-sheet-body`}
              aria-label={expanded ? 'Filters, collapse' : 'Filters, expand'}
              onPointerDown={onHandlePointerDown}
              onPointerMove={onHandlePointerMove}
              onPointerUp={onHandlePointerUp}
              onPointerCancel={onHandlePointerUp}
            >
              <span className="browse-filter-sheet__grab" aria-hidden />
              <span className="browse-filter-sheet__handle-row">
                <span className="browse-filter-sheet__handle-leading">
                  <span className="browse-filter-sheet__handle-label">Filters</span>
                  {activeChipCount > 0 ? (
                    <span className="browse-filter-sheet__handle-count">{activeChipCount}</span>
                  ) : null}
                </span>
                <span className="browse-filter-sheet__handle-trailing">
                  <span className="browse-filter-sheet__handle-pieces">
                    {expanded ? sheetCount : props.resultCount} {handleNoun}
                  </span>
                </span>
              </span>
            </button>

            <div
              className="browse-filter-sheet__body"
              id={`${idPrefix}-filter-sheet-body`}
            >
              <div className="browse-filter-sheet__scroll">{panel}</div>
              <div className="browse-filter-sheet__footer">
                <button
                  type="button"
                  className="browse-sidebar__clear browse-filter-sheet__clear-link"
                  onClick={clearSheet}
                  disabled={!sheetActive && !active}
                >
                  Clear all
                </button>
                <button
                  type="button"
                  className="btn-pill btn-pill--primary browse-filter-sheet__apply"
                  onClick={() => collapseSheet(true)}
                >
                  Show {sheetCount} {sheetCount === 1 ? nounSingular : nounPlural}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </aside>
  )
}
