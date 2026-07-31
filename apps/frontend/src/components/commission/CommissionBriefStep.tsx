'use client'

// Step 3 of the commission wizard: inspiration, reference photos, and project vision.
// Parent owns form state. On Continue or Submit, validateCommissionStep checks these fields.
// Final submit runs validateCommissionForm, then mapCommissionFormToApi, then submitCommission.
// submitCommission POSTs through the BFF gateway to commission-service (create).
// File[] stay local until after create. Then uploadCommissionImages uses the response uploadToken.
import { type ChangeEvent } from 'react'
import Link from 'next/link'

import CommissionAttachmentField from '@/components/commission/CommissionAttachmentField'
import { Textarea } from '@/components/ui/Textarea'
import { Placeholders } from '@/lib/copy/placeholders'
import {
  commissionFieldMaxLength,
  type CommissionFormData,
  type CommissionFormErrors,
} from '@/lib/validation/commission'

type CommissionBriefStepProps = {
  form: CommissionFormData
  errors: CommissionFormErrors
  // Separate from field errors. Comes from validateCommissionAttachments.
  attachmentError?: string
  attachments: File[]
  // Stable id so failed attachment validation can focus the file input.
  attachmentsInputId: string
  onFieldChange: (key: keyof CommissionFormData, value: string) => void
  onAcceptedTermsChange: (checked: boolean) => void
  onAttachmentsChange: (files: File[]) => void
}

export default function CommissionBriefStep({
  form,
  errors,
  attachmentError,
  attachments,
  attachmentsInputId,
  onFieldChange,
  onAcceptedTermsChange,
  onAttachmentsChange,
}: CommissionBriefStepProps) {
  // Shared onChange helper for text inputs. Parent clears that field error on edit.
  const change = (key: keyof CommissionFormData) =>
    (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      onFieldChange(key, event.target.value)

  return (
    <>
      {/* Optional free text. Mapped into the create body with the rest of the brief. */}
      <Textarea
        id="inspiration"
        name="inspiration"
        label="Inspiration"
        value={form.inspiration}
        onChange={change('inspiration')}
        error={errors.inspiration}
        placeholder={Placeholders.inspiration}
        maxLength={commissionFieldMaxLength.inspiration}
        hint="Optional. Share moods, styles, or pieces you like."
      />

      {/* Raw File[] in parent. Uploaded after submitCommission returns id and uploadToken. */}
      <CommissionAttachmentField
        inputId={attachmentsInputId}
        files={attachments}
        onFilesChange={onAttachmentsChange}
        error={attachmentError}
      />

      <Textarea
        id="constraints"
        name="constraints"
        label="Materials and colours"
        value={form.constraints}
        onChange={change('constraints')}
        error={errors.constraints}
        placeholder={Placeholders.constraints}
        maxLength={commissionFieldMaxLength.constraints}
        hint="Optional. Woods, epoxy colours, or finishes you prefer."
      />
      {/* Required vision text. validateCommissionForm rejects an empty description. */}
      <Textarea
        id="description"
        name="description"
        label="Project vision"
        required
        value={form.description}
        onChange={change('description')}
        error={errors.description}
        placeholder={Placeholders.commissionDescription}
        showCount
        maxLength={commissionFieldMaxLength.description}
        hint="Share the space, purpose, and feeling you want."
      />

      {/* Client-only consent. Must be true before validateCommissionForm allows submit. */}
      <div className="sign-up-terms">
        <label className="sign-in-remember field-control" htmlFor="acceptedTerms">
          <input
            id="acceptedTerms"
            type="checkbox"
            name="acceptedTerms"
            checked={form.acceptedTerms}
            onChange={(event) => onAcceptedTermsChange(event.target.checked)}
            className="sign-in-remember__checkbox"
            aria-invalid={errors.acceptedTerms ? true : undefined}
            aria-describedby={
              errors.acceptedTerms ? 'commission-acceptedTerms-error' : undefined
            }
          />
          <span>
            I agree to the{' '}
            <Link href="/terms" className="sign-in-link" target="_blank" rel="noopener noreferrer">
              Terms of Use
            </Link>{' '}
            and{' '}
            <Link href="/privacy" className="sign-in-link" target="_blank" rel="noopener noreferrer">
              Privacy Policy
            </Link>
            .
          </span>
        </label>
        {errors.acceptedTerms ? (
          <p id="commission-acceptedTerms-error" className="form-field-error" role="alert">
            <span className="form-field-error__icon" aria-hidden>
              !
            </span>
            {errors.acceptedTerms}
          </p>
        ) : null}
      </div>
    </>
  )
}
