// Keep a number inside an inclusive min/max range.
/** Clamp `value` to the inclusive `[min, max]` range. */
export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

// Snap to the nearest step then clamp so sliders stay on valid increments.
/** Round to `step`, then clamp into `[floor, ceiling]`. */
export function clampToStep(value: number, floor: number, ceiling: number, step: number) {
  return clamp(Math.round(value / step) * step, floor, ceiling)
}
