// Customer or guest commission request detail view.
// Guest access uses the email token route. Paid checkout goes to Stripe when offered.

// Shared presentational detail for a commission request, used by both the signed-in
// account page and the guest email access token page. Data loading and pay handlers
// live in the page. The Pay CTA opens ConfirmDialog, then checkoutCommission runs the
// full offer amount through the gateway to Stripe, and paid flips true after its webhook.
import Link from 'next/link'

import AdminResourceDetail, {
  AdminMetaList,
  AdminResourceCard,
  type AdminMetaItem,
} from '@/components/admin/AdminResourceDetail'
import { CustomerCommissionStatusBadge } from '@/components/admin/AdminStatusBadge'
import StudioContactCard from '@/components/admin/StudioContactCard'
import ReferenceImagesBlock from '@/components/artwork/ReferenceImagesBlock'
import { homeSectionAttrs } from '@/components/home/homeBand'
import { Button } from '@/components/ui/Button'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import { field, followUpEmail, meta } from '@/lib/admin'
import { parseReferenceFilenames } from '@/lib/refs'
import { commissionStatusKind } from '@/lib/status'
import { formatBudgetRangeLabel, formatPrice } from '@/lib/format'
import { formatRelativeDay } from '@/lib/format'
import { parseCommissionDescription } from '@/lib/mappers/commission'
import { paymentActivityValue } from '@/lib/status'
import { requestNumberLabel } from '@/lib/refs'
import { fulfillmentMethodLabel, studioPickupAddress } from '@/lib/validation/fulfillment'
import type { Commission } from '@/types'

const REFERENCE_SLOT_COUNT = 3

type CommissionRequestDetailViewProps = {
  // account: signed-in customer detail page. guest: email access-token track/pay page.
  variant: 'account' | 'guest'
  commission: Commission
  subheading: string
  lede: string
  backHref: string
  backLabel: string
  payError: string
  paying: boolean
  confirmPay: boolean
  onRequestPay: () => void
  onConfirmPay: () => void
  onCancelConfirm: () => void
}

