'use client'

import {
  BROWSE_CATEGORY_OPTIONS,
  BROWSE_MEDIUM_OPTIONS,
  BROWSE_PRICE_CEILING,
  BROWSE_PRICE_FLOOR,
  BROWSE_PRICE_STEP,
  BROWSE_SHAPE_OPTIONS,
  BROWSE_STATUS_OPTIONS,
  DIM_UNIT_OPTIONS,
  CATALOG_SORT_OPTIONS,
  filtersHaveActive,
  type BrowseFilters,
  type DimShapeFilter,
  type CatalogSort,
} from '@/lib/browse/browseQuery'
import { formatPrice } from '@/lib/formatPrice'
import type { ArtworkDimUnit, ArtworkListing } from '@/types'
import type { ArtworkStatus } from '@/types/artwork'
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'

interface BrowseFiltersSidebarProps {
  mode: ArtworkListing
  filters: BrowseFilters
  resultCount: number
  dateBounds?: { min?: string; max?: string }
  onChange: (next: BrowseFilters) => void
  onClear: () => void
}

function toggleValue<T extends string>(values: T[], value: T): T[] {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value]
}

function clampPrice(value: number) {
  return Math.min(
    BROWSE_PRICE_CEILING,
    Math.max(BROWSE_PRICE_FLOOR, Math.round(value / BROWSE_PRICE_STEP) * BROWSE_PRICE_STEP),
  )
}

function dimFieldValue(value: number | undefined) {
  return value != null ? String(value) : ''
}

function parseDimInput(raw: string): number | undefined {
  const trimmed = raw.trim()
  if (!trimmed) return undefined
  const n = Number(trimmed)
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : undefined
}

