'use client'

// Danger zone section on account settings below the profile cards.
// Active path: DisableAccountControl then confirm then BFF DELETE.
// Locked path (SUPER_ADMIN): grayed copy and button, not clickable.
// Same studio-danger-zone chrome as ArtworkDeleteZone (delete listing / work).
import DisableAccountControl from '@/components/account/DisableAccountControl'
import { Button } from '@/components/ui/Button'

type AccountDisableZoneProps = {
  // True while other account forms are busy.
  disabled?: boolean
  // SUPER_ADMIN cannot self-disable. Show the zone grayed out instead of hiding it.
  locked?: boolean
}

// Styled danger block. Locked variant keeps the control visible but inert.
export default function AccountDisableZone({
  disabled = false,
  locked = false,
}: AccountDisableZoneProps) {
  return (
    <section
      className={`studio-danger-zone${locked ? ' studio-danger-zone--locked' : ''}`}
      aria-labelledby="account-danger-zone-title"
    >
      <div className="studio-danger-zone__copy">
        <h3 id="account-danger-zone-title" className="studio-danger-zone__title">
          Disable account
        </h3>
        <p className="studio-danger-zone__lede">
          {locked
            ? 'Super admin accounts cannot be disabled.'
            : 'Turn off this account so it can no longer sign in. Contact the studio to restore access.'}
        </p>
      </div>

      {locked ? (
        // Visible but not clickable. Explains the studio-owner self-disable rule.
        <Button
          type="button"
          variant="secondary"
          className="studio-danger-zone__action"
          disabled
          aria-disabled="true"
        >
          Disable account
        </Button>
      ) : (
        <DisableAccountControl>
          {({ openConfirm, disabling, disabled: busy }) => (
            // Button opens confirm dialog before BFF DELETE runs through disableAuthMe.
            <Button
              type="button"
              variant="secondary"
              className="studio-danger-zone__action"
              disabled={disabled || busy}
              onClick={openConfirm}
            >
              {disabling ? 'Disabling…' : 'Disable account'}
            </Button>
          )}
        </DisableAccountControl>
      )}
    </section>
  )
}
