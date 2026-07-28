'use client'

// Multipart create and edit form. JWT goes to artwork gateway create and update routes.
// Data hop: validate then optional sold ConfirmDialog then createArtwork or updateArtwork through gateway :8082.
// CAD price uses CadPriceInput. Shop sold status hides the listing from the shop.
// Soft delete stays in ArtworkDeleteZone below the save form.
import ArtworkDeleteZone from '@/components/admin/ArtworkDeleteZone'
import ArtworkMediaField, {
  type ArtworkMediaSlot,
} from '@/components/admin/ArtworkMediaField'
import AiAssistButton from '@/components/admin/AiAssistButton'
import QuotedTitleInput from '@/components/admin/QuotedTitleInput'
import { Button } from '@/components/ui/Button'
import CadPriceInput from '@/components/ui/CadPriceInput'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import FormStepReveal from '@/components/ui/FormStepReveal'
import FormSuccessCard from '@/components/ui/FormSuccessCard'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { createArtwork, updateArtwork, aiCategorizeArtwork, aiDescribeArtwork } from '@/lib/api'
import { Placeholders } from '@/lib/copy/placeholders'
import { getJwtToken } from '@/lib/auth'
import { handleUnauthorizedError } from '@/lib/authApiError'
import {
  buildArtworkFormData,
  mapArtworkToFormValues,
  resolveExistingImageUrls,
} from '@/lib/mappers/artworkForm'
import { wrapArtworkTitleQuotes } from '@/lib/formatArtworkTitle'
import { useAdminAiEnabled } from '@/hooks/useAdminAiEnabled'
import {
  type ArtworkFormErrors,
  type ArtworkFormValues,
  artworkCategoryOptions,
  artworkDimUnitOptions,
  artworkFieldMaxLength,
  artworkShapeOptions,
  artworkShopStatusOptions,
  hasArtworkErrors,
  validateArtworkForm,
} from '@/lib/validation/artwork'
import type { ApiArtwork, ArtworkListing } from '@/types'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { FormEvent, type ChangeEvent, useMemo, useState } from 'react'

export type ArtworkFormMode = 'create' | 'edit'

type ArtworkFormProps = {
  mode: ArtworkFormMode
  // shop or portfolio sets listingType on every save payload.
  listing: ArtworkListing
  initialValues: ArtworkFormValues
  // Edit mode needs the full record for existing image URLs.
  initialArtwork?: ApiArtwork | null
  artworkId?: string
  // Catalog list path after successful save or delete.
  cancelHref: string
}

// Submit button label depends on create vs edit and shop vs portfolio.
function primaryLabel(mode: ArtworkFormMode, listing: ArtworkListing): string {
  if (mode === 'edit') return 'Save changes'
  return listing === 'shop' ? 'Add listing' : 'Add work'
}

function sectionCopy(mode: ArtworkFormMode, listing: ArtworkListing) {
  if (listing === 'shop') {
    return {
      title: mode === 'edit' ? 'Listing details' : 'New listing',
      description:
        mode === 'edit'
          ? 'Update details and photos.'
          : 'Add details and photos.',
    }
  }
  return {
    title: mode === 'edit' ? 'Work details' : 'New work',
    description:
      mode === 'edit'
        ? 'Update details and photos.'
        : 'Add details and photos.',
  }
}

function normalizeArtworkValues(values: ArtworkFormValues): ArtworkFormValues {
  // Trim text fields before dirty check and before FormData build.
  return {
    ...values,
    title: wrapArtworkTitleQuotes(values.title),
    style: values.style.trim(),
    medium: values.medium.trim(),
    description: values.description.trim(),
    width: values.width.trim(),
    height: values.height.trim(),
    diameter: values.diameter.trim(),
    price: values.price.trim(),
    status: values.status.trim(),
    listedAt: values.listedAt.trim(),
    shopStatus: values.shopStatus,
    type: values.type,
    shape: values.shape,
    dimUnit: values.dimUnit,
    listingType: values.listingType,
  }
}

