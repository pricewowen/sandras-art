'use client'

import type { PortfolioFilter } from '@/types/artwork'

const filters: PortfolioFilter[] = ['All', 'Wall Art', 'Tables']

interface PortfolioNavProps {
  active: PortfolioFilter
  onChange: (filter: PortfolioFilter) => void
  resultCount: number
}

export default function PortfolioNav({ active, onChange, resultCount }: PortfolioNavProps) {
  return (
    <div className="portfolio-nav-wrap">
      <nav className="portfolio-nav" role="tablist" aria-label="Portfolio categories">
        {filters.map((filter) => (
          <button
            key={filter}
            type="button"
            role="tab"
            aria-selected={active === filter}
            className={`portfolio-nav__item field-control${
              active === filter ? ' portfolio-nav__item--active' : ''
            }`}
            onClick={() => onChange(filter)}
          >
            {filter}
          </button>
        ))}
      </nav>
      <p className="portfolio-nav__count" aria-live="polite">
        {resultCount} work{resultCount === 1 ? '' : 's'}
      </p>
    </div>
  )
}
