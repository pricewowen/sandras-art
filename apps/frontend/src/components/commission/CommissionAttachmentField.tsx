'use client'

import ImageWithFallback from '@/components/ui/ImageWithFallback'
import {
  commissionAttachmentAccept,
  commissionFieldMaxLength,
} from '@/lib/validation/commission'
import {
  type ChangeEvent,
  type DragEvent,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react'

type CommissionAttachmentFieldProps = {
  files: File[]
  onFilesChange: (files: File[]) => void
  error?: string
  disabled?: boolean
  maxFiles?: number
  /** Stable id when the parent needs to focus this control on validation errors. */
  inputId?: string
}

/**
 * Customer reference photos — same visual language as admin ArtworkMediaField,
 * without reorder (order is not meaningful for commission references).
 */
export default function CommissionAttachmentField({
  files,
  onFilesChange,
  error,
  disabled = false,
  maxFiles = commissionFieldMaxLength.attachments,
  inputId: inputIdProp,
}: CommissionAttachmentFieldProps) {
  const generatedId = useId()
  const inputId = inputIdProp ?? generatedId
  const errorId = `${inputId}-error`
  const hintId = `${inputId}-hint`
  const inputRef = useRef<HTMLInputElement>(null)
  const [draggingOver, setDraggingOver] = useState(false)

  const objectUrls = useMemo(
    () => files.map((file) => URL.createObjectURL(file)),
    [files],
  )

  useEffect(() => {
    return () => {
      for (const url of objectUrls) URL.revokeObjectURL(url)
    }
  }, [objectUrls])

  const remaining = Math.max(0, maxFiles - files.length)
  const canAdd = remaining > 0 && !disabled

  function addFiles(incoming: File[]) {
    if (!canAdd || incoming.length === 0) return
    const next = [...files]
    for (const file of incoming) {
      if (next.length >= maxFiles) break
      if (
        next.some(
          (existing) =>
            existing.name === file.name && existing.size === file.size,
        )
      ) {
        continue
      }
      next.push(file)
    }
    onFilesChange(next)
  }

  function onInputChange(event: ChangeEvent<HTMLInputElement>) {
    const incoming = event.target.files ? Array.from(event.target.files) : []
    addFiles(incoming)
    event.target.value = ''
  }

  function removeAt(index: number) {
    onFilesChange(files.filter((_, i) => i !== index))
  }

  function onDropZoneDrop(event: DragEvent<HTMLElement>) {
    event.preventDefault()
    setDraggingOver(false)
    if (!canAdd) return
    const incoming = Array.from(event.dataTransfer.files).filter((file) =>
      file.type.startsWith('image/'),
    )
    addFiles(incoming)
  }

  const describedBy =
    [hintId, error ? errorId : null].filter(Boolean).join(' ') || undefined

  return (
    <section className="artwork-media">
      <header className="artwork-media__header">
        <div className="artwork-media__heading">
          <label htmlFor={inputId} className="form-field__label artwork-media__label">
            Reference photos
          </label>
          <p id={hintId} className="form-field__hint artwork-media__lede">
            Optional. Spaces, mood images, or materials that help show the vision.
          </p>
        </div>
        <p className="form-field__count artwork-media__count" aria-live="polite">
          {files.length} / {maxFiles}
        </p>
      </header>

      <input
        ref={inputRef}
        id={inputId}
        name="attachments"
        type="file"
        accept={commissionAttachmentAccept}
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
        onDragLeave={(event) => {
          event.preventDefault()
          setDraggingOver(false)
        }}
        onDrop={onDropZoneDrop}
      >
        <span className="artwork-media__dropzone-title">
          {canAdd ? 'Drop images here, or browse' : 'Image limit reached'}
        </span>
        <span className="artwork-media__dropzone-meta">
          PNG or JPEG · up to 10 MB each
          {canAdd ? ` · ${remaining} slot${remaining === 1 ? '' : 's'} left` : ''}
        </span>
      </button>

      {files.length > 0 ? (
        <ul className="artwork-media__grid" aria-label="Selected reference photos">
          {files.map((file, index) => (
            <li key={`${file.name}-${file.size}-${index}`} className="artwork-media__card">
              <div className="artwork-media__thumb">
                <ImageWithFallback
                  src={objectUrls[index]}
                  alt=""
                  fill
                  className="object-cover"
                />
                <span className="artwork-media__badge artwork-media__badge--muted">
                  {index + 1}
                </span>
              </div>
              <div className="artwork-media__actions">
                <button
                  type="button"
                  className="artwork-media__action artwork-media__action--danger field-control"
                  onClick={() => removeAt(index)}
                  disabled={disabled}
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      {error ? (
        <p id={errorId} className="form-field-error" role="alert">
          <span className="form-field-error__icon" aria-hidden>
            !
          </span>
          {error}
        </p>
      ) : null}
    </section>
  )
}
