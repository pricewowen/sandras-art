// Size filter fields for the browse sidebar: shape select, then width/height or diameter plus unit.
// Local input strings and debounced commits stay in BrowseFiltersSidebar.
// This component only renders the size section markup.

import {
  BROWSE_SHAPE_OPTIONS,
  DIM_UNIT_OPTIONS,
  type DimShapeFilter,
} from '@/lib/browse/browseQuery'
import type { ArtworkDimUnit } from '@/types'

interface BrowseFilterDimensionFieldsProps {
  dimShape: DimShapeFilter | undefined
  currentUnit: ArtworkDimUnit
  widthInput: string
  heightInput: string
  diameterInput: string
  onShapeChange: (value: string) => void
  setWidthInput: (value: string) => void
  setHeightInput: (value: string) => void
  setDiameterInput: (value: string) => void
  scheduleDimCommit: (options: {
    nextWidth?: string
    nextHeight?: string
    nextDiameter?: string
    unit: ArtworkDimUnit
    shape?: DimShapeFilter
  }) => void
}

export default function BrowseFilterDimensionFields({
  dimShape,
  currentUnit,
  widthInput,
  heightInput,
  diameterInput,
  onShapeChange,
  setWidthInput,
  setHeightInput,
  setDiameterInput,
  scheduleDimCommit,
}: BrowseFilterDimensionFieldsProps) {
  return (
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
        value={dimShape ?? ''}
        onChange={(event) => onShapeChange(event.target.value)}
      >
        <option value="">Any shape</option>
        {BROWSE_SHAPE_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      {dimShape === 'circle' ? (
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
      ) : dimShape === 'rectangle' ? (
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
                shape: dimShape,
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
                shape: dimShape,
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
                shape: dimShape,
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
  )
}
