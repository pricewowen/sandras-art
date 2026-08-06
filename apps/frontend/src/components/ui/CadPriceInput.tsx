'use client'

// Masked CAD price input. Display is always CA$…, parent value stays numeric-only.
// Used on admin listing and quote forms. Parent onValueChange receives the bare amount
// which later goes into create/update artwork or commission quote API bodies.
// When the amount is empty, a muted example (placeholder / Placeholders.price) sits after CA$.
import { Input } from '@/components/ui/Input'
import { Placeholders } from '@/lib/copy/placeholders'
import {
  CAD_PRICE_PREFIX,
  clampCadPriceCaret,
  formatCadPriceMask,
  stripCadPricePrefix,
  wrapCadPricePrefix,
} from '@/lib/format'
import {
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentProps,
  type KeyboardEvent,
} from 'react'

type CadPriceInputProps = Omit<
  ComponentProps<typeof Input>,
  'value' | 'onChange' | 'onBlur' | 'type' | 'afterInput'
> & {
  /** Amount only (no CA$). */
  value: string
  onValueChange: (amount: string) => void
}

/**
 * Controlled CAD amount field.
 * Parent keeps the bare amount string. This component owns the CA$ display mask.
 * Used on admin listing and quote forms, not on the public shop purchase form.
 */
export default function CadPriceInput({
  value,
  onValueChange,
  onFocus,
  maxLength,
  placeholder = Placeholders.price,
  className = '',
  ...inputProps
}: CadPriceInputProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  // Pending caret index applied after React commits the masked display value.
  const [caret, setCaret] = useState<number | null>(null)
  const amount = value ?? ''
  // wrapCadPricePrefix always puts CA$ in front of the parent amount.
  const display = wrapCadPricePrefix(amount)
  // maxLength applies to the amount only. Display length includes the CA$ prefix.
  const displayMaxLength =
    maxLength != null ? CAD_PRICE_PREFIX.length + maxLength : undefined
  const showAmountHint = amount.length === 0
  const amountHint =
    typeof placeholder === 'string' && placeholder.length > 0
      ? placeholder
      : Placeholders.price

  // After each masked paint, restore the caret so it never sits inside CA$.
  useLayoutEffect(() => {
    if (caret == null || !inputRef.current) return
    const pos = clampCadPriceCaret(display, caret)
    inputRef.current.setSelectionRange(pos, pos)
  }, [display, caret])

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    // formatCadPriceMask cleans digits and returns where the caret should land.
    const { value: nextDisplay, caret: nextCaret } = formatCadPriceMask(
      event.target.value,
      event.target.selectionStart,
    )
    let nextAmount = stripCadPricePrefix(nextDisplay)
    // Truncate the amount side when the parent set a digit cap.
    if (maxLength != null && nextAmount.length > maxLength) {
      nextAmount = nextAmount.slice(0, maxLength)
    }
    setCaret(nextCaret)
    onValueChange(nextAmount)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    const el = event.currentTarget
    const start = el.selectionStart ?? 0
    const end = el.selectionEnd ?? 0
    const collapsed = start === end
    const prefixLen = CAD_PRICE_PREFIX.length

    // ArrowLeft at or inside the prefix stops on the first amount digit.
    if (event.key === 'ArrowLeft' && collapsed && start <= prefixLen) {
      event.preventDefault()
      setCaret(prefixLen)
      return
    }
    // Home jumps to the start of the amount, not the start of CA$.
    if (event.key === 'Home') {
      event.preventDefault()
      setCaret(prefixLen)
      return
    }
    // Backspace must not erase characters from the fixed CA$ prefix.
    if (event.key === 'Backspace' && collapsed && start <= prefixLen) {
      event.preventDefault()
      return
    }
    // Selection that overlaps the prefix becomes a delete of the amount only.
    if (event.key === 'Backspace' && !collapsed && start < prefixLen) {
      event.preventDefault()
      const nextAmount = stripCadPricePrefix(el.value.slice(end))
      setCaret(prefixLen)
      onValueChange(nextAmount)
      return
    }
    // Delete with a selection into the prefix keeps CA$ and rebuilds the amount.
    if (event.key === 'Delete' && !collapsed && start < prefixLen) {
      event.preventDefault()
      const nextAmount = stripCadPricePrefix(el.value.slice(0, start) + el.value.slice(end))
      setCaret(prefixLen)
      onValueChange(nextAmount)
    }
  }

  function handleSelect() {
    const el = inputRef.current
    if (!el) return
    const start = el.selectionStart ?? CAD_PRICE_PREFIX.length
    const end = el.selectionEnd ?? CAD_PRICE_PREFIX.length
    if (start === end) {
      // Collapsed caret is clamped out of the prefix region.
      const pos = clampCadPriceCaret(el.value, start)
      if (pos !== start) {
        setCaret(pos)
        el.setSelectionRange(pos, pos)
      }
    } else {
      // Dragged ranges may start in the prefix. Clamp the left edge only.
      const a = clampCadPriceCaret(el.value, start)
      const b = Math.max(a, end)
      if (a !== start || b !== end) el.setSelectionRange(a, b)
    }
  }

  return (
    <Input
      {...inputProps}
      ref={inputRef}
      type="text"
      inputMode="decimal"
      maxLength={displayMaxLength}
      value={display}
      className={`cad-price-input ${className}`.trim()}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      onSelect={handleSelect}
      // Blur re-strips so the parent never keeps a masked string.
      onBlur={() => onValueChange(stripCadPricePrefix(display))}
      onFocus={(event) => {
        const el = event.currentTarget
        // Focus lands on the amount, then the next frame re-applies selection.
        const pos = clampCadPriceCaret(
          el.value,
          el.selectionStart ?? CAD_PRICE_PREFIX.length,
        )
        setCaret(pos)
        requestAnimationFrame(() => el.setSelectionRange(pos, pos))
        onFocus?.(event)
      }}
      // Native placeholder never shows while value is CA$; soft hint covers empty amount.
      afterInput={
        showAmountHint ? (
          <span className="cad-price-input__hint" aria-hidden="true">
            {amountHint}
          </span>
        ) : null
      }
    />
  )
}
