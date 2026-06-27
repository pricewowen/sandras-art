'use client'

import {
  type ShopTag,
  type ShopTagType,
  createShopTag,
  isTagActive,
  suggestedShopTags,
} from '@/lib/shop/filters'

interface ShopToolbarProps {
  search: string
  onSearchChange: (value: string) => void
  activeTags: ShopTag[]
  onToggleTag: (tag: ShopTag) => void
  onRemoveTag: (tagId: string) => void
  onClearAll: () => void
  resultCount: number
  totalCount: number
}

const tagTypeLabels: Record<ShopTagType, string> = {
  category: 'Category',
  medium: 'Medium',
  price: 'Price',
}

export default function ShopToolbar({
  search,
  onSearchChange,
  activeTags,
  onToggleTag,
  onRemoveTag,
  onClearAll,
  resultCount,
  totalCount,
}: ShopToolbarProps) {
  const hasFilters = activeTags.length > 0 || search.trim().length > 0

  return (
    <div className="shop-toolbar">
      <div className="shop-toolbar__search">
        <label htmlFor="shop-search" className="sr-only">
          Search shop pieces
        </label>
        <span className="shop-toolbar__search-icon" aria-hidden>
          ⌕
        </span>
        <input
          id="shop-search"
          type="search"
          className="shop-toolbar__input field-control"
          placeholder="Search by title, medium, or dimensions…"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          autoComplete="off"
        />
      </div>

      <div className="shop-toolbar__filters">
        <p className="shop-toolbar__label">Filter by</p>
        <div className="shop-suggested-tags" role="group" aria-label="Suggested filters">
          {suggestedShopTags.map((tag) => {
            const active = isTagActive(activeTags, tag.type, tag.value)
            return (
              <button
                key={`${tag.type}-${tag.value}`}
                type="button"
                className={`shop-suggested-tag shop-suggested-tag--${tag.type}${
                  active ? ' shop-suggested-tag--active' : ''
                } field-control`}
                aria-pressed={active}
                onClick={() => onToggleTag(createShopTag(tag.type, tag.label, tag.value))}
              >
                {tag.label}
              </button>
            )
          })}
        </div>
      </div>

      {activeTags.length > 0 ? (
        <div className="shop-toolbar__active" aria-label="Active filters">
          <p className="shop-toolbar__label">Active filters</p>
          <ul className="shop-active-tags">
            {activeTags.map((tag) => (
              <li key={tag.id}>
                <span className={`shop-tag shop-tag--${tag.type}`}>
                  <span className="shop-tag__type">{tagTypeLabels[tag.type]}</span>
                  <span className="shop-tag__label">{tag.label}</span>
                  <button
                    type="button"
                    className="shop-tag__remove field-control"
                    aria-label={`Remove ${tag.label} filter`}
                    onClick={() => onRemoveTag(tag.id)}
                  >
                    ×
                  </button>
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="shop-toolbar__meta">
        <p className="shop-toolbar__count" aria-live="polite">
          {hasFilters
            ? `${resultCount} of ${totalCount} piece${totalCount === 1 ? '' : 's'}`
            : `${totalCount} piece${totalCount === 1 ? '' : 's'} available`}
        </p>
        {hasFilters ? (
          <button type="button" className="shop-toolbar__clear field-control" onClick={onClearAll}>
            Clear all
          </button>
        ) : null}
      </div>
    </div>
  )
}
