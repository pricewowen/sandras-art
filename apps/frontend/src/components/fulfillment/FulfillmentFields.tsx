// Pickup or drop-off fields shared by commission and shop purchase forms.
// Values travel with submitCommission or checkoutArtwork as fulfillment payload through the gateway.
// Commission create stores them on the commission-service row. Shop checkout stores them on the order.
import { type ChangeEvent } from 'react'

import FormStepReveal from '@/components/ui/FormStepReveal'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { Placeholders } from '@/lib/copy/placeholders'
import { PROFILE_ADDRESS_IN_USE_HINT } from '@/lib/account/profileContact'
import {
  fulfillmentFieldMaxLength,
  fulfillmentMethodHint,
  fulfillmentMethodOptions,
  type FulfillmentFormData,
  type FulfillmentFormErrors,
} from '@/lib/validation/fulfillment'

type FulfillmentFieldsProps = {
  values: FulfillmentFormData
  errors: FulfillmentFormErrors
  onChange: (key: keyof FulfillmentFormData, value: string) => void
  // When true, drop-off uses the account address and hides address inputs.
  hideAddressFields?: boolean
}

export default function FulfillmentFields({
  values,
  errors,
  onChange,
  hideAddressFields = false,
}: FulfillmentFieldsProps) {
  // Lift each field change into the parent form state. Parent later maps to API bodies.
  const change =
    (key: keyof FulfillmentFormData) =>
    (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      onChange(key, event.target.value)

  // Reveal address inputs only for drop-off.
  const dropoffOpen = values.fulfillmentMethod === 'dropoff'
  // Address inputs only show for drop-off when the profile has no saved address.
  const showAddressInputs = dropoffOpen && !hideAddressFields
  // Hint copy switches between pickup and drop-off guidance.
  // Empty method uses neutral copy so drop-off wording does not show before a choice.
  const notesHint =
    values.fulfillmentMethod === 'pickup'
      ? 'Optional. Preferred pickup time or other notes.'
      : values.fulfillmentMethod === 'dropoff'
        ? 'Optional. Buzzer, unit, access notes, or preferred window.'
        : 'Optional. Add pickup or drop-off notes after you choose a method.'

  return (
    <>
      <div className="studio-form__group">
        {/* Required method. Parent validation clears address errors when the method changes. */}
        <Select
          id="fulfillmentMethod"
          name="fulfillmentMethod"
          label="Fulfillment"
          required
          value={values.fulfillmentMethod}
          onChange={change('fulfillmentMethod')}
          error={errors.fulfillmentMethod}
          placeholder={Placeholders.selectFulfillment}
          options={fulfillmentMethodOptions}
          hint={
            // Signed-in drop-off with a saved address explains why the street inputs are hidden.
            dropoffOpen && hideAddressFields
              ? PROFILE_ADDRESS_IN_USE_HINT
              : fulfillmentMethodHint(values.fulfillmentMethod)
          }
        />

        {/* Street lines required for drop-off unless hideAddressFields fills them from the profile. */}
        <FormStepReveal open={showAddressInputs}>
          <div className="studio-form__grid studio-form__grid--2">
            <Input
              id="addressLine1"
              name="addressLine1"
              label="Address line 1"
              required
              value={values.addressLine1}
              onChange={change('addressLine1')}
              error={errors.addressLine1}
              autoComplete="address-line1"
              placeholder={Placeholders.addressLine1}
              maxLength={fulfillmentFieldMaxLength.addressLine1}
            />
            <Input
              id="addressLine2"
              name="addressLine2"
              label="Address line 2"
              value={values.addressLine2}
              onChange={change('addressLine2')}
              error={errors.addressLine2}
              autoComplete="address-line2"
              placeholder={Placeholders.addressLine2}
              maxLength={fulfillmentFieldMaxLength.addressLine2}
            />
          </div>
        </FormStepReveal>
      </div>

      {/* Notes travel with commission create or checkoutArtwork fulfillment payload. */}
      <Textarea
        id="fulfillmentNotes"
        name="fulfillmentNotes"
        label="Notes"
        value={values.fulfillmentNotes}
        onChange={change('fulfillmentNotes')}
        error={errors.fulfillmentNotes}
        placeholder={Placeholders.fulfillmentNotes}
        maxLength={fulfillmentFieldMaxLength.fulfillmentNotes}
        hint={notesHint}
        rows={3}
      />
    </>
  )
}
