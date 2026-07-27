'use client'

// Filter sidebar for shop and portfolio catalog pages.
// Receives mapped UiArtwork[] from the parent gallery hook (getArtworks then mapArtworksToUi).
// mode picks shop vs portfolio facets. Draft or URL filters go to filterArtworks next.
import { clampToStep } from '@/lib/clamp'
import {
  BROWSE_CATEGORY_OPTIONS,
  BROWSE_MEDIUM_OPTIONS,
  BROWSE_PRICE_STEP,
  BROWSE_SHAPE_OPTIONS,
  BROWSE_STATUS_OPTIONS,
  DIM_UNIT_OPTIONS,
  catalogSortOptionsForMode,
  countActiveBrowseFilters,
  emptyBrowseFilters,
  filtersHaveActive,
  parseBrowseDim,
  type BrowseFilters,
  type DimShapeFilter,
  type CatalogSort,
} from '@/lib/browse/browseQuery'
import {
  MOBILE_QUERY,
  SHEET_PEEK_HEIGHT,
  measureSheetMax,
  sheetDragMoved,
  sheetDragOffset,
  sheetShouldExpand,
  type FilterSheetDrag,
} from '@/lib/browse/filterSheet'
import { countBrowseFacet } from '@/lib/browse/matchArtwork'
import { acquireBodyScrollLock } from '@/lib/bodyScrollLock'
import { formatPriceWhole } from '@/lib/formatPrice'
import { Input } from '@/components/ui/Input'
import { searchQueryTokens } from '@/lib/search/artworkSearchText'
import type { ArtworkDimUnit, ArtworkListing } from '@/types'
import type { UiArtwork, ArtworkStatus } from '@/types/artwork'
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
  // 'shop' shows price and availability. 'portfolio' shows date made instead.
  mode: ArtworkListing
  // Committed filters mirrored from the catalog URL query string.
  filters: BrowseFilters
  // Full mapped catalog used for facet counts and price bounds.
  catalog: UiArtwork[]
  // Match count after filters apply. Shown in the sidebar header.
  resultCount: number
  /** Live match count for draft filters inside the mobile sheet. */
  previewCount?: (draft: BrowseFilters) => number
  // Portfolio date inputs clamp to these bounds from the mapped catalog.
  dateBounds?: { min?: string; max?: string }
  // Shop price slider floor and ceiling from mapped prices.
  priceBounds: { min: number; max: number }
  // Writes filters into the URL (desktop) or after Show pieces (mobile).
  onChange: (next: BrowseFilters) => void
  // Desktop clear. Parent resets URL filters to empty defaults.
  onClear: () => void
}

// Add or remove a checkbox value from a multi-select filter list.
function toggleValue<T extends string>(values: T[], value: T): T[] {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value]
}

// Snap a price thumb to the catalog step and bounds.
function clampPrice(value: number, floor: number, ceiling: number) {
  return clampToStep(value, floor, ceiling, BROWSE_PRICE_STEP)
}

// Show blank input when a dimension filter is cleared.
function dimFieldValue(value: number | undefined) {
  return value != null ? String(value) : ''
}

// Deep copy array fields so draft edits do not mutate URL state.
function cloneFilters(filters: BrowseFilters): BrowseFilters {
  return {
    ...filters,
    categories: [...filters.categories],
    mediums: [...filters.mediums],
    queries: [...filters.queries],
    statuses: [...filters.statuses],
  }
}

// Checkbox list with live match counts from the mapped catalog.
function FacetOptionList<T extends string>({
  options,
  counts,
  selected,
  onToggle,
}: {
  options: ReadonlyArray<{ value: T; label: string }>
  counts: Record<string, number>
  selected: readonly T[]
  onToggle: (value: T) => void
}) {
  return (
    <ul className="browse-sidebar__options">
      {options.map((option) => {
        const count = counts[option.value] ?? 0
        const checked = selected.includes(option.value)
        return (
          <li key={option.value}>
            <label
              className={`browse-sidebar__option${
                count === 0 && !checked ? ' browse-sidebar__option--empty' : ''
              }`}
            >
              <input
                type="checkbox"
                checked={checked}
                disabled={count === 0 && !checked}
                onChange={() => onToggle(option.value)}
              />
              <span>{option.label}</span>
              <span className="browse-sidebar__facet-count">{count}</span>
            </label>
          </li>
        )
      })}
    </ul>
  )
}

