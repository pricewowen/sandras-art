'use client'

import { Input } from '@/components/ui/Input'
import {
  clampQuotedTitleCaret,
  formatQuotedTitleMask,
  wrapArtworkTitleQuotes,
} from '@/lib/formatArtworkTitle'
import {
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentProps,
  type KeyboardEvent,
} from 'react'

type QuotedTitleInputProps = Omit<
  ComponentProps<typeof Input>,
  'value' | 'onChange' | 'onBlur' | 'startAdornment' | 'endAdornment'
> & {
  /** Stored title always kept as quoted text. */
  value: string
  onValueChange: (quotedTitle: string) => void
}

/**
 * Phone-mask style title. Value is always "name". Quotes are part of the
 * formatted string and the caret stays between them so arrow keys and typing work.
 */
export default function QuotedTitleInput({
  value,
  onValueChange,
  onFocus,
  ...inputProps
}: QuotedTitleInputProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [caret, setCaret] = useState<number | null>(null)
  const display = value?.startsWith('"') ? value : wrapArtworkTitleQuotes(value ?? '')

  useLayoutEffect(() => {
    if (caret == null || !inputRef.current) return
    const pos = clampQuotedTitleCaret(display, caret)
    inputRef.current.setSelectionRange(pos, pos)
  }, [display, caret])

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const { value: next, caret: nextCaret } = formatQuotedTitleMask(
      event.target.value,
      event.target.selectionStart,
    )
    setCaret(nextCaret)
    onValueChange(next)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    const el = event.currentTarget
    const start = el.selectionStart ?? 0
    const end = el.selectionEnd ?? 0
    const len = el.value.length
    const collapsed = start === end

    if (event.key === 'ArrowLeft' && collapsed && start <= 1) {
      event.preventDefault()
      setCaret(1)
      return
    }
    if (event.key === 'ArrowRight' && collapsed && start >= len - 1) {
      event.preventDefault()
      setCaret(Math.max(1, len - 1))
      return
    }
    if (event.key === 'Home') {
      event.preventDefault()
      setCaret(1)
      return
    }
    if (event.key === 'End') {
      event.preventDefault()
      setCaret(Math.max(1, len - 1))
      return
    }
    if (event.key === 'Backspace' && collapsed && start <= 1) {
      event.preventDefault()
      return
    }
    if (event.key === 'Delete' && collapsed && start >= len - 1) {
      event.preventDefault()
      return
    }
    // Selecting through the opening quote and deleting is fine. Reformat on change handles it.
  }

  function handleSelect() {
    const el = inputRef.current
    if (!el) return
    const start = el.selectionStart ?? 1
    const end = el.selectionEnd ?? 1
    if (start === end) {
      const pos = clampQuotedTitleCaret(el.value, start)
      if (pos !== start) {
        setCaret(pos)
        el.setSelectionRange(pos, pos)
      }
    } else {
      // Clamp selection inside quotes
      const a = clampQuotedTitleCaret(el.value, start)
      const b = clampQuotedTitleCaret(el.value, end)
      if (a !== start || b !== end) el.setSelectionRange(a, b)
    }
  }

  return (
    <Input
      {...inputProps}
      ref={inputRef}
      value={display}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      onSelect={handleSelect}
      onBlur={() => onValueChange(wrapArtworkTitleQuotes(display))}
      onFocus={(event) => {
        const el = event.currentTarget
        const pos = clampQuotedTitleCaret(el.value, el.selectionStart ?? 1)
        setCaret(pos)
        requestAnimationFrame(() => el.setSelectionRange(pos, pos))
        onFocus?.(event)
      }}
    />
  )
}
