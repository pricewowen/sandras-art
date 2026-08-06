'use client'

// Filter sidebar for shop and portfolio catalog pages. Committed filters live in the
// catalog URL, which stays the source of truth. Desktop writes changes straight to the
// URL, mobile drafts locally in a sheet until Apply, then writes once. Facet counts come
// from GET /artworks/facets, and changing filters resets the parent back to page 1.
import { clampToStep } from '@/lib/ui'
import {
  BROWSE_CATEGORY_OPTIONS,
  BROWSE_PRICE_STEP,
  BROWSE_STATUS_OPTIONS,
  catalogSortOptionsForMode,
  countActiveBrowseFilters,
  emptyBrowseFilters,
  filtersHaveActive,
  parseBrowseDim,
  type BrowseFilters,
  type DimShapeFilter,
  type CatalogSort,
} from '@/lib/browse/browseQuery'
import type { BrowseFacetCounts } from '@/hooks/useCatalogBrowse'
import { formatPriceWhole } from '@/lib/format'
import { Input } from '@/components/ui/Input'
import { Placeholders } from '@/lib/copy/placeholders'
import FilterSidebarShell from '@/components/filters/FilterSidebarShell'
import BrowseFilterChips from '@/components/browse/BrowseFilterChips'
import BrowseFilterCombobox from '@/components/browse/BrowseFilterCombobox'
import BrowseFilterDimensionFields from '@/components/browse/BrowseFilterDimensionFields'
import { useFilterSheet } from '@/hooks/useFilterSheet'
import { searchQueryTokens } from '@/lib/search/artworkSearchText'
import type { ArtworkDimUnit, ArtworkListing } from '@/types'
import type { ArtworkStatus } from '@/types/artwork'
import { useCallback, useEffect, useId, useMemo, useRef, useState, type CSSProperties } from 'react'

interface BrowseFiltersSidebarProps {
  // 'shop' shows price and availability. 'portfolio' shows date made instead.
  mode: ArtworkListing
  // Committed filters mirrored from the catalog URL query string.
  filters: BrowseFilters
  // Server total match count for the current URL filters. Shown in the sidebar header.
  resultCount: number
  /** Chip counts for the committed URL filters from /artworks/facets. */
  facetCounts: BrowseFacetCounts
  /** Live match count for draft filters inside the mobile sheet (does not rewrite the URL yet). */
  loadPreviewCount?: (draft: BrowseFilters) => Promise<number>
  /** Chip counts while the mobile sheet edits a draft. */
  loadDraftFacetCounts?: (draft: BrowseFilters) => Promise<BrowseFacetCounts>
  // Portfolio date inputs clamp to these bounds from the facets API.
  dateBounds?: { min?: string; max?: string }
  // Shop price slider floor and ceiling from facets API.
  priceBounds: { min: number; max: number }
  // Writes filters into the URL (desktop) or after Show pieces (mobile). Parent refetches the server page.
  onChange: (next: BrowseFilters) => void
  // Desktop clear. Parent resets URL filters to empty defaults.
  onClear: () => void
  /**
   * When true, zero-count facet checkboxes stay enabled (API down / unavailable).
   * Visitors can still change filters and retry without a dead sidebar.
   */
  catalogUnavailable?: boolean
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
    styles: [...filters.styles],
    queries: [...filters.queries],
    statuses: [...filters.statuses],
  }
}

// Turns a facet count map into sorted option objects, keeping any already-selected value even if its count is now missing.
function optionsFromCounts(
  counts: Record<string, number>,
  selected: readonly string[],
): { value: string; label: string }[] {
  const seen = new Set<string>()
  const options: { value: string; label: string }[] = []
  for (const name of [...Object.keys(counts), ...selected]) {
    const key = name.toLowerCase()
    if (!name.trim() || seen.has(key)) continue
    seen.add(key)
    options.push({ value: name, label: name })
  }
  return options.sort((a, b) =>
    a.label.localeCompare(b.label, undefined, { sensitivity: 'base' }),
  )
}