export default function BrowseFiltersSidebar({
  mode,
  filters,
  catalog,
  resultCount,
  previewCount,
  dateBounds,
  priceBounds,
  onChange,
  onClear,
}: BrowseFiltersSidebarProps) {
  const titleId = useId()
  const [isMobile, setIsMobile] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [sheetOffset, setSheetOffset] = useState(800)
  const [isDragging, setIsDragging] = useState(false)
  const [draft, setDraft] = useState<BrowseFilters>(() => cloneFilters(filters))
  const [rangeMin, setRangeMin] = useState(filters.minPrice ?? priceBounds.min)
  const [rangeMax, setRangeMax] = useState(filters.maxPrice ?? priceBounds.max)
  const [widthInput, setWidthInput] = useState(dimFieldValue(filters.dimWidth))
  const [heightInput, setHeightInput] = useState(dimFieldValue(filters.dimHeight))
  const [diameterInput, setDiameterInput] = useState(dimFieldValue(filters.dimDiameter))
  const commitTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const dimTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const workingRef = useRef(filters)
  const expandedRef = useRef(expanded)
  expandedRef.current = expanded
  const dialogRef = useRef<HTMLDivElement>(null)
  const handleRef = useRef<HTMLButtonElement>(null)
  const maxOffsetRef = useRef(400)
  const dragRef = useRef<FilterSheetDrag | null>(null)

  const isShop = mode === 'shop'
  // Price and availability filters only apply to shop listings.
  // Portfolio skips those sections and shows date made instead.
  const priceFloor = priceBounds.min
  const priceCeiling = priceBounds.max
  // Sort option lists differ. Shop can sort by price. Portfolio cannot.
  const sortOptions = catalogSortOptionsForMode(mode)
  const active = filtersHaveActive(filters, mode)
  const sheetActive = filtersHaveActive(draft, mode)
  const sheetCount = previewCount ? previewCount(draft) : resultCount
  const rawSort = (expanded ? draft.sort : filters.sort) ?? 'newest'
  const workingSort: CatalogSort = sortOptions.some((option) => option.value === rawSort)
    ? rawSort
    : 'newest'
  const activeChipCount = useMemo(
    () => countActiveBrowseFilters(filters, mode, { excludeSort: true }),
    [filters, mode],
  )

  // Mobile sheet edits draft filters until the user taps Show pieces.
  const facetFilters = expanded ? draft : filters
  // Count how many mapped artworks match each facet option.
  const facetCounts = useMemo(() => {
    const categories: Record<string, number> = {}
    const mediums: Record<string, number> = {}
    const statuses: Record<string, number> = {}
    for (const option of BROWSE_CATEGORY_OPTIONS) {
      categories[option.value] = countBrowseFacet(
        catalog,
        facetFilters,
        mode,
        'category',
        option.value,
      )
    }
    for (const option of BROWSE_MEDIUM_OPTIONS) {
      mediums[option.value] = countBrowseFacet(catalog, facetFilters, mode, 'medium', option.value)
    }
    if (mode === 'shop') {
      for (const option of BROWSE_STATUS_OPTIONS) {
        statuses[option.value] = countBrowseFacet(
          catalog,
          facetFilters,
          mode,
          'status',
          option.value,
        )
      }
    }
    return { categories, mediums, statuses }
  }, [catalog, facetFilters, mode])

  // Reset slider and dimension inputs when URL filters change.
  function syncLocalFields(next: BrowseFilters) {
    setRangeMin(next.minPrice ?? priceFloor)
    setRangeMax(next.maxPrice ?? priceCeiling)
    setWidthInput(dimFieldValue(next.dimWidth))
    setHeightInput(dimFieldValue(next.dimHeight))
    setDiameterInput(dimFieldValue(next.dimDiameter))
  }

  // How far the mobile sheet can slide before it is fully collapsed.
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

  // Sync local inputs from committed URL filters when the sheet is closed.
  useEffect(() => {
    if (expanded) return
    workingRef.current = filters
    syncLocalFields(filters)
  }, [filters, expanded, priceFloor, priceCeiling])

  useEffect(() => {
    // Keep local range thumbs inside catalog bounds when prices load/change.
    setRangeMin((current) => clampPrice(current, priceFloor, priceCeiling))
    setRangeMax((current) => clampPrice(current, priceFloor, priceCeiling))
  }, [priceFloor, priceCeiling])

  // Drop price filters that span the full catalog range.
  useEffect(() => {
    if (!isShop || expanded) return
    const { minPrice, maxPrice } = filters
    if (minPrice == null && maxPrice == null) return

    const nextMin =
      minPrice != null ? clampPrice(minPrice, priceFloor, priceCeiling) : priceFloor
    const nextMax =
      maxPrice != null ? clampPrice(maxPrice, priceFloor, priceCeiling) : priceCeiling
    const atFloor = nextMin <= priceFloor
    const atCeil = nextMax >= priceCeiling

    if (atFloor && atCeil) {
      if (minPrice != null || maxPrice != null) {
        onChange({ ...filters, minPrice: undefined, maxPrice: undefined })
      }
      return
    }

    if (nextMin !== minPrice || nextMax !== maxPrice) {
      onChange({
        ...filters,
        minPrice: atFloor ? undefined : nextMin,
        maxPrice: atCeil ? undefined : nextMax,
      })
    }
  }, [priceFloor, priceCeiling, isShop, expanded, filters, onChange])

  useEffect(() => {
    return () => {
      if (commitTimer.current) clearTimeout(commitTimer.current)
      if (dimTimer.current) clearTimeout(dimTimer.current)
    }
  }, [])

  useEffect(() => {
    if (!expanded) return
    return acquireBodyScrollLock()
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
      priceCeiling === priceFloor
        ? 0
        : ((rangeMin - priceFloor) / (priceCeiling - priceFloor)) * 100,
    [rangeMin, priceFloor, priceCeiling],
  )
  const maxPercent = useMemo(
    () =>
      priceCeiling === priceFloor
        ? 100
        : ((rangeMax - priceFloor) / (priceCeiling - priceFloor)) * 100,
    [rangeMax, priceFloor, priceCeiling],
  )

  // Mobile sheet stores draft locally, desktop commits to URL immediately.
  function commitWorking(next: BrowseFilters) {
    if (expandedRef.current) {
      setDraft(next)
      return
    }
    onChange(next)
  }

  // Debounce price slider commits so URL updates do not fire on every pixel.
  function schedulePriceCommit(nextMin: number, nextMax: number) {
    if (expandedRef.current) {
      const atFloor = nextMin <= priceFloor
      const atCeil = nextMax >= priceCeiling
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
      const atFloor = nextMin <= priceFloor
      const atCeil = nextMax >= priceCeiling
      commitWorking({
        ...current,
        minPrice: atFloor && atCeil ? undefined : nextMin,
        maxPrice: atFloor && atCeil ? undefined : nextMax,
      })
    }, 180)
  }

  // Debounce dimension text input commits.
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
      const dimWidth = parseBrowseDim(options.nextWidth ?? widthInput)
      const dimHeight = parseBrowseDim(options.nextHeight ?? heightInput)
      const dimDiameter = parseBrowseDim(options.nextDiameter ?? diameterInput)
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

  // Switch between circle diameter and rectangle width by height fields.
  function onShapeChange(value: string) {
    clearPendingCommits()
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
    const nextMin = clampPrice(Math.min(value, rangeMax - BROWSE_PRICE_STEP), priceFloor, priceCeiling)
    setRangeMin(nextMin)
    schedulePriceCommit(nextMin, rangeMax)
  }

  function onMaxRangeChange(value: number) {
    const nextMax = clampPrice(Math.max(value, rangeMin + BROWSE_PRICE_STEP), priceFloor, priceCeiling)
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

  // Shop availability is a single-select radio-style checkbox.
  function toggleStatus(value: ArtworkStatus) {
    const current = working.statuses[0]
    commitWorking({
      ...working,
      statuses: current === value ? [] : [value],
    })
  }

  // Apply pending slider and dimension values before closing the mobile sheet.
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
      const atFloor = rangeMin <= priceFloor
      const atCeil = rangeMax >= priceCeiling
      next = {
        ...next,
        minPrice: atFloor && atCeil ? undefined : rangeMin,
        maxPrice: atFloor && atCeil ? undefined : rangeMax,
      }
    }

    const shape = next.dimShape
    const dimWidth = parseBrowseDim(widthInput)
    const dimHeight = parseBrowseDim(heightInput)
    const dimDiameter = parseBrowseDim(diameterInput)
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

  // Open mobile filter sheet with a copy of current URL filters.
  function expandSheet() {
    clearPendingCommits()
    const next = cloneFilters(filters)
    setDraft(next)
    syncLocalFields(next)
    workingRef.current = next
    setExpanded(true)
    setSheetOffset(0)
  }

  // Close mobile sheet, optionally committing draft filters to the URL.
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

  function clearPendingCommits() {
    if (commitTimer.current) {
      clearTimeout(commitTimer.current)
      commitTimer.current = null
    }
    if (dimTimer.current) {
      clearTimeout(dimTimer.current)
      dimTimer.current = null
    }
  }

  // Reset all filters from the mobile sheet and close it.
  function clearSheet() {
    clearPendingCommits()
    const cleared = emptyBrowseFilters()
    setDraft(cleared)
    syncLocalFields(cleared)
    workingRef.current = cleared
    onChange(cleared)
    setExpanded(false)
    setSheetOffset(measureSheet())
  }

  // Reset all filters from the desktop sidebar.
  function clearDesktopFilters() {
    clearPendingCommits()
    const cleared = emptyBrowseFilters()
    setDraft(cleared)
    syncLocalFields(cleared)
    workingRef.current = cleared
    onClear()
  }

  // Start drag on the mobile sheet grab handle.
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

  // Newest is the default so we omit it from the URL.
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
        <p className="browse-sidebar__count">
          {panelCount} {panelCount === 1 ? 'piece' : 'pieces'}
        </p>
      </div>

      <div className="browse-sidebar__section">
        <Input
          label={isShop ? 'Listing Search' : 'Portfolio Search'}
          name="catalog-query"
          id="catalog-query"
          value={working.queries.join(' ')}
          placeholder="Title, medium, or category"
          onChange={(event) =>
            commitWorking({
              ...working,
              queries: searchQueryTokens(event.target.value),
            })
          }
        />
      </div>

      {/* Sort commits through commitWorking, which drafts on mobile and writes URL on desktop. */}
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
          {sortOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {!isShop ? (
        // Portfolio only. Shop listings sort and filter by price instead of date made.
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
        // Availability facet counts come from countBrowseFacet over the mapped catalog.
        <section className="browse-sidebar__section" aria-labelledby="browse-filter-status">
          <h3 id="browse-filter-status" className="browse-sidebar__heading">
            Availability
          </h3>
          <FacetOptionList
            options={BROWSE_STATUS_OPTIONS}
            counts={facetCounts.statuses}
            selected={working.statuses}
            onToggle={toggleStatus}
          />
        </section>
      ) : null}

      <section className="browse-sidebar__section" aria-labelledby="browse-filter-category">
        <h3 id="browse-filter-category" className="browse-sidebar__heading">
          Category
        </h3>
        <FacetOptionList
          options={BROWSE_CATEGORY_OPTIONS}
          counts={facetCounts.categories}
          selected={working.categories}
          onToggle={(value) =>
            commitWorking({
              ...working,
              categories: toggleValue(working.categories, value),
            })
          }
        />
      </section>

      {isShop ? (
        // Dual range thumbs write minPrice and maxPrice, clearing both when they span full bounds.
        <section className="browse-sidebar__section" aria-labelledby="browse-filter-price">
          <h3 id="browse-filter-price" className="browse-sidebar__heading">
            Price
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
            <label className="sr-only" htmlFor="browse-price-min">
              Minimum price
            </label>
            <input
              id="browse-price-min"
              className="browse-price-slider__input browse-price-slider__input--min"
              type="range"
              min={priceFloor}
              max={priceCeiling}
              step={BROWSE_PRICE_STEP}
              value={rangeMin}
              aria-valuetext={formatPriceWhole(rangeMin)}
              onChange={(event) => onMinRangeChange(Number(event.target.value))}
            />
            <label className="sr-only" htmlFor="browse-price-max">
              Maximum price
            </label>
            <input
              id="browse-price-max"
              className="browse-price-slider__input browse-price-slider__input--max"
              type="range"
              min={priceFloor}
              max={priceCeiling}
              step={BROWSE_PRICE_STEP}
              value={rangeMax}
              aria-valuetext={formatPriceWhole(rangeMax)}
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
        ) : working.dimShape === 'rectangle' ? (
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
        ) : (
          <p className="browse-sidebar__hint">Choose a shape to filter by size.</p>
        )}
      </section>

      <section className="browse-sidebar__section" aria-labelledby="browse-filter-medium">
        <h3 id="browse-filter-medium" className="browse-sidebar__heading">
          Materials
        </h3>
        <FacetOptionList
          options={BROWSE_MEDIUM_OPTIONS}
          counts={facetCounts.mediums}
          selected={working.mediums}
          onToggle={(value) =>
            commitWorking({
              ...working,
              mediums: toggleValue(working.mediums, value),
            })
          }
        />
      </section>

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
      aria-label={`${isShop ? 'Shop' : 'Portfolio'} filters`}
    >
      {/* Desktop keeps the panel in the layout column. Mobile uses the bottom sheet below. */}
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
