'use client'

// Dual-handle budget slider for the commission project step.
// Parent keeps budgetMin and budgetMax as strings on CommissionFormData.
// Those strings later go through validateCommissionForm, then mapCommissionFormToApi.
// The mapped range becomes part of the create body for submitCommission to commission-service.
import { clamp } from '@/lib/ui'
import { formatPriceWhole } from '@/lib/format'
import {
  COMMISSION_BUDGET_CEILING,
  COMMISSION_BUDGET_FLOOR,
  COMMISSION_BUDGET_STEP,
  formatCommissionBudgetRange,
  parseCommissionBudgetAmount,
} from '@/lib/validation/commission'
import type { CSSProperties } from 'react'

type BudgetRangeSliderProps = {
  budgetMin: string
  budgetMax: string
  error?: string
  // Parent stores budget as strings on CommissionFormData.
  onChange: (budgetMin: string, budgetMax: string) => void
}

export default function BudgetRangeSlider({
  budgetMin,
  budgetMax,
  error,
  onChange,
}: BudgetRangeSliderProps) {
  const floor = COMMISSION_BUDGET_FLOOR
  const ceiling = COMMISSION_BUDGET_CEILING
  // Guard against a zero span if floor and ceiling ever match.
  const span = Math.max(ceiling - floor, 1)

  // Parse string props back to numbers for the range inputs.
  const rangeMin =
    parseCommissionBudgetAmount(budgetMin) ?? COMMISSION_BUDGET_FLOOR
  const rangeMax =
    parseCommissionBudgetAmount(budgetMax) ?? COMMISSION_BUDGET_CEILING

  // CSS custom properties position the filled track between the two handles.
  const minPercent = ((rangeMin - floor) / span) * 100
  const maxPercent = ((rangeMax - floor) / span) * 100
  // Stable ids for aria-describedby on the slider group.
  const errorId = 'budgetRange-error'
  const hintId = 'budgetRange-hint'

  // Min handle cannot move past the current max.
  function onMinChange(value: number) {
    const nextMin = clamp(value, floor, rangeMax)
    // Persist as strings so CommissionFormData stays consistent.
    onChange(String(nextMin), String(rangeMax))
  }

  // Max handle cannot move below the current min.
  function onMaxChange(value: number) {
    const nextMax = clamp(value, rangeMin, ceiling)
    onChange(String(rangeMin), String(nextMax))
  }

  return (
    <div className="form-field">
      <label className="form-field__label" id="budgetRange-label">
        Budget range
        <span className="form-field__required" aria-hidden>
          *
        </span>
      </label>
      <p id={hintId} className="form-field__hint">
        Drag the handles to set your low and high budget.
      </p>
      {/* Live summary shown above the slider track. */}
      <p className="browse-sidebar__price-current" aria-live="polite">
        {formatCommissionBudgetRange(rangeMin, rangeMax)}
      </p>
      <div
        className="browse-price-slider"
        style={
          {
            '--browse-price-min': `${minPercent}%`,
            '--browse-price-max': `${maxPercent}%`,
          } as CSSProperties
        }
        role="group"
        aria-labelledby="budgetRange-label"
        // Hint always. Error id only joins when validation failed.
        aria-describedby={[hintId, error ? errorId : null].filter(Boolean).join(' ')}
      >
        {/* Track and filled range are decorative. The two inputs own the values. */}
        <div className="browse-price-slider__track" aria-hidden />
        <div className="browse-price-slider__range" aria-hidden />
        <label className="sr-only" htmlFor="budgetRange-min">
          Minimum budget
        </label>
        <input
          id="budgetRange-min"
          className="browse-price-slider__input browse-price-slider__input--min"
          type="range"
          min={floor}
          max={ceiling}
          step={COMMISSION_BUDGET_STEP}
          value={rangeMin}
          aria-valuetext={formatPriceWhole(rangeMin)}
          aria-invalid={error ? true : undefined}
          onChange={(event) => onMinChange(Number(event.target.value))}
        />
        <label className="sr-only" htmlFor="budgetRange-max">
          Maximum budget
        </label>
        <input
          id="budgetRange-max"
          className="browse-price-slider__input browse-price-slider__input--max"
          type="range"
          min={floor}
          max={ceiling}
          step={COMMISSION_BUDGET_STEP}
          value={rangeMax}
          aria-valuetext={formatPriceWhole(rangeMax)}
          aria-invalid={error ? true : undefined}
          onChange={(event) => onMaxChange(Number(event.target.value))}
        />
      </div>
      {error ? (
        <p id={errorId} className="form-field-error" role="alert" aria-live="polite">
          <span className="form-field-error__icon" aria-hidden>
            !
          </span>
          {error}
        </p>
      ) : null}
    </div>
  )
}
