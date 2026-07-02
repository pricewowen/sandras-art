'use client'

import type { PortfolioFilter } from '@/types/artwork'

const filters: PortfolioFilter[] = ['All', 'Wall Art', 'Tables']

interface FilterPillsProps {
  active: PortfolioFilter
  onChange: (filter: PortfolioFilter) => void
}

export default function FilterPills({ active, onChange }: FilterPillsProps) {
  return (
    <div
      className="flex gap-2 overflow-x-auto pb-2"
      role="group"
      aria-label="Portfolio category filters"
    >
      {filters.map((filter) => (
        <button
          key={filter}
          type="button"
          className={`filter-pill text-sm ${active === filter ? 'filter-pill-active' : ''}`}
          aria-pressed={active === filter}
          onClick={() => onChange(filter)}
        >
          {filter}
        </button>
      ))}
    </div>
  )
}
