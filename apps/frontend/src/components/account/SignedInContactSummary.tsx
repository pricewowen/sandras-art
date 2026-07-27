// Read-only summary of saved profile fields on commission and shop forms.
// Values come from getAuthMe then profileValuesFromAuthMe in the parent form.
import Link from 'next/link'

import {
  PROFILE_SYNC_HINT,
  type ProfileContactValues,
} from '@/lib/account/profileContact'
import { formatPhoneNumber, hasPhoneNumber } from '@/lib/formatPhoneNumber'

type SignedInContactSummaryProps = {
  // Values from getAuthMe or profileValuesFromAuthMe.
  values: ProfileContactValues
  // When true, show the save-missing-fields hint after submit.
  showSyncHint?: boolean
  accountHref?: string
}

// Checkout-style account summary with one line per saved field and Edit account link.
export default function SignedInContactSummary({
  values,
  showSyncHint = false,
  accountHref = '/account',
}: SignedInContactSummaryProps) {
  const name = [values.firstName.trim(), values.lastName.trim()]
    .filter(Boolean)
    .join(' ')
  // Join line 1 and line 2 with a comma when both are present.
  const address = [values.addressLine1.trim(), values.addressLine2.trim()]
    .filter(Boolean)
    .join(', ')

  // Only render lines that have a value.
  const lines = [
    { key: 'name', value: name },
    { key: 'email', value: values.email.trim() },
    {
      key: 'phone',
      value: hasPhoneNumber(values.phone) ? formatPhoneNumber(values.phone) : '',
    },
    { key: 'address', value: address },
  ].filter((line) => Boolean(line.value))

  if (lines.length === 0) return null

  return (
    <aside className="signed-in-contact" aria-label="Your account details">
      <div className="signed-in-contact__header">
        <p className="signed-in-contact__eyebrow">Saved details</p>
        <Link href={accountHref} className="sign-in-link">
          Edit account
        </Link>
      </div>
      <div className="signed-in-contact__lines">
        {lines.map((line) => (
          <p key={line.key} className="signed-in-contact__line">
            {line.value}
          </p>
        ))}
      </div>
      {showSyncHint ? (
        <p className="signed-in-contact__hint">{PROFILE_SYNC_HINT}</p>
      ) : null}
    </aside>
  )
}
