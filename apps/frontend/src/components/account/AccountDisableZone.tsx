'use client'

// Danger zone section on account settings below the profile cards.
// Wires DisableAccountControl so confirm then BFF DELETE share one UI block.
// Same studio-danger-zone chrome as ArtworkDeleteZone (delete listing / work).
// Soft disable sets enabled=false. SUPER_ADMIN never sees this block.
import DisableAccountControl from '@/components/account/DisableAccountControl'
import { Button } from '@/components/ui/Button'

type AccountDisableZoneProps = {
  disabled?: boolean
}

// Styled danger block with copy and a button wired to DisableAccountControl.
export default function AccountDisableZone({ disabled = false }: AccountDisableZoneProps) {
  return (
    <section className="studio-danger-zone" aria-labelledby="account-danger-zone-title">
      <div className="studio-danger-zone__copy">
        <h3 id="account-danger-zone-title" className="studio-danger-zone__title">
          Disable account
        </h3>
        <p className="studio-danger-zone__lede">
          Turn off this account so it can no longer sign in. Contact the studio to restore access.
        </p>
      </div>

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
    </section>
  )
}
