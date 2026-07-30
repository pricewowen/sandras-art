// Numeric bounds helpers used by budget and price sliders on desk and browse filters.
// Also used by the mobile filter sheet drag offset so the peek handle stays on screen.

// Keep value inside the inclusive min and max range.
export function clamp(value: number, min: number, max: number) {
  // Raise to min first, then lower to max so out-of-range values land on an edge.
  return Math.min(max, Math.max(min, value))
}

// Round to the nearest step tick, then force the result back inside floor and ceiling.
export function clampToStep(value: number, floor: number, ceiling: number, step: number) {
  // Result goes back into dual-thumb filter state as minPrice, maxPrice, or budget thumbs.
  return clamp(Math.round(value / step) * step, floor, ceiling)
}
