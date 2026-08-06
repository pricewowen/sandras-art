// Shared first name, last name, email, and phone fields for purchase and commission forms.
// Validation helpers live in lib/validation. Locked fields come from a signed-in profile.

// Shared firstName/lastName/email/phone fields for commission and shop purchase forms.
// Callers hide fields already saved on a signed-in profile via the show flags.
// On commission submit, values sit on CommissionFormData until validateCommissionForm runs.
// Then mapCommissionFormToApi packs them into the create body for submitCommission.
import { type ChangeEvent } from 'react'

import { Input } from '@/components/ui/Input'
import { Placeholders } from '@/lib/copy/placeholders'
import { FieldLimits } from '@/lib/validation/fieldLimits'

type ContactFieldsValues = {
  firstName: string
  lastName: string
  email: string
  phone: string
}

type ContactFieldsErrors = {
  firstName?: string
  lastName?: string
  email?: string
  phone?: string
}

type ContactFieldsBlockProps = {
  values: ContactFieldsValues
  errors: ContactFieldsErrors
  onFieldChange: (key: keyof ContactFieldsValues, value: string) => void
  // Individual show flags hide fields already stored on a signed-in profile.
  showFirstName?: boolean
  showLastName?: boolean
  showEmail?: boolean
  showPhone?: boolean
  // Prefixes input ids so more than one contact block can live on a page.
  idPrefix?: string
  // Display mask cap differs by caller. Omit to leave the input unbounded.
  phoneMaxLength?: number
  emailHint?: string
  phoneHint?: string
  // Shop keeps the 2-col grid even with a single name field visible. Commission does not.
  wrapSingleNameInGrid?: boolean
}

// Renders the firstName/lastName row, then email, then phone. Locked or hidden fields are
// dropped entirely rather than disabled, matching the commission and shop purchase forms.
export default function ContactFieldsBlock({
  values,
  errors,
  onFieldChange,
  showFirstName = true,
  showLastName = true,
  showEmail = true,
  showPhone = true,
  idPrefix = '',
  phoneMaxLength,
  emailHint,
  phoneHint,
  wrapSingleNameInGrid = false,
}: ContactFieldsBlockProps) {
  // Parent usually formats phone and clears that field error on change.
  const change =
    (key: keyof ContactFieldsValues) => (event: ChangeEvent<HTMLInputElement>) =>
      onFieldChange(key, event.target.value)

  const showNameRow = showFirstName || showLastName
  const firstNameField = showFirstName ? (
    <Input
      id={`${idPrefix}firstName`}
      name="firstName"
      label="First name"
      required
      value={values.firstName}
      onChange={change('firstName')}
      error={errors.firstName}
      autoComplete="given-name"
      placeholder={Placeholders.firstName}
      maxLength={FieldLimits.name}
    />
  ) : null
  const lastNameField = showLastName ? (
    <Input
      id={`${idPrefix}lastName`}
      name="lastName"
      label="Last name"
      required
      value={values.lastName}
      onChange={change('lastName')}
      error={errors.lastName}
      autoComplete="family-name"
      placeholder={Placeholders.lastName}
      maxLength={FieldLimits.name}
    />
  ) : null

  return (
    <>
      {/* Two-column grid when both names show. Optional wrap keeps shop layout stable. */}
      {showNameRow ? (
        showFirstName && showLastName ? (
          <div className="studio-form__grid studio-form__grid--2">
            {firstNameField}
            {lastNameField}
          </div>
        ) : wrapSingleNameInGrid ? (
          <div className="studio-form__grid studio-form__grid--2">
            {firstNameField}
            {lastNameField}
          </div>
        ) : (
          firstNameField ?? lastNameField
        )
      ) : null}

      {/* Email is required when shown. Guest commission create uses it for access-token emails. */}
      {showEmail ? (
        <Input
          id={`${idPrefix}email`}
          name="email"
          type="email"
          label="Email"
          required
          value={values.email}
          onChange={change('email')}
          error={errors.email}
          autoComplete="email"
          inputMode="email"
          placeholder={Placeholders.email}
          maxLength={FieldLimits.email}
          hint={emailHint}
        />
      ) : null}

      {/* Phone is optional in commission validation when the field is shown. */}
      {showPhone ? (
        <Input
          id={`${idPrefix}phone`}
          name="phone"
          type="tel"
          label="Phone"
          value={values.phone}
          onChange={change('phone')}
          error={errors.phone}
          autoComplete="tel"
          placeholder={Placeholders.phone}
          maxLength={phoneMaxLength}
          hint={phoneHint}
        />
      ) : null}
    </>
  )
}
