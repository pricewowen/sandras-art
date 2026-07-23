'use client'

// Sidebar filters for commission and order desk list pages.
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'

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
  orderDeskFiltersActive,
  toggleCommissionStatus,
  toggleOrderStatus,
  type AdminListFilterOption,
  type CommissionDeskFilters,
  type DeskSort,
  type OrderDeskFilters,
} from '@/lib/adminDeskFilters'
import { formatPrice } from '@/lib/formatPrice'
import { clampToStep } from '@/lib/clamp'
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
  onChange: (next: OrderDeskFilters) => void
  onClear: () => void
}

type AdminDeskFiltersSidebarProps = CommissionSidebarProps | OrderSidebarProps

function clampPrice(value: number, floor: number, ceiling: number) {
  return clampToStep(value, floor, ceiling, ORDER_PRICE_STEP)
}

// Renders sort, status checkboxes, date range, and optional price slider.
export default function AdminDeskFiltersSidebar(props: AdminDeskFiltersSidebarProps) {
  const isOrders = props.mode === 'orders'
  const isCustomer = props.audience === 'customer'
  const [mobileOpen, setMobileOpen] = useState(false)
  const noun = isOrders
    ? props.resultCount === 1
      ? 'order'
      : 'orders'
    : props.resultCount === 1
      ? 'request'
      : 'requests'

  const active = isOrders
    ? orderDeskFiltersActive(props.filters)
    : commissionDeskFiltersActive(props.filters)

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
  const commitTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  // Ref keeps latest filters inside debounced price commit callback.
  const filtersRef = useRef(props.filters)

  useEffect(() => {
    filtersRef.current = props.filters
  }, [props.filters])

  useEffect(() => {
    if (!isOrders || isCustomer) return
    // Local slider thumbs mirror parent filters when bounds or committed values change.
    setRangeMin(props.filters.minPrice ?? priceFloor)
    setRangeMax(props.filters.maxPrice ?? priceCeiling)
  }, [isOrders, isCustomer, props.filters, priceFloor, priceCeiling])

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

  // Debounce slider drags so parent filter state updates after the thumb settles.
  function schedulePriceCommit(nextMin: number, nextMax: number) {
    if (!isOrders) return
    if (commitTimer.current) clearTimeout(commitTimer.current)
    commitTimer.current = setTimeout(() => {
      const current = filtersRef.current as OrderDeskFilters
      // Full range thumbs clear min and max so no price filter stays undefined.
      const atFloor = nextMin <= priceFloor
      const atCeil = nextMax >= priceCeiling
      props.onChange({
        ...current,
        minPrice: atFloor && atCeil ? undefined : nextMin,
        maxPrice: atFloor && atCeil ? undefined : nextMax,
      })
    }, 180)
  }

  // Keep From and To ordered so an inverted range never reaches the list matcher.
  function setDateFrom(value: string) {
    const nextFrom = value || undefined
    let nextTo = props.filters.dateTo
    if (nextFrom && nextTo && nextTo < nextFrom) nextTo = nextFrom
    props.onChange({ ...props.filters, dateFrom: nextFrom, dateTo: nextTo } as never)
  }

  function setDateTo(value: string) {
    const nextTo = value || undefined
    let nextFrom = props.filters.dateFrom
    if (nextTo && nextFrom && nextFrom > nextTo) nextFrom = nextTo
    props.onChange({ ...props.filters, dateFrom: nextFrom, dateTo: nextTo } as never)
  }

  const currentSort: DeskSort = props.filters.sort === 'oldest' ? 'oldest' : 'newest'
  const idPrefix = isOrders ? 'orders' : 'requests'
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
  const dateHeading = isCustomer
    ? isOrders
      ? 'Date ordered'
      : 'Date submitted'
    : 'Date received'

  const panel = (
    <div className="browse-sidebar__panel">
      <div className="browse-sidebar__header">
        <h2 className="browse-sidebar__title">Filters</h2>
        <div className="browse-sidebar__header-meta">
          {active ? (
            <button type="button" className="browse-sidebar__clear" onClick={props.onClear}>
              Clear all
            </button>
          ) : null}
          <p className="browse-sidebar__count">
            {props.resultCount} {noun}
          </p>
        </div>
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
            props.onChange({ ...props.filters, sort } as never)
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
                      checked={props.filters.statuses.includes(option.value)}
                      onChange={() =>
                        props.onChange(
                          toggleOrderStatus(
                            props.filters as OrderDeskFilters,
                            option.value as OrderStatusKind,
                          ),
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
                      checked={props.filters.statuses.includes(option.value)}
                      onChange={() =>
                        props.onChange(
                          toggleCommissionStatus(
                            props.filters as CommissionDeskFilters,
                            option.value as CommissionStatusKind,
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
              value={props.filters.dateFrom ?? ''}
              min={props.dateBounds?.min}
              max={props.filters.dateTo ?? props.dateBounds?.max}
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
              value={props.filters.dateTo ?? ''}
              min={props.filters.dateFrom ?? props.dateBounds?.min}
              max={props.dateBounds?.max}
              onChange={(event) => setDateTo(event.target.value)}
            />
          </label>
        </div>
      </section>

      {isOrders && !isCustomer ? (
        <section
          className="browse-sidebar__section"
          aria-labelledby={`${idPrefix}-filter-price`}
        >
          <h3 id={`${idPrefix}-filter-price`} className="browse-sidebar__heading">
            Order total
          </h3>
          <p className="browse-sidebar__price-current">
            {formatPrice(rangeMin)} to {formatPrice(rangeMax)}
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
    </div>
  )

  return (
    <aside
      className="browse-sidebar"
      aria-label={isOrders ? 'Order filters' : 'Request filters'}
    >
      <button
        type="button"
        className="browse-sidebar__mobile-toggle"
        aria-expanded={mobileOpen}
        onClick={() => setMobileOpen((open) => !open)}
      >
        {mobileOpen ? 'Hide filters' : 'Show filters'}
        {active ? ' · On' : ''}
      </button>
      <div
        className={`browse-sidebar__body${mobileOpen ? ' browse-sidebar__body--open' : ''}`}
      >
        {panel}
      </div>
    </aside>
  )
}