function artworkFormEquals(a: ArtworkFormValues, b: ArtworkFormValues) {
  // Field-by-field compare after normalization for edit dirty detection.
  const left = normalizeArtworkValues(a)
  const right = normalizeArtworkValues(b)
  const keys = Object.keys(left) as (keyof ArtworkFormValues)[]
  return keys.every((key) => left[key] === right[key])
}

export default function ArtworkForm({
  mode,
  listing,
  initialValues,
  initialArtwork = null,
  artworkId,
  cancelHref,
}: ArtworkFormProps) {
  const router = useRouter()
  const { enabled: aiEnabled, loading: aiSettingsLoading } = useAdminAiEnabled()
  // Existing gateway image URLs become reorderable slots in edit mode.
  const initialExistingUrls = useMemo(
    () => resolveExistingImageUrls(initialArtwork),
    [initialArtwork],
  )
  const copy = sectionCopy(mode, listing)

  const [form, setForm] = useState<ArtworkFormValues>(initialValues)
  const [aiBusy, setAiBusy] = useState(false)
  const [aiError, setAiError] = useState<string | undefined>()
  // AI drafts stay in preview only until Apply. They never auto-save to the gateway.
  const [aiPreview, setAiPreview] = useState<{
    category: 'wall-art' | 'table' | null
    style: string | null
    description: string | null
  } | null>(null)
  const [errors, setErrors] = useState<ArtworkFormErrors>({})
  const [slots, setSlots] = useState<ArtworkMediaSlot[]>(() =>
    initialExistingUrls.map((url, index) => ({
      key: `existing-${index}-${url}`,
      kind: 'existing' as const,
      url,
    })),
  )
  // True while createArtwork or updateArtwork multipart call is in flight.
  const [submitting, setSubmitting] = useState(false)
  // Sold confirm opens when shopStatus first flips to sold on save.
  const [confirmSold, setConfirmSold] = useState(false)
  const [formError, setFormError] = useState<string | undefined>()
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [successTitle, setSuccessTitle] = useState('Saved')
  /** After create, keep the new id so a further save updates instead of duplicating. */
  const [savedArtworkId, setSavedArtworkId] = useState(artworkId)
  /** Snapshot after last successful save so edit dirty-check stays accurate without redirect. */
  const [committedValues, setCommittedValues] = useState(initialValues)
  const [committedUrls, setCommittedUrls] = useState(initialExistingUrls)

  const fileSlots = useMemo(
    () => slots.filter((slot): slot is Extract<ArtworkMediaSlot, { kind: 'file' }> => slot.kind === 'file'),
    [slots],
  )
  const existingCount = slots.length - fileSlots.length
  const uploadFiles = useMemo(() => fileSlots.map((slot) => slot.file), [fileSlots])

  // Dirty when text fields or image slot order differs from last committed save.
  const galleryDirty = useMemo(() => {
    if (fileSlots.length > 0) return true
    if (slots.length !== committedUrls.length) return true
    return slots.some((slot, index) => {
      if (slot.kind !== 'existing') return true
      return slot.url !== committedUrls[index]
    })
  }, [slots, fileSlots.length, committedUrls])

  // After first create success, further saves use updateArtwork with savedArtworkId.
  const effectiveMode: ArtworkFormMode = savedArtworkId ? 'edit' : 'create'

  const isDirty = useMemo(() => {
    if (galleryDirty) return true
    // First create save is always allowed. After success, match edit dirty rules.
    if (effectiveMode === 'create') return true
    return !artworkFormEquals(form, { ...committedValues, listingType: listing })
  }, [effectiveMode, galleryDirty, form, committedValues, listing])

  // Sold preview dims media grid. Gateway still accepts the sold shopStatus on save.
  const isSoldPreview = listing === 'shop' && form.shopStatus === 'sold'

  // Clear a single field error when the user edits that input.
  const clearError = (key: keyof ArtworkFormErrors) => {
    setErrors((prev) => {
      if (!prev[key]) return prev
      const next = { ...prev }
      delete next[key]
      return next
    })
  }

  const setField = (key: keyof ArtworkFormValues, value: string) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value, listingType: listing }
      // Shape switch clears the opposite dimension fields so stale sizes do not submit.
      if (key === 'shape') {
        if (value === 'rectangle') {
          next.diameter = ''
        } else if (value === 'circle') {
          next.width = ''
          next.height = ''
        }
      }
      return next
    })
    clearError(key)
    if (key === 'shape') {
      clearError('width')
      clearError('height')
      clearError('diameter')
    }
    setFormError(undefined)
    setSaveSuccess(false)
  }

  const handleSlotsChange = (next: ArtworkMediaSlot[]) => {
    setSlots(next)
    clearError('images')
    setFormError(undefined)
    setSaveSuccess(false)
  }

  // AI suggest drafts category, style, and description. Results stay in aiPreview until Apply.
  const handleAiSuggest = async () => {
    if (!form.title.trim()) {
      setAiError('Add a title first so AI has something to work with.')
      return
    }
    const token = getJwtToken()
    if (!token) {
      setAiError('Please sign in again to use AI suggestions.')
      return
    }

    setAiBusy(true)
    setAiError(undefined)
    setAiPreview(null)

    const dims =
        form.shape === 'circle'
            ? `${form.diameter} ${form.dimUnit} diameter`
            : `${form.width} x ${form.height} ${form.dimUnit}`

    try {
      // First hop: categorize via api.ts then gateway then AI helper.
      const catRes = await aiCategorizeArtwork(token, {
        title: form.title,
        medium: form.medium,
        dimensions: dims,
      })
      const rawCategory = catRes.data.category
      const category =
        rawCategory === 'wall-art' || rawCategory === 'table' ? rawCategory : null

      // Second hop: describe using the suggested category when present.
      const descRes = await aiDescribeArtwork(token, {
        title: form.title,
        medium: form.medium,
        dimensions: dims,
        category: category ?? form.type,
      })

      const style =
        catRes.data.tags.length > 0 ? catRes.data.tags.join(', ') : null
      const description = descRes.data.description?.trim() || null

      if (!category && !style && !description) {
        setAiError('AI returned no suggestions. Try again or fill the fields manually.')
        return
      }

      // Preview only. Form fields and gateway save wait for Apply then Save changes.
      setAiPreview({ category, style, description })
    } catch (err) {
      // Soft-fail AI into aiError. Do not clear the rest of the form.
      if (
        handleUnauthorizedError(err, {
          clearSession: true,
          onCleared: () => router.replace('/unauthorized'),
        })
      ) {
        return
      }
      setAiError(err instanceof Error ? err.message : 'AI suggestion failed. Try again.')
    } finally {
      setAiBusy(false)
    }
  }

  // Apply copies preview into local form state only. Save still requires the submit button.
  function applyAiPreview() {
    if (!aiPreview) return
    setForm((prev) => ({
      ...prev,
      type: aiPreview.category ?? prev.type,
      style: aiPreview.style ?? prev.style,
      description: aiPreview.description ?? prev.description,
    }))
    setAiPreview(null)
    setFormError(undefined)
    setSaveSuccess(false)
  }

  // Dismiss drops the draft without touching form fields or the gateway.
  function dismissAiPreview() {
    setAiPreview(null)
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    // Edit with no changes skips the gateway round trip.
    if (!isDirty) return
    if (effectiveMode === 'edit' && !savedArtworkId) {
      setFormError('Missing artwork id.')
      return
    }

    const values = { ...form, listingType: listing }
    // Async validation checks file count and size before multipart build.
    const nextErrors = await validateArtworkForm(values, uploadFiles, existingCount)
    setErrors(nextErrors)
    if (hasArtworkErrors(nextErrors)) {
      return
    }

    // First flip to sold opens ConfirmDialog before the multipart save hop.
    const markingSold =
      listing === 'shop' &&
      form.shopStatus === 'sold' &&
      committedValues.shopStatus !== 'sold'
    if (markingSold && !confirmSold) {
      setConfirmSold(true)
      return
    }

    await saveArtwork()
  }

  const saveArtwork = async () => {
    const token = getJwtToken()
    if (!token) {
      // Admin layout should gate this but cookie may expire mid edit.
      setFormError('Please sign in again to save.')
      setConfirmSold(false)
      return
    }

    const values = { ...form, listingType: listing }
    setSubmitting(true)
    setFormError(undefined)
    setSaveSuccess(false)

    try {
      // Slot order becomes keepImageUrls plus new files in multipart FormData.
      const keepImageUrls = slots
        .filter((slot): slot is Extract<ArtworkMediaSlot, { kind: 'existing' }> => slot.kind === 'existing')
        .map((slot) => slot.url)
      const imageSequence = slots.map((slot) =>
        slot.kind === 'existing' ? ('existing' as const) : ('new' as const),
      )
      // Mapper builds FormData then createArtwork or updateArtwork hits api.ts then gateway then artwork-service then DB and blob.
      const formData = buildArtworkFormData(values, uploadFiles, {
        replaceImages: effectiveMode === 'edit' && galleryDirty,
        keepImageUrls,
        imageSequence,
      })
      const saved =
        effectiveMode === 'create'
          ? await createArtwork(token, formData)
          : await updateArtwork(token, savedArtworkId!, formData)

      const artwork = saved.data
      if (artwork) {
        // Remap gateway response into form state so dirty checks match the saved row.
        const nextValues = mapArtworkToFormValues(artwork, listing)
        const nextUrls = resolveExistingImageUrls(artwork)
        setForm(nextValues)
        setCommittedValues(nextValues)
        setCommittedUrls(nextUrls)
        setSlots(
          nextUrls.map((url, index) => ({
            key: `existing-${index}-${url}`,
            kind: 'existing' as const,
            url,
          })),
        )
        if (artwork.id) setSavedArtworkId(String(artwork.id))
      }
      setSuccessTitle(
        effectiveMode === 'create'
          ? listing === 'shop'
            ? 'Listing added'
            : 'Work added'
          : listing === 'shop'
            ? 'Listing saved'
            : 'Work saved',
      )
      setSaveSuccess(true)
      setConfirmSold(false)
      router.refresh()
    } catch (err) {
      // JWT 401 clears session then unauthorized. Other errors soft-fail into formError.
      if (
        handleUnauthorizedError(err, {
          clearSession: true,
          onCleared: () => router.replace('/unauthorized'),
        })
      ) {
        setConfirmSold(false)
        return
      }
      const raw =
        err instanceof Error && err.message
          ? err.message.trim()
          : 'Could not save your artwork. Try again.'
      setFormError(/[.!?)]$/.test(raw) ? raw : `${raw}.`)
      setConfirmSold(false)
    } finally {
      setSubmitting(false)
    }
  }

  const rectangleOpen = form.shape === 'rectangle'
  const circleOpen = form.shape === 'circle'

  return (
      <>
    <div className="artwork-form-editor artwork-form-editor--stacked">
      <div className="studio-form-shell artwork-form-shell">
        <form
          className="studio-form"
          onSubmit={submit}
          noValidate
          aria-busy={submitting}
        >
          <header className="studio-form__header">
            <p className="subheading">Catalog</p>
            <h2 className="studio-form__title font-display">{copy.title}</h2>
            <p className="studio-form__description">{copy.description}</p>
          </header>

          {formError ? (
            <p className="form-field-error" role="alert" aria-live="polite">
              <span className="form-field-error__icon" aria-hidden>
                !
              </span>
              <span>{formError}</span>
            </p>
          ) : null}

          <fieldset className="studio-form__fields" disabled={submitting}>
            <div className="studio-form__grid studio-form__grid--2">
              <QuotedTitleInput
                label="Title"
                name="title"
                id="artwork-title"
                value={form.title || '""'}
                required
                maxLength={artworkFieldMaxLength.title}
                error={errors.title}
                reserveHint
                hint='Enter the title between the quotes.'
                onValueChange={(next) => setField('title', next)}
              />
              <Select
                label="Category"
                name="type"
                id="artwork-type"
                value={form.type}
                required
                reserveHint
                error={errors.type}
                options={artworkCategoryOptions}
                placeholder={Placeholders.selectCategory}
                onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                  setField('type', e.target.value)
                }
              />
            </div>

            <div className="studio-form__group">
              <Select
                label="Shape"
                name="shape"
                id="artwork-shape"
                value={form.shape}
                required
                error={errors.shape}
                options={artworkShapeOptions}
                hint="Round uses diameter. Rectangle uses width and height."
                onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                  setField('shape', e.target.value)
                }
              />

              <FormStepReveal open={rectangleOpen}>
                <div className="studio-form__grid studio-form__grid--dims">
                    <Input
                    label="Width"
                    name="width"
                    id="artwork-width"
                    type="number"
                    placeholder={Placeholders.width}
                    inputMode="decimal"
                    min={0}
                    step="any"
                    value={form.width}
                    required
                    maxLength={artworkFieldMaxLength.width}
                    error={errors.width}
                    onChange={(e: ChangeEvent<HTMLInputElement>) =>
                      setField('width', e.target.value)
                    }
                  />
                  <Input
                    label="Height"
                    name="height"
                    id="artwork-height"
                    type="number"
                    placeholder={Placeholders.height}
                    inputMode="decimal"
                    min={0}
                    step="any"
                    value={form.height}
                    required
                    maxLength={artworkFieldMaxLength.height}
                    error={errors.height}
                    onChange={(e: ChangeEvent<HTMLInputElement>) =>
                      setField('height', e.target.value)
                    }
                  />
                  <Select
                    label="Unit"
                    name="dimUnit"
                    id="artwork-dim-unit"
                    value={form.dimUnit}
                    required
                    error={errors.dimUnit}
                    options={artworkDimUnitOptions}
                    onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                      setField('dimUnit', e.target.value)
                    }
                  />
                </div>
              </FormStepReveal>

              <FormStepReveal open={circleOpen}>
                <div className="studio-form__grid studio-form__grid--dims-circle">
                  <Input
                    label="Diameter"
                    name="diameter"
                    id="artwork-diameter"
                    type="number"
                    placeholder={Placeholders.diameter}
                    inputMode="decimal"
                    min={0}
                    step="any"
                    value={form.diameter}
                    required
                    maxLength={artworkFieldMaxLength.diameter}
                    error={errors.diameter}
                    onChange={(e: ChangeEvent<HTMLInputElement>) =>
                      setField('diameter', e.target.value)
                    }
                  />
                  <Select
                    label="Unit"
                    name="dimUnit"
                    id="artwork-dim-unit-circle"
                    value={form.dimUnit}
                    required
                    error={errors.dimUnit}
                    options={artworkDimUnitOptions}
                    onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                      setField('dimUnit', e.target.value)
                    }
                  />
                </div>
              </FormStepReveal>
            </div>

            <div className="studio-form__grid studio-form__grid--2">
              <Input
                label="Medium"
                name="medium"
                id="artwork-medium"
                value={form.medium}
                placeholder={Placeholders.medium}
                required
                maxLength={artworkFieldMaxLength.medium}
                error={errors.medium}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  setField('medium', e.target.value)
                }
              />
              {/* CAD mask stores the numeric amount string for FormData price. */}
              <CadPriceInput
                label="Price"
                name="price"
                id="artwork-price"
                placeholder={Placeholders.price}
                value={form.price}
                required
                maxLength={artworkFieldMaxLength.price}
                error={errors.price}
                onValueChange={(amount) => setField('price', amount)}
              />
            </div>

            <Input
              label="Style"
              name="style"
              id="artwork-style"
              value={form.style}
              placeholder={Placeholders.style}
              maxLength={artworkFieldMaxLength.style}
              error={errors.style}
              hint="Optional. Used for search and filters."
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setField('style', e.target.value)
              }
            />

            {listing === 'shop' ? (
              // Listed vs sold. Sold confirm runs on submit when status newly becomes sold.
              <Select
                label="Shop status"
                name="shopStatus"
                id="artwork-shop-status"
                value={form.shopStatus}
                required
                error={errors.shopStatus}
                options={artworkShopStatusOptions}
                placeholder={Placeholders.selectStatus}
                hint="Sold pieces are hidden from the shop."
                onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                  setField('shopStatus', e.target.value)
                }
              />
            ) : null}

            <Input
              label={listing === 'shop' ? 'Listed date' : 'Portfolio date'}
              name="listedAt"
              id="artwork-listed-at"
              type="date"
              value={form.listedAt}
              required
              error={errors.listedAt}
              hint={
                listing === 'shop'
                  ? 'Sets the shop sort order.'
                  : 'Shown on portfolio cards.'
              }
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setField('listedAt', e.target.value)
              }
            />

            <Textarea
              label="Description"
              name="description"
              id="artwork-description"
              value={form.description}
              placeholder={Placeholders.artworkDescription}
              maxLength={artworkFieldMaxLength.description}
              showCount
              hint="Optional. Add materials, care, or other notes."
              hintAction={
                !aiSettingsLoading && aiEnabled ? (
                  <AiAssistButton
                    busy={aiBusy}
                    busyLabel="AI thinking…"
                    disabled={submitting}
                    onClick={() => void handleAiSuggest()}
                  >
                    AI suggest category, style & description
                  </AiAssistButton>
                ) : undefined
              }
              error={errors.description}
              rows={5}
              onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
                setField('description', e.target.value)
              }
            />

            {!aiSettingsLoading && aiEnabled ? (
              // AI drafts stay off the field until Apply. They never auto-save.
              <div className="ai-assist">
                {aiError ? (
                  <p className="form-field-error" role="alert">
                    <span className="form-field-error__icon" aria-hidden>
                      !
                    </span>
                    <span>{aiError}</span>
                  </p>
                ) : null}
                {aiPreview ? (
                  <div className="ai-assist__preview" role="region" aria-label="AI suggestions">
                    <p className="admin-resource__brief">
                      <strong>Review AI suggestions</strong>. Apply only what you want.
                    </p>
                    {aiPreview.category ? (
                      <p className="admin-resource__muted">
                        Category: {aiPreview.category === 'wall-art' ? 'Wall Art' : 'Tables'}
                      </p>
                    ) : null}
                    {aiPreview.style ? (
                      <p className="admin-resource__muted">Style: {aiPreview.style}</p>
                    ) : null}
                    {aiPreview.description ? (
                      <p className="admin-resource__brief">{aiPreview.description}</p>
                    ) : null}
                    <div className="studio-form__actions">
                      <Button type="button" variant="primary" onClick={applyAiPreview}>
                        Apply AI suggestions
                      </Button>
                      <Button type="button" variant="secondary" onClick={dismissAiPreview}>
                        Dismiss AI suggestions
                      </Button>
                    </div>
                  </div>
                ) : null}
              </div>
            ) : null}

            <ArtworkMediaField
              slots={slots}
              onSlotsChange={handleSlotsChange}
              error={errors.images}
              disabled={submitting}
              sold={isSoldPreview}
              maxFiles={artworkFieldMaxLength.images}
            />
          </fieldset>

          <div className="studio-form__actions">
              <Button
                type="button"
                variant="secondary"
                href={cancelHref}
                className="studio-form__back"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                disabled={submitting || !isDirty}
                className="studio-form__submit"
              >
                {submitting ? 'Saving…' : primaryLabel(effectiveMode, listing)}
              </Button>
          </div>

          {saveSuccess ? (
            <FormSuccessCard title={successTitle}>
              <p>
                <Link href={cancelHref}>
                  {listing === 'shop' ? 'Back to listings' : 'Back to works'}
                </Link>
              </p>
            </FormSuccessCard>
          ) : null}
        </form>
      </div>

      {effectiveMode === 'edit' && savedArtworkId ? (
        // Soft delete uses the same JWT as save but a separate DELETE call.
        <ArtworkDeleteZone
          artworkId={savedArtworkId}
          title={form.title}
          listing={listing}
          redirectHref={cancelHref}
          disabled={submitting}
        />
      ) : null}

      {/* Confirm then saveArtwork with shopStatus sold. Listing leaves the shop. */}
      <ConfirmDialog
        open={confirmSold}
        title="Mark this listing sold?"
        confirmLabel="Save as sold"
        cancelLabel="Keep editing"
        danger
        busy={submitting}
        onCancel={() => {
          if (!submitting) setConfirmSold(false)
        }}
        onConfirm={() => {
          void saveArtwork()
        }}
      >
        <p>
          Save {wrapArtworkTitleQuotes(form.title) || 'this listing'} as sold. It will be
          hidden from the shop.
        </p>
      </ConfirmDialog>
    </div>
      </>
  )
}
