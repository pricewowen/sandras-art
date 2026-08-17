'use client'

// Shared chrome for desk/catalog filter sidebars: desktop panel column plus the mobile
// bottom sheet (backdrop, drag handle, scroll body, clear/apply footer).
// Filter state, URL commits, and the panel body stay owned by each caller
// (BrowseFiltersSidebar, AdminDeskFiltersSidebar). This component only renders the shell.
// Browse callers rewrite catalog URL filters on apply. This shell never talks to the API.
import type { PointerEvent as ReactPointerEvent, ReactNode, RefObject } from 'react'

interface FilterSidebarShellProps {
  // Announces the sidebar's purpose (e.g. "Shop filters", "Order filters").
  ariaLabel: string
  // Desktop keeps the panel in the layout column. Mobile swaps to the bottom sheet.
  isMobile: boolean
  // Shared panel body (header, sort, facets) rendered in both desktop and mobile scroll area.
  panel: ReactNode
  // Sheet id and dialog title/body ids let each caller keep unique DOM ids per instance.
  sheetId: string
  dialogTitleId: string
  bodyId: string
  expanded: boolean
  isDragging: boolean
  // translateY in px driving the sheet's collapsed/expanded/dragging position.
  sheetOffset: number
  dialogRef: RefObject<HTMLDivElement>
  handleRef: RefObject<HTMLButtonElement>
  onHandlePointerDown: (event: ReactPointerEvent<HTMLButtonElement>) => void
  onHandlePointerMove: (event: ReactPointerEvent<HTMLButtonElement>) => void
  onHandlePointerUp: (event: ReactPointerEvent<HTMLButtonElement>) => void
  onBackdropClick: () => void
  // Chip on the handle shows how many constraint filters are active (sort excluded by caller).
  activeChipCount: number
  // Formatted "N pieces" / "N orders" copy shown on the handle's trailing side.
  handleCountLabel: string
  clearLabel: string
  onClear: () => void
  // True when there is nothing to clear. The footer then hides the Clear control.
  hideClear: boolean
  applyLabel: string
  onApply: () => void
}

/** Desktop panel column plus the mobile bottom sheet shared by filter sidebars. */
export default function FilterSidebarShell({
  ariaLabel,
  isMobile,
  panel,
  sheetId,
  dialogTitleId,
  bodyId,
  expanded,
  isDragging,
  sheetOffset,
  dialogRef,
  handleRef,
  onHandlePointerDown,
  onHandlePointerMove,
  onHandlePointerUp,
  onBackdropClick,
  activeChipCount,
  handleCountLabel,
  clearLabel,
  onClear,
  hideClear,
  applyLabel,
  onApply,
}: FilterSidebarShellProps) {
  return (
    <aside className="browse-sidebar" aria-label={ariaLabel}>
      {/* Desktop keeps the panel in the layout column. Mobile uses the bottom sheet below. */}
      {!isMobile ? (
        <div className="browse-sidebar__body browse-sidebar__body--desktop">{panel}</div>
      ) : null}

      {isMobile ? (
        <div
          className={`browse-filter-sheet${expanded ? ' browse-filter-sheet--expanded' : ''}${
            isDragging ? ' browse-filter-sheet--dragging' : ''
          }`}
          id={sheetId}
        >
          {/* Dimmed area closes the sheet. tabIndex only when open so it is not a stray tab stop. */}
          <button
            type="button"
            className="browse-filter-sheet__backdrop"
            aria-label="Close filters"
            tabIndex={expanded ? 0 : -1}
            onClick={onBackdropClick}
          />
          <div
            ref={dialogRef}
            className="browse-filter-sheet__dialog"
            role="dialog"
            aria-modal={expanded}
            aria-labelledby={dialogTitleId}
            // sheetOffset is translateY only. X stays 0 so the full-bleed sheet does not need centering.
            style={{ transform: `translate3d(0, ${sheetOffset}px, 0)` }}
          >
            {/* Drag handle: pointer events stay in the caller so both sidebars share one shell. */}
            <button
              type="button"
              ref={handleRef}
              className="browse-filter-sheet__handle"
              aria-expanded={expanded}
              aria-controls={bodyId}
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
                  <span className="browse-filter-sheet__handle-pieces">{handleCountLabel}</span>
                </span>
              </span>
            </button>

            <div className="browse-filter-sheet__body" id={bodyId}>
              {/* Same panel ReactNode as desktop, scrolled inside the sheet. */}
              <div className="browse-filter-sheet__scroll">{panel}</div>
              {/* Clear resets draft filters. Apply commits them to the URL and usually collapses. */}
              <div className="browse-filter-sheet__footer">
                {/* Hide Clear when idle so it is not a low-contrast disabled control. */}
                {!hideClear ? (
                  <button
                    type="button"
                    className="browse-sidebar__clear browse-filter-sheet__clear-link"
                    onClick={onClear}
                  >
                    {clearLabel}
                  </button>
                ) : null}
                <button
                  type="button"
                  className="btn-pill btn-pill--primary browse-filter-sheet__apply"
                  onClick={onApply}
                >
                  {applyLabel}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </aside>
  )
}
