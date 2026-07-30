'use client'

// Masked title input. Stored value is always wrapped in quote characters.
// Typing stays between quotes. Blur rewraps through wrapArtworkTitleQuotes.
// Parent form keeps the quoted string and later sends it in multipart FormData through the BFF.
// This input only updates local form state. It does not save by itself.
import { Input } from '@/components/ui/Input'
import {
  clampQuotedTitleCaret,
  formatQuotedTitleMask,
  wrapArtworkTitleQuotes,
} from '@/lib/format'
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
  'value' | 'onChange' | 'onBlur'
> & {
  // Stored title always kept as quoted text for catalog and FormData.
  value: string
  // Parent ArtworkForm setField receives the quoted string. No BFF call here.
  onValueChange: (quotedTitle: string) => void
}

// Caret stays between quotes so typing and arrow keys feel like a mask.
export default function QuotedTitleInput({
  value,
  onValueChange,
  onFocus,
  ...inputProps
}: QuotedTitleInputProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [caret, setCaret] = useState<number | null>(null)
  // Ensure display always starts with a quote even if parent passed bare text.
  const display = value?.startsWith('"') ? value : wrapArtworkTitleQuotes(value ?? '')

  // Restore caret after React re-renders the masked display string.
  useLayoutEffect(() => {
    if (caret == null || !inputRef.current) return
    const pos = clampQuotedTitleCaret(display, caret)
    inputRef.current.setSelectionRange(pos, pos)
  }, [display, caret])

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    // formatQuotedTitleMask keeps outer quotes and reports the next caret.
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

    // Block caret and deletion from leaving the inner title region.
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
      // Clamp multi select so it never includes the outer quote characters.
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
      // Blur normalizes any mask drift back to quoted title storage.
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
