'use client'

// Free-text search field above the results range toolbar (catalog and desk lists).
import { Input } from '@/components/ui/Input'

type BrowseResultsSearchProps = {
  id: string
  label: string
  value: string
  placeholder?: string
  onChange: (value: string) => void
}

export default function BrowseResultsSearch({
  id,
  label,
  value,
  placeholder = 'Search…',
  onChange,
}: BrowseResultsSearchProps) {
  return (
    <div className="browse-results__search">
      <Input
        label={label}
        name={id}
        id={id}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  )
}
