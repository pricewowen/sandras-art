// Numeric bounds helpers used by budget and price sliders.

/** Clamp `value` to the inclusive `[min, max]` range. */
export function clamp(value: number, min: number, max: number) {
  // Raise to min first, then lower to max so out-of-range values land on an edge.
  return Math.min(max, Math.max(min, value))
}

/** Round to `step`, then clamp into `[floor, ceiling]`. */
export function clampToStep(value: number, floor: number, ceiling: number, step: number) {
  // Nearest step tick, then force the result back inside the slider bounds.
  return clamp(Math.round(value / step) * step, floor, ceiling)
}
