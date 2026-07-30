'use client'

// Step 1 of the commission wizard: contact info and Calgary fulfillment method.
// Parent keeps CommissionFormData. validateCommissionStep runs on Continue.
// Final submit maps these fields into the create body via mapCommissionFormToApi.
// That body goes through submitCommission to the gateway, then commission-service.
import SignedInContactSummary from '@/components/account/SignedInContactSummary'
import ContactFieldsBlock from '@/components/forms/ContactFieldsBlock'
import FulfillmentFields from '@/components/fulfillment/FulfillmentFields'
import {
  hasMissingContactInputs,
  type ProfileContactPresence,
  type ProfileContactValues,
} from '@/lib/account/profileContact'
import {
  commissionFieldMaxLength,
  type CommissionFormData,
  type CommissionFormErrors,
} from '@/lib/validation/commission'

type CommissionContactStepProps = {
  form: CommissionFormData
  errors: CommissionFormErrors
  // Null for guests. Built from getAuthMe when a customer session exists.
  profilePresence: ProfileContactPresence | null
  // Snapshot for the signed-in summary card and drop-off address reuse.
  savedContact: ProfileContactValues | null
  onFieldChange: (key: keyof CommissionFormData, value: string) => void
}

export default function CommissionContactStep({
  form,
  errors,
  profilePresence,
  savedContact,
  onFieldChange,
}: CommissionContactStepProps) {
  // Signed-in customers skip fields already stored on their profile.
  const signedIn = profilePresence != null
  const showFirstName = !signedIn || !profilePresence.firstName
  const showLastName = !signedIn || !profilePresence.lastName
  const showEmail = !signedIn || !profilePresence.email
  const showPhone = !signedIn || !profilePresence.phone
  // Drop-off can reuse the saved street address without showing inputs again.
  const hideAddressFields = Boolean(signedIn && profilePresence.addressLine1)
  // Hint when submit will also save missing profile fields via updateAuthMe.
  const showSyncHint =
    signedIn &&
    (hasMissingContactInputs(profilePresence) || !profilePresence.addressLine1)

  return (
    <>
      {/* Read-only summary of values already on the account. Not submitted by itself. */}
      {savedContact ? (
        <SignedInContactSummary
          values={savedContact}
          showSyncHint={showSyncHint}
        />
      ) : null}

      {/* Visible contact inputs. Hidden fields still live on form from getAuthMe prefill. */}
      <ContactFieldsBlock
        values={form}
        errors={errors}
        showFirstName={showFirstName}
        showLastName={showLastName}
        showEmail={showEmail}
        showPhone={showPhone}
        phoneMaxLength={commissionFieldMaxLength.phone}
        emailHint="Used for quotes and project updates."
        phoneHint="Optional. Use phone for updates if you prefer."
        onFieldChange={onFieldChange}
      />

      {/* Pickup or drop-off. Travels in the create payload with contact fields. */}
      <FulfillmentFields
        values={form}
        errors={errors}
        hideAddressFields={hideAddressFields}
        onChange={(key, value) => onFieldChange(key, value)}
      />
    </>
  )
}
