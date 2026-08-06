// Drag reorder image picker for artwork CRUD and commission reference uploads.
// Data hop: slot order becomes keepImageUrls plus new files in multipart FormData on parent save.
// Local slot edits never hit the gateway alone. Parent createArtwork or updateArtwork sends them.
// Sold preview dims the grid. Delete still goes through ConfirmDialog first.
import ImageWithFallback from '@/components/ui/ImageWithFallback'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import {
  artworkFieldMaxLength,
  artworkImageAccept,
  artworkImageSizeHint,
} from '@/lib/validation/artwork'
import {
  commissionAttachmentAccept,
  commissionFieldMaxLength,
  commissionImageSizeHint,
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

export type ArtworkMediaSlot =
  | { key: string; kind: 'existing'; url: string }
  | { key: string; kind: 'file'; file: File }

type ArtworkMediaFieldProps = {
  slots: ArtworkMediaSlot[]
  onSlotsChange: (slots: ArtworkMediaSlot[]) => void
  error?: string
  disabled?: boolean
  // Sold shop preview dims the grid without blocking reorder in edit.
  sold?: boolean
  maxFiles?: number
  // artwork mode feeds multipart CRUD. references mode is commission attachments only.
  variant?: 'artwork' | 'references'
  // Parent can focus this input when image validation fails.
  inputId?: string
  inputName?: string
}

export default function ArtworkMediaField({
  slots,
  onSlotsChange,
  error,
  disabled = false,
  sold = false,
  maxFiles: maxFilesProp,
  variant = 'artwork',
  inputId: inputIdProp,
  inputName,
}: ArtworkMediaFieldProps) {
  const isReferences = variant === 'references'
  const maxFiles =
    maxFilesProp ??
    (isReferences ? commissionFieldMaxLength.attachments : artworkFieldMaxLength.images)
  const generatedId = useId()
  const inputId = inputIdProp ?? generatedId
  const errorId = `${inputId}-error`
  const hintId = `${inputId}-hint`
  const inputRef = useRef<HTMLInputElement>(null)
  const [draggingOver, setDraggingOver] = useState(false)
  const [dragIndex, setDragIndex] = useState<number | null>(null)
  // Pending index opens ConfirmDialog before removeAt runs.
  const [pendingDeleteIndex, setPendingDeleteIndex] = useState<number | null>(null)

  const pendingSlot =
    pendingDeleteIndex != null ? slots[pendingDeleteIndex] ?? null : null

  // File slots get blob URLs for preview. Cleanup revokes them on unmount.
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

  // New picks append as file slots until max image count.
  function addFiles(incoming: File[]) {
    if (!canAdd || incoming.length === 0) return
    const next = [...slots]
    for (const file of incoming) {
      if (next.length >= maxFiles) break
      // Skip duplicate reference picks with same name and size.
      if (
        isReferences &&
        next.some(
          (existing) =>
            existing.kind === 'file' &&
            existing.file.name === file.name &&
            existing.file.size === file.size,
        )
      ) {
        continue
      }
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
    // Clear so the same file can be picked again after remove.
    event.target.value = ''
  }

  function removeAt(index: number) {
    onSlotsChange(slots.filter((_, i) => i !== index))
  }

  // Button reorder for keyboard users when drag is awkward.
  function moveAt(index: number, direction: -1 | 1) {
    const target = index + direction
    if (target < 0 || target >= slots.length) return
    const next = [...slots]
    const [item] = next.splice(index, 1)
    next.splice(target, 0, item)
    onSlotsChange(next)
  }

  // Drag reorder updates slot order which becomes cover photo and FormData sequence.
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
    // Only image MIME types enter the multipart payload.
    const files = Array.from(event.dataTransfer.files).filter((file) =>
      file.type.startsWith('image/'),
    )
    addFiles(files)
  }

  const describedBy = [hintId, error ? errorId : null].filter(Boolean).join(' ') || undefined
  // Copy and accept lists switch between artwork CRUD and commission references.
  const label = isReferences ? 'Reference photos' : 'Images'
  const lede = isReferences
    ? 'Optional photos that show the vision.'
    : 'At least one image is required. First image is the cover. Drag to reorder.'
  const dropMeta = isReferences ? commissionImageSizeHint : artworkImageSizeHint
  const gridLabel = isReferences ? 'Selected reference photos' : 'Artwork images'
  const accept = isReferences ? commissionAttachmentAccept : artworkImageAccept

  // Presentational output only. State lives in the parent.
  function renderCard(slot: ArtworkMediaSlot, index: number) {
    // Blob URL for new files. Existing gateway URL for saved images.
    const src = objectUrls[index]
    const fileLabel = slot.kind === 'file' ? slot.file.name : `Image ${index + 1}`
    // Commission references are append only. Artwork slots support reorder.
    const canReorder = !isReferences && !disabled

    return (
      <li
        key={slot.key}
        className={`artwork-media__card${dragIndex === index ? ' is-dragging' : ''}`}
        draggable={canReorder}
        onDragStart={canReorder ? () => setDragIndex(index) : undefined}
        onDragEnd={canReorder ? () => setDragIndex(null) : undefined}
        onDragOver={
          canReorder
            ? (event) => {
                event.preventDefault()
              }
            : undefined
        }
        onDrop={
          canReorder
            ? (event) => {
                event.preventDefault()
                if (dragIndex == null) return
                // Drop target index becomes the new cover when index 0 changes.
                reorder(dragIndex, index)
                setDragIndex(null)
              }
            : undefined
        }
      >
        <div className="artwork-media__thumb">
          <ImageWithFallback
            src={src}
            alt=""
            fill
            className="object-cover"
            sizes={isReferences ? undefined : '200px'}
          />
          {/* First artwork slot is the cover photo sent as keepImageUrls[0]. */}
          {!isReferences && index === 0 ? (
            <span className="browse-gallery__count" aria-hidden>
              Cover
            </span>
          ) : null}
        </div>

        <div className="artwork-media__actions">
          {!isReferences ? (
            <>
              {/* Keyboard reorder. Same order becomes multipart FormData sequence on save.
                  Mobile (1-col) shows up/down; wide grids show left/right. CSS toggles which set. */}
              <button
                type="button"
                className="artwork-media__action artwork-media__action--reorder-v field-control"
                aria-label={`Move ${fileLabel} up`}
                disabled={disabled || index === 0}
                onClick={() => moveAt(index, -1)}
              >
                ↑
              </button>
              <button
                type="button"
                className="artwork-media__action artwork-media__action--reorder-v field-control"
                aria-label={`Move ${fileLabel} down`}
                disabled={disabled || index >= slots.length - 1}
                onClick={() => moveAt(index, 1)}
              >
                ↓
              </button>
              <button
                type="button"
                className="artwork-media__action artwork-media__action--reorder-h field-control"
                aria-label={`Move ${fileLabel} left`}
                disabled={disabled || index === 0}
                onClick={() => moveAt(index, -1)}
              >
                ←
              </button>
              <button
                type="button"
                className="artwork-media__action artwork-media__action--reorder-h field-control"
                aria-label={`Move ${fileLabel} right`}
                disabled={disabled || index >= slots.length - 1}
                onClick={() => moveAt(index, 1)}
              >
                →
              </button>
            </>
          ) : null}
          {/* Opens ConfirmDialog. Existing slots warn about storage removal on save. */}
          <button
            type="button"
            className="artwork-media__action artwork-media__action--danger field-control"
            aria-label={isReferences ? `Remove ${fileLabel}` : `Delete ${fileLabel}`}
            disabled={disabled}
            onClick={() => setPendingDeleteIndex(index)}
          >
            {isReferences ? 'Remove' : 'Delete'}
          </button>
        </div>
      </li>
    )
  }

  const confirmTitle = isReferences ? 'Remove this photo?' : 'Delete this image?'
  // Existing slots warn about storage removal on save. File slots are local only.
  const confirmCopy = (() => {
    if (!pendingSlot) return null
    if (isReferences) {
      return pendingSlot.kind === 'existing'
        ? 'This reference photo will be deleted when you submit.'
        : 'This photo has not been uploaded yet.'
    }
    return pendingSlot.kind === 'existing'
      ? 'This image is removed from storage when saved.'
      : 'This image is not saved yet.'
  })()
  const confirmLabel = isReferences ? 'Remove' : 'Delete'

  return (
    <section
      className={`artwork-media${isReferences ? ' artwork-media--references' : ''}${
        sold ? ' artwork-media--sold' : ''
      }`}
    >
      <header className="artwork-media__header">
        <div className="artwork-media__heading">
          <label htmlFor={inputId} className="form-field__label artwork-media__label">
            {label}
            {!isReferences ? (
              <span className="form-field__required" aria-hidden>
                *
              </span>
            ) : null}
          </label>
          <p id={hintId} className="form-field__hint artwork-media__lede">
            {lede}
          </p>
        </div>
        <p className="form-field__count artwork-media__count" aria-live="polite">
          {slots.length} / {maxFiles}
        </p>
      </header>

      {/* Hidden file input. Dropzone button clicks it when browse is used. */}
      <input
        ref={inputRef}
        id={inputId}
        name={inputName}
        type="file"
        accept={accept}
        multiple
        disabled={!canAdd}
        aria-required={!isReferences || undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        onChange={onInputChange}
        className="artwork-media__input"
      />

      {/* Dropzone accepts image MIME types only. Files stay local until parent save. */}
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
          {canAdd ? 'Drop images here or browse' : 'Image limit reached'}
        </span>
        <span className="artwork-media__dropzone-meta">
          {dropMeta}
          {canAdd ? ` · ${remaining} slot${remaining === 1 ? '' : 's'} left` : ''}
        </span>
      </button>

      {/* Pad to maxFiles so empty framed placeholders keep the grid shape. */}
      <ul className="artwork-media__grid" aria-label={gridLabel}>
        {Array.from({ length: maxFiles }, (_, index) => {
          const slot = slots[index]
          if (!slot) {
            return (
              <li key={`empty-${index}`} className="artwork-media__card artwork-media__card--empty" aria-hidden>
                <div className="artwork-media__thumb artwork-media__thumb--empty" />
                <div className="artwork-media__actions artwork-media__actions--spacer" />
              </li>
            )
          }
          return renderCard(slot, index)
        })}
      </ul>

      {error ? (
        <p
          id={errorId}
          className="form-field-error"
          role="alert"
          aria-live={isReferences ? undefined : 'polite'}
        >
          <span className="form-field-error__icon" aria-hidden>
            !
          </span>
          {error}
        </p>
      ) : null}

      <ConfirmDialog
        open={pendingSlot != null}
        title={confirmTitle}
        confirmLabel={confirmLabel}
        cancelLabel="Cancel"
        onCancel={() => setPendingDeleteIndex(null)}
        onConfirm={() => {
          // Confirm then drop the slot from local state. Gateway delete waits for save.
          if (pendingDeleteIndex != null) removeAt(pendingDeleteIndex)
          setPendingDeleteIndex(null)
        }}
      >
        {confirmCopy ? <p>{confirmCopy}</p> : null}
      </ConfirmDialog>
    </section>
  )
}
