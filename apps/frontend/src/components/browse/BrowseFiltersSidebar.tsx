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
  activeBrowseFilterChips,
  emptyBrowseFilters,
  filtersHaveActive,
  type BrowseFilters,
  type DimShapeFilter,
  type CatalogSort,
} from '@/lib/browse/browseQuery'
import { formatPrice } from '@/lib/formatPrice'
import type { ArtworkDimUnit, ArtworkListing } from '@/types'
import type { ArtworkStatus } from '@/types/artwork'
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

interface BrowseFiltersSidebarProps {
  mode: ArtworkListing
  filters: BrowseFilters
  resultCount: number
  /** Live match count for draft filters inside the mobile sheet. */
  previewCount?: (draft: BrowseFilters) => number
  dateBounds?: { min?: string; max?: string }
  onChange: (next: BrowseFilters) => void
  onClear: () => void
}

const MOBILE_QUERY = '(max-width: 899px)'
const SHEET_PEEK_HEIGHT = 72

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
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

function cloneFilters(filters: BrowseFilters): BrowseFilters {
  return {
    ...filters,
    categories: [...filters.categories],
    mediums: [...filters.mediums],
    queries: [...filters.queries],
    statuses: [...filters.statuses],
  }
}

export default function BrowseFiltersSidebar({
  mode,
  filters,
  resultCount,
  previewCount,
  dateBounds,
  onChange,
  onClear,
}: BrowseFiltersSidebarProps) {
  const titleId = useId()
  const [isMobile, setIsMobile] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [sheetOffset, setSheetOffset] = useState(800)
  const [isDragging, setIsDragging] = useState(false)
  const [draft, setDraft] = useState<BrowseFilters>(() => cloneFilters(filters))
  const [rangeMin, setRangeMin] = useState(filters.minPrice ?? BROWSE_PRICE_FLOOR)
  const [rangeMax, setRangeMax] = useState(filters.maxPrice ?? BROWSE_PRICE_CEILING)
  const [widthInput, setWidthInput] = useState(dimFieldValue(filters.dimWidth))
  const [heightInput, setHeightInput] = useState(dimFieldValue(filters.dimHeight))
  const [diameterInput, setDiameterInput] = useState(dimFieldValue(filters.dimDiameter))
  const commitTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const dimTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const workingRef = useRef(filters)
  const dialogRef = useRef<HTMLDivElement>(null)
  const handleRef = useRef<HTMLButtonElement>(null)
  const maxOffsetRef = useRef(400)
  const dragRef = useRef<{
    pointerId: number
    startY: number
    startOffset: number
    moved: boolean
  } | null>(null)

  const isShop = mode === 'shop'
  const active = filtersHaveActive(filters, mode)
  const sheetActive = filtersHaveActive(draft, mode)
  const sheetCount = previewCount ? previewCount(draft) : resultCount
  const workingSort: CatalogSort =
    (expanded ? draft.sort : filters.sort) === 'oldest' ? 'oldest' : 'newest'
  const activeChipCount = useMemo(
    () => activeBrowseFilterChips(filters, mode).filter((chip) => chip.key !== 'sort').length,
    [filters, mode],
  )

  function syncLocalFields(next: BrowseFilters) {
    setRangeMin(next.minPrice ?? BROWSE_PRICE_FLOOR)
    setRangeMax(next.maxPrice ?? BROWSE_PRICE_CEILING)
    setWidthInput(dimFieldValue(next.dimWidth))
    setHeightInput(dimFieldValue(next.dimHeight))
    setDiameterInput(dimFieldValue(next.dimDiameter))
  }

  function measureSheet() {
    const dialog = dialogRef.current
    if (!dialog) return maxOffsetRef.current
    const peek = handleRef.current?.offsetHeight ?? SHEET_PEEK_HEIGHT
    const nextMax = Math.max(0, dialog.offsetHeight - peek)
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
    if (expanded) return
    workingRef.current = filters
    syncLocalFields(filters)
  }, [filters, expanded])

  useEffect(() => {
    return () => {
      if (commitTimer.current) clearTimeout(commitTimer.current)
      if (dimTimer.current) clearTimeout(dimTimer.current)
    }
  }, [])

  useEffect(() => {
    if (!expanded) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [expanded])

  useLayoutEffect(() => {
    if (!isMobile) return
    const max = measureSheet()
    if (!expanded && !isDragging) setSheetOffset(max)
    if (expanded && !isDragging) setSheetOffset(0)
  }, [isMobile, expanded, isDragging, sheetCount, draft, filters])

  useEffect(() => {
    if (!expanded) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      collapseSheet(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [expanded, filters])

  const working = expanded ? draft : filters

  useEffect(() => {
    workingRef.current = working
  }, [working])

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

  function commitWorking(next: BrowseFilters) {
    if (expanded) {
      setDraft(next)
      return
    }
    onChange(next)
  }

  function schedulePriceCommit(nextMin: number, nextMax: number) {
    if (expanded) {
      const atFloor = nextMin <= BROWSE_PRICE_FLOOR
      const atCeil = nextMax >= BROWSE_PRICE_CEILING
      commitWorking({
        ...workingRef.current,
        minPrice: atFloor && atCeil ? undefined : nextMin,
        maxPrice: atFloor && atCeil ? undefined : nextMax,
      })
      return
    }
    if (commitTimer.current) clearTimeout(commitTimer.current)
    commitTimer.current = setTimeout(() => {
      const current = workingRef.current
      const atFloor = nextMin <= BROWSE_PRICE_FLOOR
      const atCeil = nextMax >= BROWSE_PRICE_CEILING
      commitWorking({
        ...current,
        minPrice: atFloor && atCeil ? undefined : nextMin,
        maxPrice: atFloor && atCeil ? undefined : nextMax,
      })
    }, 180)
  }

  function scheduleDimCommit(options: {
    nextWidth?: string
    nextHeight?: string
    nextDiameter?: string
    unit: ArtworkDimUnit
    shape?: DimShapeFilter
  }) {
    if (dimTimer.current) clearTimeout(dimTimer.current)
    dimTimer.current = setTimeout(() => {
      const current = workingRef.current
      const shape = options.shape ?? current.dimShape
      const dimWidth = parseDimInput(options.nextWidth ?? widthInput)
      const dimHeight = parseDimInput(options.nextHeight ?? heightInput)
      const dimDiameter = parseDimInput(options.nextDiameter ?? diameterInput)
      const hasMeasure =
        (shape === 'circle' && dimDiameter != null) ||
        (shape !== 'circle' && (dimWidth != null || dimHeight != null)) ||
        shape != null

      commitWorking({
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
      commitWorking({
        ...working,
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
    commitWorking({
      ...working,
      dimShape: shape,
      dimWidth: shape === 'circle' ? undefined : working.dimWidth,
      dimHeight: shape === 'circle' ? undefined : working.dimHeight,
      dimDiameter: shape === 'rectangle' ? undefined : working.dimDiameter,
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
    let nextTo = working.dateTo
    if (nextFrom && nextTo && nextTo < nextFrom) nextTo = nextFrom
    commitWorking({
      ...working,
      dateFrom: nextFrom,
      dateTo: nextTo,
    })
  }

  function setDateTo(value: string) {
    const nextTo = value || undefined
    let nextFrom = working.dateFrom
    if (nextTo && nextFrom && nextFrom > nextTo) nextFrom = nextTo
    commitWorking({
      ...working,
      dateFrom: nextFrom,
      dateTo: nextTo,
    })
  }

  function toggleStatus(value: ArtworkStatus) {
    const current = working.statuses[0]
    commitWorking({
      ...working,
      statuses: current === value ? [] : [value],
    })
  }

  function flushDraftFromLocalFields(): BrowseFilters {
    if (commitTimer.current) {
      clearTimeout(commitTimer.current)
      commitTimer.current = null
    }
    if (dimTimer.current) {
      clearTimeout(dimTimer.current)
      dimTimer.current = null
    }

    let next = cloneFilters(workingRef.current)

    if (isShop) {
      const atFloor = rangeMin <= BROWSE_PRICE_FLOOR
      const atCeil = rangeMax >= BROWSE_PRICE_CEILING
      next = {
        ...next,
        minPrice: atFloor && atCeil ? undefined : rangeMin,
        maxPrice: atFloor && atCeil ? undefined : rangeMax,
      }
    }

    const shape = next.dimShape
    const dimWidth = parseDimInput(widthInput)
    const dimHeight = parseDimInput(heightInput)
    const dimDiameter = parseDimInput(diameterInput)
    const hasMeasure =
      (shape === 'circle' && dimDiameter != null) ||
      (shape !== 'circle' && (dimWidth != null || dimHeight != null)) ||
      shape != null

    next = {
      ...next,
      dimWidth: shape === 'circle' ? undefined : dimWidth,
      dimHeight: shape === 'circle' ? undefined : dimHeight,
      dimDiameter: shape === 'rectangle' ? undefined : dimDiameter,
      dimUnit: hasMeasure ? next.dimUnit || 'in' : 'in',
    }

    setDraft(next)
    workingRef.current = next
    return next
  }

  function expandSheet() {
    const next = cloneFilters(filters)
    setDraft(next)
    syncLocalFields(next)
    workingRef.current = next
    setExpanded(true)
    setSheetOffset(0)
  }

  function collapseSheet(apply: boolean) {
    if (apply) {
      onChange(flushDraftFromLocalFields())
    } else {
      if (commitTimer.current) {
        clearTimeout(commitTimer.current)
        commitTimer.current = null
      }
      if (dimTimer.current) {
        clearTimeout(dimTimer.current)
        dimTimer.current = null
      }
      syncLocalFields(filters)
    }
    setExpanded(false)
    setSheetOffset(measureSheet())
  }

  function clearSheet() {
    const cleared = emptyBrowseFilters()
    setDraft(cleared)
    syncLocalFields(cleared)
    workingRef.current = cleared
    onChange(cleared)
    setExpanded(false)
    setSheetOffset(measureSheet())
  }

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
    if (Math.abs(dy) > 4) drag.moved = true
    setSheetOffset(clamp(drag.startOffset + dy, 0, max))
  }

  function onHandlePointerUp(event: ReactPointerEvent<HTMLButtonElement>) {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    const max = maxOffsetRef.current
    const dy = event.clientY - drag.startY
    const current = clamp(drag.startOffset + dy, 0, max)
    const moved = drag.moved
    dragRef.current = null
    setIsDragging(false)

    if (!moved) {
      if (expanded) collapseSheet(false)
      else expandSheet()
      return
    }

    const shouldExpand = current < max * 0.55 || dy < -48
    if (shouldExpand) {
      if (!expanded) expandSheet()
      else setSheetOffset(0)
    } else if (expanded) {
      collapseSheet(false)
    } else {
      setSheetOffset(max)
    }
  }

  function setSort(sort: CatalogSort) {
    commitWorking({
      ...working,
      sort: sort === 'newest' ? undefined : sort,
    })
  }

  const currentUnit = working.dimUnit || 'in'
  const panelCount = expanded ? sheetCount : resultCount

  const panel = (
    <div className="browse-sidebar__panel">
      <div className="browse-sidebar__header">
        <h2 className="browse-sidebar__title" id={isMobile ? titleId : undefined}>
          Filters
        </h2>
        <div className="browse-sidebar__header-meta">
          {(expanded ? sheetActive : active) ? (
            <button
              type="button"
              className="browse-sidebar__clear"
              onClick={() => {
                if (expanded) {
                  const cleared = emptyBrowseFilters()
                  setDraft(cleared)
                  syncLocalFields(cleared)
                  workingRef.current = cleared
                  return
                }
                onClear()
              }}
            >
              Clear all
            </button>
          ) : null}
          <p className="browse-sidebar__count">
            {panelCount} {panelCount === 1 ? 'piece' : 'pieces'}
          </p>
        </div>
      </div>

      <div className="browse-sidebar__sort">
        <label className="browse-sidebar__heading" htmlFor="catalog-sort">
          Sort
        </label>
        <select
          id="catalog-sort"
          className="browse-sidebar__select"
          value={workingSort}
          onChange={(event) => setSort(event.target.value as CatalogSort)}
        >
          {CATALOG_SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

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
                value={working.dateFrom ?? ''}
                min={dateBounds?.min}
                max={working.dateTo ?? dateBounds?.max}
                onChange={(event) => setDateFrom(event.target.value)}
              />
            </label>
            <label className="browse-sidebar__date-field" htmlFor="catalog-date-to">
              <span className="browse-sidebar__date-label">To</span>
              <input
                id="catalog-date-to"
                className="browse-sidebar__date-input"
                type="date"
                value={working.dateTo ?? ''}
                min={working.dateFrom ?? dateBounds?.min}
                max={dateBounds?.max}
                onChange={(event) => setDateTo(event.target.value)}
              />
            </label>
          </div>
        </section>
      ) : null}

      {isShop ? (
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
                    checked={working.statuses.includes(option.value)}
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
                  checked={working.categories.includes(option.value)}
                  onChange={() =>
                    commitWorking({
                      ...working,
                      categories: toggleValue(working.categories, option.value),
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
          value={working.dimShape ?? ''}
          onChange={(event) => onShapeChange(event.target.value)}
        >
          <option value="">Any shape</option>
          {BROWSE_SHAPE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        {working.dimShape === 'circle' ? (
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
                  shape: working.dimShape,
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
                  shape: working.dimShape,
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
                  shape: working.dimShape,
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
                  checked={working.mediums.includes(option.value)}
                  onChange={() =>
                    commitWorking({
                      ...working,
                      mediums: toggleValue(working.mediums, option.value),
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
      {!isMobile ? <div className="browse-sidebar__body browse-sidebar__body--desktop">{panel}</div> : null}

      {isMobile ? (
        <div
          className={`browse-filter-sheet${expanded ? ' browse-filter-sheet--expanded' : ''}${
            isDragging ? ' browse-filter-sheet--dragging' : ''
          }`}
          id="browse-filter-sheet"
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
              aria-controls="browse-filter-sheet-body"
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
                <span className="browse-filter-sheet__handle-center">
                  <span className="browse-filter-sheet__handle-swipe">
                    {expanded ? 'Swipe down' : 'Swipe up'}
                  </span>
                  <span
                    className={`browse-filter-sheet__chevron${expanded ? ' browse-filter-sheet__chevron--down' : ''}`}
                    aria-hidden
                  />
                </span>
                <span className="browse-filter-sheet__handle-trailing">
                  <span className="browse-filter-sheet__handle-pieces">
                    {expanded ? sheetCount : resultCount}{' '}
                    {(expanded ? sheetCount : resultCount) === 1 ? 'piece' : 'pieces'}
                  </span>
                </span>
              </span>
            </button>

            <div className="browse-filter-sheet__body" id="browse-filter-sheet-body">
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
                  Show {sheetCount} {sheetCount === 1 ? 'piece' : 'pieces'}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </aside>
  )
}
