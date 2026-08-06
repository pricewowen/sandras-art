'use client'

// Shared filter sidebar for admin commission and order desks.
// Filters run client-side against the already-loaded list. Sort alone is not an active chip.

// Sidebar filters for commission and order desk lists. Matching is client-side only,
// against the list AdminDeskListPage already loaded from the gateway. onChange just commits
// filter drafts, it never re-fetches. Mobile uses the shop/portfolio filter sheet pattern.
import { useCallback, useEffect, useId, useMemo, useRef, useState, type CSSProperties } from 'react'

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
} from '@/lib/admin'
import { clampToStep } from '@/lib/ui'
import { formatPriceWhole } from '@/lib/format'
import { Input } from '@/components/ui/Input'
import { Placeholders } from '@/lib/copy/placeholders'
import AdminDeskFilterSection from '@/components/admin/AdminDeskFilterSection'
import FilterSidebarShell from '@/components/filters/FilterSidebarShell'
import { useFilterSheet } from '@/hooks/useFilterSheet'
import type { CommissionStatusKind } from '@/lib/status'
import type { OrderStatusKind } from '@/lib/status'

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
  // Parent list page owns filter state and client-side in-memory matching.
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

// Same shallow clone as cloneCommissionFilters, kept as its own function since the two filter shapes differ.
function cloneOrderFilters(filters: OrderDeskFilters): OrderDeskFilters {
  return { ...filters, statuses: [...filters.statuses] }
}

// Renders sort, status checkboxes, date range, and optional price slider.
export default function AdminDeskFiltersSidebar(props: AdminDeskFiltersSidebarProps) {
  const isOrders = props.mode === 'orders'
  // Customer account pages hide admin-only price slider and use customer status labels.
  const isCustomer = props.audience === 'customer'
  const titleId = useId()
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

  const committedFilters = props.filters
  // Expanded sheet edits draft. Collapsed desktop edits committed filters.
  const draftFilters = isOrders ? orderDraft : commissionDraft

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

  const syncLocalFields = useCallback((next: OrderDeskFilters | CommissionDeskFilters) => {
    if (!isOrders) return
    const orderNext = next as OrderDeskFilters
    setRangeMin(orderNext.minPrice ?? priceFloor)
    setRangeMax(orderNext.maxPrice ?? priceCeiling)
  }, [isOrders, priceFloor, priceCeiling])

  // Mobile sheet mechanics (mobile detection, expand/collapse, drag) live in the shared hook.
  // Draft cloning and commit logic here stay specific to the commission/order desk filters.
  const {
    isMobile,
    expanded,
    setExpanded,
    sheetOffset,
    setSheetOffset,
    isDragging,
    dialogRef,
    handleRef,
    measureSheet,
    collapseSheet,
    onHandlePointerDown,
    onHandlePointerMove,
    onHandlePointerUp,
  } = useFilterSheet({
    onExpand: () => {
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
    },
    onCollapse: (apply) => {
      if (apply) {
        props.onChange(flushDraftFromLocalFields() as never)
      } else {
        if (commitTimer.current) {
          clearTimeout(commitTimer.current)
          commitTimer.current = null
        }
        syncLocalFields(committedFilters)
      }
    },
    remeasureDeps: [sheetCount, draftFilters, committedFilters],
  })
  const expandedRef = useRef(expanded)
  useEffect(() => {
    expandedRef.current = expanded
  }, [expanded])

  const working = expanded ? draftFilters : committedFilters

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

  useEffect(() => {
    workingRef.current = working
  }, [working])

  // Sync local inputs from committed filters when the sheet is closed.
  useEffect(() => {
    if (expanded) return
    workingRef.current = committedFilters
    syncLocalFields(committedFilters)
  }, [committedFilters, expanded, priceFloor, priceCeiling, isOrders, syncLocalFields])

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

  // Sheet mode writes draft only. Desktop mode calls parent onChange immediately (still client-side).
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
    // Shared between the immediate mobile path and the debounced desktop path below.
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

  // Clear local draft values back to defaults.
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
  // Every control commits through commitWorking. Parent re-filters the loaded list in memory.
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

      {/* Free-text query. Matched client-side against name, email, or piece fields. */}
      <div className="browse-sidebar__section">
        <Input
          label={isOrders ? 'Order Search' : 'Request Search'}
          name={`${idPrefix}-query`}
          id={`${idPrefix}-query`}
          value={working.query}
          placeholder={Placeholders.search}
          onChange={(event) =>
            commitWorking({ ...working, query: event.target.value })
          }
        />
      </div>

      {/* Newest or oldest by dateCreated. Sort alone does not count as an active chip. */}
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

      <AdminDeskFilterSection
        headingId={`${idPrefix}-filter-date`}
        title={dateHeading}
      >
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
      </AdminDeskFilterSection>

      <AdminDeskFilterSection
        headingId={`${idPrefix}-filter-status`}
        title="Status"
      >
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
      </AdminDeskFilterSection>

      {isOrders && !isCustomer ? (
        // Admin order desk only. CAD total range uses formatPriceWhole labels.
        <AdminDeskFilterSection
          headingId={`${idPrefix}-filter-price`}
          title="Order total"
        >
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
        </AdminDeskFilterSection>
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
    <FilterSidebarShell
      ariaLabel={isOrders ? 'Order filters' : 'Request filters'}
      isMobile={isMobile}
      panel={panel}
      sheetId={`${idPrefix}-filter-sheet`}
      dialogTitleId={titleId}
      bodyId={`${idPrefix}-filter-sheet-body`}
      expanded={expanded}
      isDragging={isDragging}
      sheetOffset={sheetOffset}
      dialogRef={dialogRef}
      handleRef={handleRef}
      onHandlePointerDown={onHandlePointerDown}
      onHandlePointerMove={onHandlePointerMove}
      onHandlePointerUp={onHandlePointerUp}
      // Backdrop dismiss drops draft changes. Apply commits draft via collapseSheet(true).
      onBackdropClick={() => collapseSheet(false)}
      activeChipCount={activeChipCount}
      handleCountLabel={`${expanded ? sheetCount : props.resultCount} ${handleNoun}`}
      clearLabel="Clear all"
      onClear={clearSheet}
      clearDisabled={!sheetActive && !active}
      // Show applies draft filters to the parent in-memory list. No gateway re-fetch.
      applyLabel={`Show ${sheetCount} ${sheetCount === 1 ? nounSingular : nounPlural}`}
      onApply={() => collapseSheet(true)}
    />
  )
}