export default function BrowseFiltersSidebar({
  mode,
  filters,
  resultCount,
  dateBounds,
  onChange,
  onClear,
}: BrowseFiltersSidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [rangeMin, setRangeMin] = useState(filters.minPrice ?? BROWSE_PRICE_FLOOR)
  const [rangeMax, setRangeMax] = useState(filters.maxPrice ?? BROWSE_PRICE_CEILING)
  const [widthInput, setWidthInput] = useState(dimFieldValue(filters.dimWidth))
  const [heightInput, setHeightInput] = useState(dimFieldValue(filters.dimHeight))
  const [diameterInput, setDiameterInput] = useState(dimFieldValue(filters.dimDiameter))
  const commitTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const dimTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const filtersRef = useRef(filters)

  useEffect(() => {
    filtersRef.current = filters
  }, [filters])

  // URL filters win when the browser back/forward updates min/max price.
  useEffect(() => {
    setRangeMin(filters.minPrice ?? BROWSE_PRICE_FLOOR)
    setRangeMax(filters.maxPrice ?? BROWSE_PRICE_CEILING)
  }, [filters.minPrice, filters.maxPrice])

  useEffect(() => {
    setWidthInput(dimFieldValue(filters.dimWidth))
    setHeightInput(dimFieldValue(filters.dimHeight))
    setDiameterInput(dimFieldValue(filters.dimDiameter))
  }, [filters.dimWidth, filters.dimHeight, filters.dimDiameter])

  useEffect(() => {
    return () => {
      if (commitTimer.current) clearTimeout(commitTimer.current)
      if (dimTimer.current) clearTimeout(dimTimer.current)
    }
  }, [])

  const minPercent = useMemo(
    () =>
      ((rangeMin - BROWSE_PRICE_FLOOR) / (BROWSE_PRICE_CEILING - BROWSE_PRICE_FLOOR)) * 100,
    [rangeMin],
  )
  const maxPercent = useMemo(
    () =>
      ((rangeMax - BROWSE_PRICE_FLOOR) / (BROWSE_PRICE_CEILING - BROWSE_PRICE_FLOOR)) * 100,
    [rangeMax],
  )

  // Local slider values debounce into onChange → URL so dragging does not spam history.
  function schedulePriceCommit(nextMin: number, nextMax: number) {
    if (commitTimer.current) clearTimeout(commitTimer.current)
    commitTimer.current = setTimeout(() => {
      const current = filtersRef.current
      const atFloor = nextMin <= BROWSE_PRICE_FLOOR
      const atCeil = nextMax >= BROWSE_PRICE_CEILING
      onChange({
        ...current,
        minPrice: atFloor && atCeil ? undefined : nextMin,
        maxPrice: atFloor && atCeil ? undefined : nextMax,
      })
    }, 180)
  }

  // Size field keystrokes debounce into filter state (circle clears W/H rectangle clears Ø).
  function scheduleDimCommit(options: {
    nextWidth?: string
    nextHeight?: string
    nextDiameter?: string
    unit: ArtworkDimUnit
    shape?: DimShapeFilter
  }) {
    if (dimTimer.current) clearTimeout(dimTimer.current)
    dimTimer.current = setTimeout(() => {
      const current = filtersRef.current
      const shape = options.shape ?? current.dimShape
      const dimWidth = parseDimInput(options.nextWidth ?? widthInput)
      const dimHeight = parseDimInput(options.nextHeight ?? heightInput)
      const dimDiameter = parseDimInput(options.nextDiameter ?? diameterInput)
      const hasMeasure =
        (shape === 'circle' && dimDiameter != null) ||
        (shape !== 'circle' && (dimWidth != null || dimHeight != null)) ||
        shape != null

      onChange({
        ...current,
        dimShape: shape,
        dimWidth: shape === 'circle' ? undefined : dimWidth,
        dimHeight: shape === 'circle' ? undefined : dimHeight,
        dimDiameter: shape === 'rectangle' ? undefined : dimDiameter,
        dimUnit: hasMeasure ? options.unit : 'in',
      })
    }, 280)
  }

  function onShapeChange(value: string) {
    const shape = (value || undefined) as DimShapeFilter | undefined
    if (!shape) {
      onChange({
        ...filters,
        dimShape: undefined,
        dimWidth: undefined,
        dimHeight: undefined,
        dimDiameter: undefined,
        dimUnit: 'in',
      })
      setWidthInput('')
      setHeightInput('')
      setDiameterInput('')
      return
    }
    onChange({
      ...filters,
      dimShape: shape,
      dimWidth: shape === 'circle' ? undefined : filters.dimWidth,
      dimHeight: shape === 'circle' ? undefined : filters.dimHeight,
      dimDiameter: shape === 'rectangle' ? undefined : filters.dimDiameter,
    })
    if (shape === 'circle') {
      setWidthInput('')
      setHeightInput('')
    } else {
      setDiameterInput('')
    }
  }

  function onMinRangeChange(value: number) {
    const nextMin = clampPrice(Math.min(value, rangeMax - BROWSE_PRICE_STEP))
    setRangeMin(nextMin)
    schedulePriceCommit(nextMin, rangeMax)
  }

  function onMaxRangeChange(value: number) {
    const nextMax = clampPrice(Math.max(value, rangeMin + BROWSE_PRICE_STEP))
    setRangeMax(nextMax)
    schedulePriceCommit(rangeMin, nextMax)
  }

  function setDateFrom(value: string) {
    const nextFrom = value || undefined
    let nextTo = filters.dateTo
    if (nextFrom && nextTo && nextTo < nextFrom) nextTo = nextFrom
    onChange({
      ...filters,
      dateFrom: nextFrom,
      dateTo: nextTo,
    })
  }

  function setDateTo(value: string) {
    const nextTo = value || undefined
    let nextFrom = filters.dateFrom
    if (nextTo && nextFrom && nextFrom > nextTo) nextFrom = nextTo
    onChange({
      ...filters,
      dateFrom: nextFrom,
      dateTo: nextTo,
    })
  }

  const active = filtersHaveActive(filters, mode)
  const isShop = mode === 'shop'
  const showAvailability = isShop
  const currentSort: CatalogSort = filters.sort === 'oldest' ? 'oldest' : 'newest'
  const currentUnit = filters.dimUnit || 'in'

  function toggleStatus(value: ArtworkStatus) {
    // Availability is single-select: checking one status clears the other.
    const current = filters.statuses[0]
    onChange({
      ...filters,
      statuses: current === value ? [] : [value],
    })
  }

  const panel = (
    <div className="browse-sidebar__panel">
      <div className="browse-sidebar__header">
        <h2 className="browse-sidebar__title">Filters</h2>
        <div className="browse-sidebar__header-meta">
          {active ? (
            <button type="button" className="browse-sidebar__clear" onClick={onClear}>
              Clear all
            </button>
          ) : null}
          <p className="browse-sidebar__count">
            {resultCount} {resultCount === 1 ? 'piece' : 'pieces'}
          </p>
        </div>
      </div>

      {!isShop ? (
        <div className="browse-sidebar__sort">
          <label className="browse-sidebar__heading" htmlFor="catalog-sort">
            Sort
          </label>
          <select
            id="catalog-sort"
            className="browse-sidebar__select"
            value={currentSort}
            onChange={(event) => {
              const sort = event.target.value as CatalogSort
              onChange({
                ...filters,
                sort: sort === 'newest' ? undefined : sort,
              })
            }}
          >
            {CATALOG_SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      {!isShop ? (
        <section className="browse-sidebar__section" aria-labelledby="browse-filter-date">
          <h3 id="browse-filter-date" className="browse-sidebar__heading">
            Date made
          </h3>
          <div className="browse-sidebar__date-range">
            <label className="browse-sidebar__date-field" htmlFor="catalog-date-from">
              <span className="browse-sidebar__date-label">From</span>
              <input
                id="catalog-date-from"
                className="browse-sidebar__date-input"
                type="date"
                value={filters.dateFrom ?? ''}
                min={dateBounds?.min}
                max={filters.dateTo ?? dateBounds?.max}
                onChange={(event) => setDateFrom(event.target.value)}
              />
            </label>
            <label className="browse-sidebar__date-field" htmlFor="catalog-date-to">
              <span className="browse-sidebar__date-label">To</span>
              <input
                id="catalog-date-to"
                className="browse-sidebar__date-input"
                type="date"
                value={filters.dateTo ?? ''}
                min={filters.dateFrom ?? dateBounds?.min}
                max={dateBounds?.max}
                onChange={(event) => setDateTo(event.target.value)}
              />
            </label>
          </div>
        </section>
      ) : null}

      {showAvailability ? (
        <section className="browse-sidebar__section" aria-labelledby="browse-filter-status">
          <h3 id="browse-filter-status" className="browse-sidebar__heading">
            Availability
          </h3>
          <ul className="browse-sidebar__options">
            {BROWSE_STATUS_OPTIONS.map((option) => (
              <li key={option.value}>
                <label className="browse-sidebar__option">
                  <input
                    type="checkbox"
                    checked={filters.statuses.includes(option.value)}
                    onChange={() => toggleStatus(option.value)}
                  />
                  <span>{option.label}</span>
                </label>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="browse-sidebar__section" aria-labelledby="browse-filter-category">
        <h3 id="browse-filter-category" className="browse-sidebar__heading">
          Category
        </h3>
        <ul className="browse-sidebar__options">
          {BROWSE_CATEGORY_OPTIONS.map((option) => (
            <li key={option.value}>
              <label className="browse-sidebar__option">
                <input
                  type="checkbox"
                  checked={filters.categories.includes(option.value)}
                  onChange={() =>
                    onChange({
                      ...filters,
                      categories: toggleValue(filters.categories, option.value),
                    })
                  }
                />
                <span>{option.label}</span>
              </label>
            </li>
          ))}
        </ul>
      </section>

      {isShop ? (
        <section className="browse-sidebar__section" aria-labelledby="browse-filter-price">
          <h3 id="browse-filter-price" className="browse-sidebar__heading">
            Price
          </h3>
          <p className="browse-sidebar__price-current">
            {formatPrice(rangeMin)} to {formatPrice(rangeMax)}
            {rangeMax >= BROWSE_PRICE_CEILING ? '+' : ''}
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
            <label className="sr-only" htmlFor="browse-price-min">
              Minimum price
            </label>
            <input
              id="browse-price-min"
              className="browse-price-slider__input browse-price-slider__input--min"
              type="range"
              min={BROWSE_PRICE_FLOOR}
              max={BROWSE_PRICE_CEILING}
              step={BROWSE_PRICE_STEP}
              value={rangeMin}
              onChange={(event) => onMinRangeChange(Number(event.target.value))}
            />
            <label className="sr-only" htmlFor="browse-price-max">
              Maximum price
            </label>
            <input
              id="browse-price-max"
              className="browse-price-slider__input browse-price-slider__input--max"
              type="range"
              min={BROWSE_PRICE_FLOOR}
              max={BROWSE_PRICE_CEILING}
              step={BROWSE_PRICE_STEP}
              value={rangeMax}
              onChange={(event) => onMaxRangeChange(Number(event.target.value))}
            />
          </div>
        </section>
      ) : null}

      <section className="browse-sidebar__section" aria-labelledby="browse-filter-size">
        <h3 id="browse-filter-size" className="browse-sidebar__heading">
          Size
        </h3>
        <label className="sr-only" htmlFor="browse-dim-shape">
          Shape
        </label>
        <select
          id="browse-dim-shape"
          className="browse-sidebar__select"
          value={filters.dimShape ?? ''}
          onChange={(event) => onShapeChange(event.target.value)}
        >
          <option value="">Any shape</option>
          {BROWSE_SHAPE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        {filters.dimShape === 'circle' ? (
          <div className="browse-sidebar__dims browse-sidebar__dims--circle">
            <label className="sr-only" htmlFor="browse-dim-diameter">
              Diameter
            </label>
            <input
              id="browse-dim-diameter"
              className="browse-sidebar__dim-input"
              type="number"
              inputMode="decimal"
              min={0}
              step="any"
              placeholder="Ø"
              value={diameterInput}
              onChange={(event) => {
                const next = event.target.value
                setDiameterInput(next)
                scheduleDimCommit({
                  nextDiameter: next,
                  unit: currentUnit,
                  shape: 'circle',
                })
              }}
            />
            <label className="sr-only" htmlFor="browse-dim-unit">
              Unit
            </label>
            <select
              id="browse-dim-unit"
              className="browse-sidebar__dim-unit"
              value={currentUnit}
              onChange={(event) => {
                const unit = event.target.value as ArtworkDimUnit
                scheduleDimCommit({
                  nextDiameter: diameterInput,
                  unit,
                  shape: 'circle',
                })
              }}
            >
              {DIM_UNIT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div className="browse-sidebar__dims">
            <label className="sr-only" htmlFor="browse-dim-width">
              Width
            </label>
            <input
              id="browse-dim-width"
              className="browse-sidebar__dim-input"
              type="number"
              inputMode="decimal"
              min={0}
              step="any"
              placeholder="W"
              value={widthInput}
              onChange={(event) => {
                const next = event.target.value
                setWidthInput(next)
                scheduleDimCommit({
                  nextWidth: next,
                  nextHeight: heightInput,
                  unit: currentUnit,
                  shape: filters.dimShape,
                })
              }}
            />
            <span className="browse-sidebar__dim-x" aria-hidden>
              ×
            </span>
            <label className="sr-only" htmlFor="browse-dim-height">
              Height
            </label>
            <input
              id="browse-dim-height"
              className="browse-sidebar__dim-input"
              type="number"
              inputMode="decimal"
              min={0}
              step="any"
              placeholder="H"
              value={heightInput}
              onChange={(event) => {
                const next = event.target.value
                setHeightInput(next)
                scheduleDimCommit({
                  nextWidth: widthInput,
                  nextHeight: next,
                  unit: currentUnit,
                  shape: filters.dimShape,
                })
              }}
            />
            <label className="sr-only" htmlFor="browse-dim-unit">
              Unit
            </label>
            <select
              id="browse-dim-unit"
              className="browse-sidebar__dim-unit"
              value={currentUnit}
              onChange={(event) => {
                const unit = event.target.value as ArtworkDimUnit
                scheduleDimCommit({
                  nextWidth: widthInput,
                  nextHeight: heightInput,
                  unit,
                  shape: filters.dimShape,
                })
              }}
            >
              {DIM_UNIT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        )}
      </section>

      <section className="browse-sidebar__section" aria-labelledby="browse-filter-medium">
        <h3 id="browse-filter-medium" className="browse-sidebar__heading">
          Materials
        </h3>
        <ul className="browse-sidebar__options">
          {BROWSE_MEDIUM_OPTIONS.map((option) => (
            <li key={option.value}>
              <label className="browse-sidebar__option">
                <input
                  type="checkbox"
                  checked={filters.mediums.includes(option.value)}
                  onChange={() =>
                    onChange({
                      ...filters,
                      mediums: toggleValue(filters.mediums, option.value),
                    })
                  }
                />
                <span>{option.label}</span>
              </label>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )

  return (
    <aside
      className="browse-sidebar"
      aria-label={`${isShop ? 'Shop' : 'Portfolio'} filters`}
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
      <div className={`browse-sidebar__body${mobileOpen ? ' browse-sidebar__body--open' : ''}`}>
        {panel}
      </div>
    </aside>
  )
}
