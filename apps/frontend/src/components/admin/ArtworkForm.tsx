'use client'

import { userFacingError } from '@/lib/errors/userFacingMessage'

// Multipart create and edit form. BFF session cookie goes through /api/v1 to artwork gateway create and update.
// Data hop: validate then optional sold ConfirmDialog then createArtwork or updateArtwork through gateway :8082.
// CAD price uses CadPriceInput. Shop sold status hides the listing from the shop.
// Soft delete stays in ArtworkDeleteZone below the save form.
// AI suggest drafts style and description into local preview only. They never auto-save. Apply then Save.
import ArtworkDeleteZone from '@/components/admin/ArtworkDeleteZone'
import ArtworkMediaField, {
  type ArtworkMediaSlot,
} from '@/components/admin/ArtworkMediaField'
import AiAssistButton from '@/components/admin/AiAssistButton'
import QuotedTitleInput from '@/components/admin/QuotedTitleInput'
import {
  type ArtworkFormMode,
  artworkFormEquals,
  primaryLabel,
  sectionCopy,
} from '@/components/admin/artworkFormUtils'
import { Button } from '@/components/ui/Button'
import CadPriceInput from '@/components/ui/CadPriceInput'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import FormStepReveal from '@/components/ui/FormStepReveal'
import FormSuccessCard from '@/components/ui/FormSuccessCard'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { createArtwork, updateArtwork, aiDescribeArtwork } from '@/lib/api'
import { Placeholders } from '@/lib/copy/placeholders'
import { handleUnauthorizedError } from '@/lib/auth'
import {
  buildArtworkFormData,
  mapArtworkToFormValues,
  resolveExistingImageUrls,
} from '@/lib/mappers/artworkForm'
import { wrapArtworkTitleQuotes } from '@/lib/format'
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

export default function ArtworkForm({
  mode,
  listing,
  initialValues,
  initialArtwork = null,
  artworkId,
  cancelHref,
}: ArtworkFormProps) {
  const router = useRouter()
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
  // Apply copies into local form state. Save changes still runs the multipart POST or PUT.
  const [aiPreview, setAiPreview] = useState<{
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
  // After create, keep the new id so a further save updates instead of duplicating.
  const [savedArtworkId, setSavedArtworkId] = useState(artworkId)
  // Snapshot after last successful save so edit dirty-check stays accurate without redirect.
  const [committedValues, setCommittedValues] = useState(initialValues)
  // Image URL order after last successful BFF save. Gallery dirty compares against this.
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

  // AI suggest drafts style and description through the BFF. Results stay in aiPreview until Apply.
  const handleAiSuggest = async () => {
    if (!form.title.trim()) {
      setAiError('Add a title first so AI has something to work with.')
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
      const descRes = await aiDescribeArtwork({
        title: form.title,
        medium: form.medium,
        dimensions: dims,
        category: form.type || undefined,
        listingType: listing,
      })

      const style = descRes.data.style?.trim() || null
      const description = descRes.data.description?.trim() || null

      if (!style && !description) {
        setAiError('AI returned no suggestions. Try again or fill the fields manually.')
        return
      }

      // Preview only. Form fields and gateway save wait for Apply then Save changes.
      setAiPreview({ style, description })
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
      setAiError(userFacingError(err, 'AI suggestion failed. Try again.'))
    } finally {
      setAiBusy(false)
    }
  }

  // Apply copies preview into local form state only. Save still requires the submit button.
  // This does not call createArtwork or updateArtwork. AI drafts never auto-save.
  function applyAiPreview() {
    if (!aiPreview) return
    setForm((prev) => ({
      ...prev,
      style: aiPreview.style ?? prev.style,
      description: aiPreview.description ?? prev.description,
    }))
    setAiPreview(null)
    setFormError(undefined)
    setSaveSuccess(false)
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
          ? await createArtwork(formData)
          : await updateArtwork(savedArtworkId!, formData)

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
      // JWT 401 clears the BFF session then unauthorized. Other errors soft-fail into formError.
      if (
        handleUnauthorizedError(err, {
          clearSession: true,
          onCleared: () => router.replace('/unauthorized'),
        })
      ) {
        setConfirmSold(false)
        return
      }
      const raw = userFacingError(err, 'Could not save your artwork. Try again.')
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
        {/* Admin JWT multipart create or update. AI suggest is preview only until Apply. */}
        <form
          className="studio-form"
          onSubmit={submit}
          noValidate
          aria-busy={submitting}
        >
          <header className="studio-form__header">
            <p className="subheading">Catalog</p>
            <div className="studio-form__title-row">
              <h2 className="studio-form__title font-display">{copy.title}</h2>
              <div className="studio-form__title-action">
                <AiAssistButton
                  busy={aiBusy}
                  busyLabel="AI thinking…"
                  disabled={submitting}
                  onClick={() => void handleAiSuggest()}
                >
                  AI suggest style & description
                </AiAssistButton>
              </div>
            </div>
            <p className="studio-form__description">{copy.description}</p>
            {aiError || aiPreview ? (
              <div className="ai-assist ai-assist--header">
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
                    <p className="ai-assist__title">AI suggestions</p>
                    {aiPreview.style ? (
                      <p className="ai-assist__lede">
                        <strong>Style:</strong> {aiPreview.style}
                      </p>
                    ) : null}
                    {aiPreview.description ? (
                      <p className="ai-assist__lede">
                        <strong>Description:</strong> {aiPreview.description}
                      </p>
                    ) : null}
                    <div className="ai-assist__actions">
                      <AiAssistButton type="button" showIcon={false} onClick={applyAiPreview}>
                        Apply AI suggestions
                      </AiAssistButton>
                    </div>
                  </div>
                ) : null}
              </div>
            ) : null}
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
            {/* Title and category. listingType is forced from the page listing prop on save. */}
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

            {/* Shape drives rectangle vs circle size inputs. Parent clears unused dims. */}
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
                label="Materials"
                name="medium"
                id="artwork-medium"
                value={form.medium}
                placeholder={Placeholders.medium}
                required
                maxLength={artworkFieldMaxLength.medium}
                error={errors.medium}
                hint="Woods, epoxy, and finishes used in the piece."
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
                reserveHint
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
              hint="Optional. Aesthetic keywords for search and filters."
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
              hint="Optional. Short note about the piece, materials look, or care."
              error={errors.description}
              rows={5}
              onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
                setField('description', e.target.value)
              }
            />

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
