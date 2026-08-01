// Read-only purchase review before Stripe.
// Lives in the existing form shell — grouped lists, no nested cards.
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

export type ShopPurchasePieceSummary = {
  title: string
  price: number
  category?: string
  dimensions?: string
  medium?: string
}

type ShopPurchaseReviewStepProps = {
  piece: ShopPurchasePieceSummary
  contact: {
    firstName: string
    lastName: string
    email: string
    phone: string
  }
  fulfillment: FulfillmentFormData
}

function displayOrDash(value: string | null | undefined): string {
  const trimmed = value?.trim() ?? ''
  return trimmed || '—'
}

export default function ShopPurchaseReviewStep({
  piece,
  contact,
  fulfillment,
}: ShopPurchaseReviewStepProps) {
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

  const fulfillmentItems: AdminMetaItem[] = [
    {
      label: 'Method',
      value: fulfillmentMethodLabel(fulfillment.fulfillmentMethod) || '—',
    },
    ...(fulfillment.fulfillmentMethod === 'pickup'
      ? [{ label: 'Pickup address', value: studioPickupAddress() }]
      : []),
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
      label: 'Notes',
      value: displayOrDash(fulfillment.fulfillmentNotes),
    },
  ]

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