// CommissionRequestDetailView component or type for this screen.
export default function CommissionRequestDetailView({
  variant,
  commission,
  subheading,
  lede,
  backHref,
  backLabel,
  payError,
  paying,
  confirmPay,
  onRequestPay,
  onConfirmPay,
  onCancelConfirm,
}: CommissionRequestDetailViewProps) {
  const isAccount = variant === 'account'
  const { className: bandClass } = homeSectionAttrs('light')

  const title = requestNumberLabel(commission)
  // Kind drives offer card title, pay button visibility, and in-progress copy.
  const kind = commissionStatusKind(commission.status)
  const offerReady = kind === 'awaiting-payment'
  const inProgress = kind === 'in-progress'
  // offerAmount comes from commission-service after admin sends an offer.
  const offerAmount =
    commission.offerAmount != null && Number.isFinite(Number(commission.offerAmount))
      ? Number(commission.offerAmount)
      : null
  // Structured brief fields parsed from the stored description blob.
  const parsed = parseCommissionDescription(commission.description)
  const studioReply = commission.adminReply?.trim()
  // Prefer assigned admin email when claimed, otherwise public studio inbox.
  const studioEmail = followUpEmail(commission)

  // Account shows uploaded reference images. Guest gets a shorter summary with no images.
  const referenceSlots = isAccount
    ? (() => {
        const referenceFiles = parseReferenceFilenames(parsed.referenceImages)
        const uploadedImages = commission.images ?? []
        // Prefer uploaded image URLs. Fall back to filenames stored in the brief text.
        return Array.from({ length: REFERENCE_SLOT_COUNT }, (_, index) => {
          const image = uploadedImages[index]
          if (image) {
            return {
              filename: image.originalFilename?.trim() || `Image ${index + 1}`,
              url: image.imageUrl,
            }
          }
          const filename = referenceFiles[index] ?? null
          return filename ? { filename } : null
        })
      })()
    : null

  // Account project card is richer. Guest email-link view stays short.
  const projectItems: AdminMetaItem[] = isAccount
    ? [
        field('Piece type', commission.pieceType),
        field('Dimensions', commission.dimensions),
        field('Environment', parsed.environment),
        field('Mounting', parsed.mounting),
        field('Timeline', commission.timeline),
        field('Budget range (your estimate)', formatBudgetRangeLabel(commission.budgetRange)),
        field('Inspiration', commission.stylePreferences, { pre: true }),
        field('Materials and colours', commission.colorPreferences, { pre: true }),
      ]
    : [
        field('Piece type', commission.pieceType),
        field('Dimensions', commission.dimensions),
        field('Timeline', commission.timeline),
        field('Budget range', formatBudgetRangeLabel(commission.budgetRange)),
      ]

  // Fulfillment aside is account-only. Guest track/pay focuses on offer and reply.
  const fulfillmentItems = isAccount
    ? (
        [
          meta('Address line 1', commission.addressLine1),
          meta('Address line 2', commission.addressLine2),
          meta('Fulfillment', fulfillmentMethodLabel(commission.fulfillmentMethod)),
          meta('Notes', commission.fulfillmentNotes, { pre: true }),
          commission.fulfillmentMethod === 'pickup'
            ? meta('Pickup address', studioPickupAddress())
            : null,
        ] as (AdminMetaItem | null)[]
      ).filter((item): item is AdminMetaItem => item != null)
    : []

  const activityItems: AdminMetaItem[] = [
    field('Submitted', formatRelativeDay(commission.dateCreated)),
    field('Updated', formatRelativeDay(commission.dateUpdated)),
    ...(offerAmount != null ? [field('Offer amount', formatPrice(offerAmount))] : []),
    field('Payment', paymentActivityValue(commission.paidAt)),
  ]

  // Pay button only when awaiting payment and a finite offer amount exists.
  // Click opens ConfirmDialog. Actual checkout lives in the page handler.
  const offerFooter =
    offerReady && offerAmount != null ? (
      <div className="admin-resource__actions">
        <Button
          type="button"
          variant="primary"
          className="studio-form__submit"
          disabled={paying}
          onClick={onRequestPay}
        >
          {paying ? 'Starting payment…' : `Pay and accept · ${formatPrice(offerAmount)}`}
        </Button>
      </div>
    ) : undefined

  return (
    <section className={bandClass}>
      <div className="container-page">
        <AdminResourceDetail
          subheading={subheading}
          title={title}
          lede={lede}
          badge={<CustomerCommissionStatusBadge status={commission.status} large />}
          error={payError}
          backHref={backHref}
          backLabel={backLabel}
          main={
            <>
              {/* Project brief from commission columns and parsed description blob. */}
              <AdminResourceCard title="Project">
                {isAccount ? (
                  <div className="admin-resource__vision">
                    <p className="admin-resource__meta-label">Project vision</p>
                    <p className="admin-resource__brief">
                      {parsed.vision || 'Not provided'}
                    </p>
                  </div>
                ) : null}
                <AdminMetaList items={projectItems} />
                {referenceSlots ? (
                  <ReferenceImagesBlock
                    slots={referenceSlots}
                    previewTitle={title}
                    hideWhenEmpty
                  />
                ) : null}
              </AdminResourceCard>

              <AdminResourceCard
                title={offerReady ? 'Offer ready' : inProgress ? 'Commission started' : 'Studio reply'}
                description={
                  offerReady
                    ? `Pay the offer amount to accept and start. Follow-up details come by email from ${studioEmail}.`
                    : inProgress
                      ? `Payment received. Next steps continue by email from ${studioEmail}.`
                      : `Initial studio reply appears here when ready. Follow-up is by email from ${studioEmail}.`
                }
                footer={offerFooter}
              >
                {/* offerAmount and adminReply come from commission-service after admin sends an offer. */}
                {offerAmount != null ? (
                  <p className="admin-resource__brief">
                    {inProgress ? 'Paid' : 'Offer'}: {formatPrice(offerAmount)}
                  </p>
                ) : null}
                {studioReply ? (
                  <p className="admin-resource__brief">{studioReply}</p>
                ) : (
                  <p className="admin-resource__muted">No studio reply yet.</p>
                )}
              </AdminResourceCard>

              {!isAccount ? (
                <p className="admin-resource__muted">
                  Optional:{' '}
                  <Link href="/sign-up" className="admin-resource__back">
                    create an account
                  </Link>{' '}
                  with this email to see all requests in one place.
                </p>
              ) : null}
            </>
          }
          aside={
            <>
              {/* Contact email and phone from the commission row for customer follow-up. */}
              <StudioContactCard row={commission} />
              {fulfillmentItems.length > 0 ? (
                <AdminResourceCard title="Fulfillment">
                  <AdminMetaList items={fulfillmentItems} />
                </AdminResourceCard>
              ) : null}
              <AdminResourceCard title="Activity">
                <AdminMetaList items={activityItems} />
              </AdminResourceCard>
            </>
          }
        />
      </div>

      {/* Confirm then checkout (account or guest). Close blocked while paying. */}
      {offerAmount != null ? (
        <ConfirmDialog
          open={confirmPay}
          title="Pay and accept this offer?"
          confirmLabel={`Pay ${formatPrice(offerAmount)}`}
          cancelLabel="Keep reviewing"
          busy={paying}
          onCancel={() => {
            if (!paying) onCancelConfirm()
          }}
          onConfirm={onConfirmPay}
        >
          <p>
            Continue to Stripe to pay {formatPrice(offerAmount)} for {title}. This accepts
            the studio offer and starts your commission.
          </p>
        </ConfirmDialog>
      ) : null}
    </section>
  )
}
