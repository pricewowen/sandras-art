// Read-only purchase review step, the last screen before ShopPurchaseForm calls checkoutArtwork.
// Parent owns validation and the Stripe hop. This step only renders piece, contact, and fulfillment.
// Lives in the existing studio-form shell. Grouped meta lists, no nested cards.
import {
  AdminMetaList,
  type AdminMetaItem,
} from '@/components/admin/AdminResourceDetail'
import { formatPhoneNumber, hasPhoneNumber } from '@/lib/format'
import { formatPrice } from '@/lib/format'
import {
  fulfillmentMethodLabel,
  studioPickupAddress,
  type FulfillmentFormData,
} from '@/lib/validation/fulfillment'

// Snapshot passed down from ShopPurchaseForm props, not a fresh getArtworkById call.
export type ShopPurchasePieceSummary = {
  title: string
  price: number
  category?: string
  dimensions?: string
  medium?: string
}

type ShopPurchaseReviewStepProps = {
  // Piece summary and price shown read-only above Confirm payment.
  piece: ShopPurchasePieceSummary
  // Details step values, re-shown here for a final check before checkoutArtwork.
  contact: {
    firstName: string
    lastName: string
    email: string
    phone: string
  }
  // Already merged with profile address for dropoff. See withProfileAddressForDropoff.
  fulfillment: FulfillmentFormData
}

// Em dash placeholder for any blank field so review rows never look broken.
function displayOrDash(value: string | null | undefined): string {
  const trimmed = value?.trim() ?? ''
  return trimmed || '—'
}

// ShopPurchaseReviewStep component or type for this screen.
export default function ShopPurchaseReviewStep({
  piece,
  contact,
  fulfillment,
}: ShopPurchaseReviewStepProps) {
  // Price here is the mapped UiArtwork price passed down from the route, not re-fetched.
  const pieceItems: AdminMetaItem[] = [
    { label: 'Title', value: displayOrDash(piece.title) },
    { label: 'Price', value: formatPrice(piece.price) },
    ...(piece.category
      ? [{ label: 'Type', value: displayOrDash(piece.category) }]
      : []),
    ...(piece.dimensions?.trim()
      ? [{ label: 'Size', value: displayOrDash(piece.dimensions) }]
      : []),
    ...(piece.medium?.trim()
      ? [{ label: 'Materials', value: displayOrDash(piece.medium) }]
      : []),
  ]

  // Contact rows mirror the Details step fields verbatim, no re-validation here.
  const contactItems: AdminMetaItem[] = [
    { label: 'First name', value: displayOrDash(contact.firstName) },
    { label: 'Last name', value: displayOrDash(contact.lastName) },
    { label: 'Email', value: displayOrDash(contact.email) },
    {
      label: 'Phone',
      value: hasPhoneNumber(contact.phone)
        ? formatPhoneNumber(contact.phone)
        : '—',
    },
  ]

  // Address rows only show for dropoff. Pickup rows show the fixed studio address instead.
  const fulfillmentItems: AdminMetaItem[] = [
    ...(fulfillment.fulfillmentMethod === 'dropoff'
      ? [
          {
            label: 'Address line 1',
            value: displayOrDash(fulfillment.addressLine1),
          },
          {
            label: 'Address line 2',
            value: displayOrDash(fulfillment.addressLine2),
          },
        ]
      : []),
    {
      label: 'Method',
      value: fulfillmentMethodLabel(fulfillment.fulfillmentMethod) || '—',
    },
    {
      label: 'Notes',
      value: displayOrDash(fulfillment.fulfillmentNotes),
    },
    ...(fulfillment.fulfillmentMethod === 'pickup'
      ? [{ label: 'Pickup address', value: studioPickupAddress() }]
      : []),
  ]

  // Three groups, each just a heading plus an AdminMetaList, reusing the same styling as the admin desk detail views.
  return (
    <div className="purchase-review-groups">
      <section className="purchase-review-group" aria-labelledby="purchase-review-piece">
        <h3 id="purchase-review-piece" className="purchase-review-group__title">
          Piece
        </h3>
        <div className="admin-resource__card-body">
          <AdminMetaList items={pieceItems} />
        </div>
      </section>

      <section
        className="purchase-review-group"
        aria-labelledby="purchase-review-contact"
      >
        <h3 id="purchase-review-contact" className="purchase-review-group__title">
          Contact
        </h3>
        <div className="admin-resource__card-body">
          <AdminMetaList items={contactItems} />
        </div>
      </section>

      <section
        className="purchase-review-group"
        aria-labelledby="purchase-review-fulfillment"
      >
        <h3
          id="purchase-review-fulfillment"
          className="purchase-review-group__title"
        >
          Fulfillment
        </h3>
        <div className="admin-resource__card-body">
          <AdminMetaList items={fulfillmentItems} />
        </div>
      </section>
    </div>
  )
}
