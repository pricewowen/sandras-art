'use client'

import ImageWithFallback from '@/components/ui/ImageWithFallback'
import {
  artworkFieldMaxLength,
  artworkImageAccept,
  artworkImageSizeHint,
} from '@/lib/validation/artwork'
import {
  type ChangeEvent,
  type DragEvent,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react'

export type ArtworkMediaSlot =
  | { key: string; kind: 'existing'; url: string }
  | { key: string; kind: 'file'; file: File }

type ArtworkMediaFieldProps = {
  slots: ArtworkMediaSlot[]
  onSlotsChange: (slots: ArtworkMediaSlot[]) => void
  error?: string
  disabled?: boolean
  sold?: boolean
  maxFiles?: number
}

export default function ArtworkMediaField({
  slots,
  onSlotsChange,
  error,
  disabled = false,
  sold = false,
  maxFiles = artworkFieldMaxLength.images,
}: ArtworkMediaFieldProps) {
  const inputId = useId()
  const errorId = `${inputId}-error`
  const hintId = `${inputId}-hint`
  const inputRef = useRef<HTMLInputElement>(null)
  const [draggingOver, setDraggingOver] = useState(false)
  const [dragIndex, setDragIndex] = useState<number | null>(null)

  const objectUrls = useMemo(
    () =>
      slots.map((slot) =>
        slot.kind === 'file' ? URL.createObjectURL(slot.file) : slot.url,
      ),
    [slots],
  )

  useEffect(() => {
    const created = slots
      .map((slot, index) => (slot.kind === 'file' ? objectUrls[index] : null))
      .filter((url): url is string => Boolean(url))
    return () => {
      for (const url of created) URL.revokeObjectURL(url)
    }
  }, [slots, objectUrls])

  const remaining = Math.max(0, maxFiles - slots.length)
  const canAdd = remaining > 0 && !disabled

  function addFiles(incoming: File[]) {
    if (!canAdd || incoming.length === 0) return
    const next = [...slots]
    for (const file of incoming) {
      if (next.length >= maxFiles) break
      next.push({
        key: `file-${file.name}-${file.size}-${file.lastModified}-${next.length}`,
        kind: 'file',
        file,
      })
    }
    onSlotsChange(next)
  }

  function onInputChange(event: ChangeEvent<HTMLInputElement>) {
    const incoming = event.target.files ? Array.from(event.target.files) : []
    addFiles(incoming)
    event.target.value = ''
  }

  function removeAt(index: number) {
    onSlotsChange(slots.filter((_, i) => i !== index))
  }

  function moveAt(index: number, direction: -1 | 1) {
    const target = index + direction
    if (target < 0 || target >= slots.length) return
    const next = [...slots]
    const [item] = next.splice(index, 1)
    next.splice(target, 0, item)
    onSlotsChange(next)
  }

  function reorder(from: number, to: number) {
    if (from === to || from < 0 || to < 0 || to >= slots.length) return
    const next = [...slots]
    const [item] = next.splice(from, 1)
    next.splice(to, 0, item)
    onSlotsChange(next)
  }

  function onDropZoneDrop(event: DragEvent<HTMLElement>) {
    event.preventDefault()
    setDraggingOver(false)
    if (!canAdd) return
    const files = Array.from(event.dataTransfer.files).filter((file) =>
      file.type.startsWith('image/'),
    )
    addFiles(files)
  }

  const describedBy = [hintId, error ? errorId : null].filter(Boolean).join(' ') || undefined

  return (
    <section className={`artwork-media${sold ? ' artwork-media--sold' : ''}`}>
      <header className="artwork-media__header">
        <div className="artwork-media__heading">
          <label htmlFor={inputId} className="form-field__label artwork-media__label">
            Images
          </label>
          <p id={hintId} className="form-field__hint artwork-media__lede">
            Your first image is the catalog cover. Drag to reorder.
          </p>
        </div>
        <p className="form-field__count artwork-media__count" aria-live="polite">
          {slots.length} / {maxFiles}
        </p>
      </header>

      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={artworkImageAccept}
        multiple
        disabled={!canAdd}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        onChange={onInputChange}
        className="artwork-media__input"
      />

      <button
        type="button"
        className={`artwork-media__dropzone field-control${
          draggingOver ? ' is-dragging' : ''
        }${error ? ' field-control--invalid' : ''}`}
        disabled={!canAdd}
        aria-controls={inputId}
        onClick={() => inputRef.current?.click()}
        onDragEnter={(event) => {
          event.preventDefault()
          if (canAdd) setDraggingOver(true)
        }}
        onDragOver={(event) => {
          event.preventDefault()
          if (canAdd) setDraggingOver(true)
        }}
        onDragLeave={() => setDraggingOver(false)}
        onDrop={onDropZoneDrop}
      >
        <span className="artwork-media__dropzone-title">
          {canAdd ? 'Drop images here, or browse' : 'Image limit reached'}
        </span>
        <span className="artwork-media__dropzone-meta">
          {artworkImageSizeHint}
          {canAdd ? ` · ${remaining} slot${remaining === 1 ? '' : 's'} left` : ''}
        </span>
      </button>

      <ul className="artwork-media__grid" aria-label="Artwork images">
        {Array.from({ length: maxFiles }, (_, index) => {
          const slot = slots[index]
          if (!slot) {
            return (
              <li
                key={`empty-${index}`}
                className="artwork-media__card artwork-media__card--empty"
                aria-hidden
              >
                <div className="artwork-media__thumb artwork-media__thumb--empty" />
                <div className="artwork-media__actions artwork-media__actions--spacer" />
              </li>
            )
          }

          const src = objectUrls[index]
          const label =
            slot.kind === 'file' ? slot.file.name : `Image ${index + 1}`
          return (
            <li
              key={slot.key}
              className={`artwork-media__card${
                dragIndex === index ? ' is-dragging' : ''
              }`}
              draggable={!disabled}
              onDragStart={() => setDragIndex(index)}
              onDragEnd={() => setDragIndex(null)}
              onDragOver={(event) => {
                event.preventDefault()
              }}
              onDrop={(event) => {
                event.preventDefault()
                if (dragIndex == null) return
                reorder(dragIndex, index)
                setDragIndex(null)
              }}
            >
              <div className="artwork-media__thumb">
                <ImageWithFallback
                  src={src}
                  alt=""
                  fill
                  className="object-cover"
                  sizes="200px"
                />
              </div>

              {index === 0 ? (
                <span className="artwork-media__badge">Cover</span>
              ) : (
                <span className="artwork-media__badge artwork-media__badge--muted">
                  {index + 1}
                </span>
              )}

              <div className="artwork-media__actions">
                <button
                  type="button"
                  className="artwork-media__action field-control"
                  aria-label={`Move ${label} earlier`}
                  disabled={disabled || index === 0}
                  onClick={() => moveAt(index, -1)}
                >
                  ←
                </button>
                <button
                  type="button"
                  className="artwork-media__action field-control"
                  aria-label={`Move ${label} later`}
                  disabled={disabled || index >= slots.length - 1}
                  onClick={() => moveAt(index, 1)}
                >
                  →
                </button>
                <button
                  type="button"
                  className="artwork-media__action artwork-media__action--danger field-control"
                  aria-label={`Delete ${label}`}
                  disabled={disabled}
                  onClick={() => removeAt(index)}
                >
                  Delete
                </button>
              </div>
            </li>
          )
        })}
      </ul>

      {error ? (
        <p id={errorId} className="form-field-error" role="alert" aria-live="polite">
          <span className="form-field-error__icon" aria-hidden>
            !
          </span>
          {error}
        </p>
      ) : null}
    </section>
  )
}