// Owns both the desktop sidebar and the mobile filter sheet. isMobile and expanded (from useFilterSheet) decide which chrome renders.
export default function BrowseFiltersSidebar({
  mode,
  filters,
  resultCount,
  facetCounts: committedFacetCounts,
  loadPreviewCount,
  loadDraftFacetCounts,
  dateBounds,
  priceBounds,
  onChange,
  onClear,
  catalogUnavailable = false,
}: BrowseFiltersSidebarProps) {
  const titleId = useId()
  const [draft, setDraft] = useState<BrowseFilters>(() => cloneFilters(filters))
  const [rangeMin, setRangeMin] = useState(filters.minPrice ?? priceBounds.min)
  const [rangeMax, setRangeMax] = useState(filters.maxPrice ?? priceBounds.max)
  const [widthInput, setWidthInput] = useState(dimFieldValue(filters.dimWidth))
  const [heightInput, setHeightInput] = useState(dimFieldValue(filters.dimHeight))
  const [diameterInput, setDiameterInput] = useState(dimFieldValue(filters.dimDiameter))
  const [sheetCount, setSheetCount] = useState(resultCount)
  const [draftFacetCounts, setDraftFacetCounts] = useState<BrowseFacetCounts | null>(null)
  const commitTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const dimTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const previewTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const workingRef = useRef(filters)

  const isShop = mode === 'shop'
  // Price and availability filters only apply to shop listings.
  // Portfolio skips those sections and shows date made instead.
  const priceFloor = priceBounds.min
  const priceCeiling = priceBounds.max
  // Sort option lists differ. Shop can sort by price. Portfolio cannot.
  const sortOptions = catalogSortOptionsForMode(mode)
  const active = filtersHaveActive(filters, mode)
  const sheetActive = filtersHaveActive(draft, mode)

  // Reset slider and dimension inputs when URL filters change.
  // Called whenever the committed URL filters change, or when the mobile sheet opens or is cancelled, so local text inputs always match the source of truth.
  const syncLocalFields = useCallback((next: BrowseFilters) => {
    setRangeMin(next.minPrice ?? priceFloor)
    setRangeMax(next.maxPrice ?? priceCeiling)
    setWidthInput(dimFieldValue(next.dimWidth))
    setHeightInput(dimFieldValue(next.dimHeight))
    setDiameterInput(dimFieldValue(next.dimDiameter))
  }, [priceFloor, priceCeiling])

  // Mobile sheet mechanics (mobile detection, expand/collapse, drag) live in the shared hook.
  // Draft cloning and commit logic here stay specific to browse filters.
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
      clearPendingCommits()
      const next = cloneFilters(filters)
      setDraft(next)
      syncLocalFields(next)
      workingRef.current = next
    },
    onCollapse: (apply) => {
      if (apply) {
        onChange(flushDraftFromLocalFields())
      } else {
        clearPendingCommits()
        syncLocalFields(filters)
      }
    },
    remeasureDeps: [sheetCount, draft, filters],
  })
  const expandedRef = useRef(expanded)
  useEffect(() => {
    expandedRef.current = expanded
  }, [expanded])

  // Falls back to newest if the stored sort value is not valid for this mode (for example a price sort left over after switching from shop to portfolio).
  const rawSort = (expanded ? draft.sort : filters.sort) ?? 'newest'
  const workingSort: CatalogSort = sortOptions.some((option) => option.value === rawSort)
    ? rawSort
    : 'newest'
  const activeChipCount = useMemo(
    () => countActiveBrowseFilters(filters, mode, { excludeSort: true }),
    [filters, mode],
  )

  // Committed URL facets from the parent. Draft facets while the mobile sheet is open.
  const rawFacetCounts = expanded && draftFacetCounts ? draftFacetCounts : committedFacetCounts
  const working = expanded ? draft : filters
  const facetCounts = useMemo(() => {
    const categories = { ...rawFacetCounts.categories }
    const statuses: Record<string, number> = {}
    for (const option of BROWSE_CATEGORY_OPTIONS) {
      if (categories[option.value] == null) categories[option.value] = 0
    }
    // Keep selected chips visible even if the current facet map omits a zero count.
    for (const selected of working.categories) {
      if (categories[selected] == null) {
        const match = Object.keys(categories).find(
          (k) => k.toLowerCase() === selected.toLowerCase(),
        )
        if (!match) categories[selected] = 0
      }
    }
    const mediums = { ...rawFacetCounts.mediums }
    const styles = { ...rawFacetCounts.styles }
    for (const selected of working.mediums) {
      if (mediums[selected] == null) {
        const match = Object.keys(mediums).find((k) => k.toLowerCase() === selected.toLowerCase())
        if (!match) mediums[selected] = 0
      }
    }
    for (const selected of working.styles) {
      if (styles[selected] == null) {
        const match = Object.keys(styles).find((k) => k.toLowerCase() === selected.toLowerCase())
        if (!match) styles[selected] = 0
      }
    }
    if (mode === 'shop') {
      for (const option of BROWSE_STATUS_OPTIONS) {
        statuses[option.value] = rawFacetCounts.statuses[option.value] ?? 0
      }
    }
    return { categories, mediums, styles, statuses }
  }, [rawFacetCounts, mode, working.categories, working.mediums, working.styles])

  // Materials and style options both reuse optionsFromCounts. Category is a fixed chip list from BROWSE_CATEGORY_OPTIONS instead.
  const mediumOptions = useMemo(
    () => optionsFromCounts(facetCounts.mediums, working.mediums),
    [facetCounts.mediums, working.mediums],
  )
  const styleOptions = useMemo(
    () => optionsFromCounts(facetCounts.styles, working.styles),
    [facetCounts.styles, working.styles],
  )

  // Debounced draft match count + chip counts for the mobile filter sheet.
  useEffect(() => {
    // Sheet is closed, no draft preview to compute. Fall back to the committed server count and counts.
    if (!expanded) {
      setSheetCount(resultCount)
      setDraftFacetCounts(null)
      return
    }
    // Parent did not wire up preview loaders, so the sheet just mirrors the committed result count.
    if (!loadPreviewCount && !loadDraftFacetCounts) {
      setSheetCount(resultCount)
      return
    }
    if (previewTimer.current) clearTimeout(previewTimer.current)
    let cancelled = false
    // Waits 280ms after the last draft edit before asking the parent for a fresh preview count and facet counts.
    previewTimer.current = setTimeout(() => {
      void (async () => {
        try {
          const [count, counts] = await Promise.all([
            loadPreviewCount ? loadPreviewCount(draft) : Promise.resolve(resultCount),
            loadDraftFacetCounts
              ? loadDraftFacetCounts(draft)
              : Promise.resolve(null as BrowseFacetCounts | null),
          ])
          if (cancelled) return
          setSheetCount(count)
          if (counts) setDraftFacetCounts(counts)
        } catch {
          if (!cancelled) setSheetCount(resultCount)
        }
      })()
    }, 280)
    return () => {
      cancelled = true
      if (previewTimer.current) clearTimeout(previewTimer.current)
    }
  }, [expanded, draft, loadPreviewCount, loadDraftFacetCounts, resultCount])

  useEffect(() => {
    if (!expanded) setSheetCount(resultCount)
  }, [resultCount, expanded])

  // Sync local inputs from committed URL filters when the sheet is closed.
  useEffect(() => {
    if (expanded) return
    workingRef.current = filters
    syncLocalFields(filters)
  }, [filters, expanded, priceFloor, priceCeiling, syncLocalFields])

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

  // Mobile sheet stores draft locally. Desktop commits to the catalog URL immediately.
  // Every filter change funnels through here so mobile draft versus desktop URL write stays a single decision point.
  function commitWorking(next: BrowseFilters) {
    if (expandedRef.current) {
      setDraft(next)
      return
    }
    // Parent commitFilters soft-writes searchParams with replaceState, clears stale ?page=, then refetches.
    onChange(next)
  }

  // Debounce price slider commits so URL updates do not fire on every pixel.
  // Mobile writes straight to the draft (no debounce needed there, Apply flushes it later). Desktop debounces 180ms so dragging the slider does not spam the URL.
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
    // Blank option clears the shape and both dimension fields below.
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

  // Keeps the low thumb at least one step below the high thumb, then debounces the URL write.
  function onMinRangeChange(value: number) {
    const nextMin = clampPrice(Math.min(value, rangeMax - BROWSE_PRICE_STEP), priceFloor, priceCeiling)
    setRangeMin(nextMin)
    schedulePriceCommit(nextMin, rangeMax)
  }

  // Keeps the high thumb at least one step above the low thumb, then debounces the URL write.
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
  // Selecting the same status again clears it, since only one availability value can be active at a time.
  function toggleStatus(value: ArtworkStatus) {
    const current = working.statuses[0]
    commitWorking({
      ...working,
      statuses: current === value ? [] : [value],
    })
  }

  // Category is a fixed two-option checkbox list (Wall Art, Tables). Either or both can be active at once.
  function toggleCategory(value: string) {
    const exists = working.categories.some((v) => v.toLowerCase() === value.toLowerCase())
    commitWorking({
      ...working,
      categories: exists
        ? working.categories.filter((v) => v.toLowerCase() !== value.toLowerCase())
        : [...working.categories, value],
    })
  }

  // Apply pending slider and dimension values before closing the mobile sheet.
  // Reads the slider and dimension inputs one last time and folds them into the draft before Apply commits it, since those inputs are debounced and may not have landed in state yet.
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

  // Commit draft values to the parent handler or catalog URL.
  // Cancels any in-flight debounce timers so a stale commit cannot fire after the sheet closes or resets.
  function clearPendingCommits() {
    if (commitTimer.current) {
      clearTimeout(commitTimer.current)
      commitTimer.current = null
    }
    if (dimTimer.current) {
      clearTimeout(dimTimer.current)
      dimTimer.current = null
    }
    if (previewTimer.current) {
      clearTimeout(previewTimer.current)
      previewTimer.current = null
    }
  }

  // Reset all filters from the mobile sheet and close it.
  // Mobile Clear all: resets the draft and immediately calls onChange so the URL updates without waiting for a separate Apply tap.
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
  // Desktop Clear all filters: resets local draft state too so the two stay in sync if the sheet opens next.
  function clearDesktopFilters() {
    clearPendingCommits()
    const cleared = emptyBrowseFilters()
    setDraft(cleared)
    syncLocalFields(cleared)
    workingRef.current = cleared
    onClear()
  }

  // Newest is the default so we omit it from the URL query string.
  function setSort(sort: CatalogSort) {
    commitWorking({
      ...working,
      sort: sort === 'newest' ? undefined : sort,
    })
  }

  const currentUnit = working.dimUnit || 'in'
  const panelCount = expanded ? sheetCount : resultCount

  // Shared markup for both desktop sidebar and the mobile sheet body, handed to FilterSidebarShell below.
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
          placeholder={Placeholders.search}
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
        // Portfolio only. Keep date directly under sort before category facets.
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

            {/* Remaining order mirrors the admin artwork form: category, then shape and size, then price, then status, then materials, then style. */}
      <section className="browse-sidebar__section" aria-labelledby="browse-filter-category">
        <h3 id="browse-filter-category" className="browse-sidebar__heading">
          Category
        </h3>
        <BrowseFilterChips
          options={BROWSE_CATEGORY_OPTIONS}
          counts={facetCounts.categories}
          selected={working.categories}
          onToggle={toggleCategory}
          allowEmptyFacets={catalogUnavailable}
        />
      </section>

      <BrowseFilterDimensionFields
        dimShape={working.dimShape}
        currentUnit={currentUnit}
        widthInput={widthInput}
        heightInput={heightInput}
        diameterInput={diameterInput}
        onShapeChange={onShapeChange}
        setWidthInput={setWidthInput}
        setHeightInput={setHeightInput}
        setDiameterInput={setDiameterInput}
        scheduleDimCommit={scheduleDimCommit}
      />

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

      {isShop ? (
        // Availability facet counts come from GET /artworks/facets statusCounts.
        <section className="browse-sidebar__section" aria-labelledby="browse-filter-status">
          <h3 id="browse-filter-status" className="browse-sidebar__heading">
            Availability
          </h3>
          <BrowseFilterChips
            options={BROWSE_STATUS_OPTIONS}
            counts={facetCounts.statuses}
            selected={working.statuses}
            onToggle={toggleStatus}
            allowEmptyFacets={catalogUnavailable}
          />
        </section>
      ) : null}

      <section className="browse-sidebar__section" aria-labelledby="browse-filter-medium">
        <h3 id="browse-filter-medium" className="browse-sidebar__heading">
          Materials
        </h3>
        {mediumOptions.length === 0 ? (
          <p className="browse-sidebar__empty">No materials in this catalog yet.</p>
        ) : (
          <BrowseFilterCombobox
            label="Materials"
            id="browse-filter-medium-input"
            options={mediumOptions}
            counts={facetCounts.mediums}
            selected={working.mediums}
            onChange={(next) =>
              commitWorking({
                ...working,
                mediums: next,
              })
            }
            allowEmptyFacets={catalogUnavailable}
          />
        )}
      </section>

      <section className="browse-sidebar__section" aria-labelledby="browse-filter-style">
        <h3 id="browse-filter-style" className="browse-sidebar__heading">
          Style
        </h3>
        {styleOptions.length === 0 ? (
          <p className="browse-sidebar__empty">No styles in this catalog yet.</p>
        ) : (
          <BrowseFilterCombobox
            label="Style"
            id="browse-filter-style-input"
            options={styleOptions}
            counts={facetCounts.styles}
            selected={working.styles}
            onChange={(next) =>
              commitWorking({
                ...working,
                styles: next,
              })
            }
            allowEmptyFacets={catalogUnavailable}
          />
        )}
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

  const handleCount = expanded ? sheetCount : resultCount

  return (
    <FilterSidebarShell
      ariaLabel={`${isShop ? 'Shop' : 'Portfolio'} filters`}
      isMobile={isMobile}
      panel={panel}
      sheetId="browse-filter-sheet"
      dialogTitleId={titleId}
      bodyId="browse-filter-sheet-body"
      expanded={expanded}
      isDragging={isDragging}
      sheetOffset={sheetOffset}
      dialogRef={dialogRef}
      handleRef={handleRef}
      onHandlePointerDown={onHandlePointerDown}
      onHandlePointerMove={onHandlePointerMove}
      onHandlePointerUp={onHandlePointerUp}
      onBackdropClick={() => collapseSheet(false)}
      activeChipCount={activeChipCount}
      handleCountLabel={`${handleCount} ${handleCount === 1 ? 'piece' : 'pieces'}`}
      clearLabel="Clear all"
      onClear={clearSheet}
      clearDisabled={!sheetActive && !active}
      applyLabel={`Show ${sheetCount} ${sheetCount === 1 ? 'piece' : 'pieces'}`}
      onApply={() => collapseSheet(true)}
    />
  )
}
