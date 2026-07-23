'use client'

// Customer commission detail. Pay full offer when status is Awaiting Payment.
import { useCallback, useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'

import AdminResourceDetail, {
  AdminMetaList,
  AdminResourceCard,
  AdminResourceEmpty,
  type AdminMetaItem,
} from '@/components/admin/AdminResourceDetail'
import { CustomerCommissionStatusBadge } from '@/components/admin/AdminStatusBadge'
import { homeSectionAttrs } from '@/components/home/homeBand'
import { Button } from '@/components/ui/Button'
import {
  checkoutCommission,
  getMyCommissionById,
} from '@/lib/api'
import { clearJwtToken, getJwtToken } from '@/lib/auth'
import { commissionStatusKind } from '@/lib/commissionStatus'
import { formatRelativeDay } from '@/lib/formatRelativeDay'
import { parseCommissionDescription } from '@/lib/mappers/commission'
import { requestNumberLabel, requestPublicPath } from '@/lib/publicRef'
import { fulfillmentMethodLabel } from '@/lib/validation/fulfillment'
import type { Commission } from '@/types'

function formatOfferCad(amount: number): string {
  const label = new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
    currencyDisplay: 'narrowSymbol',
  }).format(amount)
  return `${label} CAD`
}

function field(
  label: string,
  value: string | null | undefined,
  options?: { pre?: boolean },
): AdminMetaItem {
  const trimmed = value?.trim()
  return {
    label,
    value: trimmed || 'Not provided',
    pre: Boolean(options?.pre && trimmed),
  }
}

function optionalMeta(
  label: string,
  value: string | null | undefined,
  options?: { pre?: boolean },
): AdminMetaItem | null {
  const trimmed = value?.trim()
  if (!trimmed) return null
  return { label, value: trimmed, pre: Boolean(options?.pre) }
}

function parseReferenceFilenames(raw?: string): string[] {
  if (!raw?.trim()) return []
  return raw
    .split(',')
    .map((name) => name.trim())
    .filter(Boolean)
}

function referenceExtLabel(filename: string): string {
  const ext = filename.includes('.')
    ? filename.slice(filename.lastIndexOf('.') + 1).trim()
    : ''
  return (ext || 'img').slice(0, 4).toUpperCase()
}

function requestTitle(commission: Commission): string {
  return commission.pieceType?.trim() || 'Commission request'
}

export default function CustomerCommissionDetailPage() {
  const router = useRouter()
  const params = useParams()
  const id = String(params.id ?? '')
  const { className: bandClass } = homeSectionAttrs('light')

  const [commission, setCommission] = useState<Commission | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [payError, setPayError] = useState('')
  const [paying, setPaying] = useState(false)

  const loadCommission = useCallback(async () => {
    const token = getJwtToken()
    if (!token || !id) return

    setLoading(true)
    setError('')

    try {
      const response = await getMyCommissionById(token, id)
      setCommission(response.data)
    } catch (err) {
      const message = err instanceof Error ? err.message : ''
      if (/^unauthorized$/i.test(message)) {
        clearJwtToken()
        router.replace('/sign-in')
        return
      }
      if (/not be found|not found/i.test(message)) {
        setError('Request not found.')
      } else {
        setError('This request did not load. Try again.')
      }
      setCommission(null)
    } finally {
      setLoading(false)
    }
  }, [id, router])

  useEffect(() => {
    void loadCommission()
  }, [loadCommission])

  async function onPayAndAccept() {
    if (!commission) return
    const token = getJwtToken()
    if (!token) {
      router.replace('/sign-in')
      return
    }

    setPaying(true)
    setPayError('')
    try {
      const result = await checkoutCommission(
        token,
        requestPublicPath(commission),
      )
      if (result.checkoutUrl) {
        window.location.assign(result.checkoutUrl)
        return
      }
      // Stub path: paid immediately with no Stripe redirect.
      await loadCommission()
    } catch (err) {
      const message = err instanceof Error ? err.message : ''
      if (/^unauthorized$/i.test(message)) {
        clearJwtToken()
        router.replace('/sign-in')
        return
      }
      setPayError(message || 'Payment could not start. Try again.')
    } finally {
      setPaying(false)
    }
  }

  if (loading) {
    return (
      <section className={bandClass}>
        <div className="container-page">
          <p className="admin-empty">Loading…</p>
        </div>
      </section>
    )
  }

  if (error || !commission) {
    return (
      <section className={bandClass}>
        <div className="container-page">
          <AdminResourceEmpty
            subheading="Account"
            title="Request"
            message={error || 'Request not found.'}
            backHref="/account/commissions"
            backLabel="Back to requests"
          />
        </div>
      </section>
    )
  }

  const title = requestTitle(commission)
  const kind = commissionStatusKind(commission.status)
  const offerReady = kind === 'awaiting-payment'
  const inProgress = kind === 'in-progress'
  const offerAmount =
    commission.offerAmount != null && Number.isFinite(Number(commission.offerAmount))
      ? Number(commission.offerAmount)
      : null
  const parsed = parseCommissionDescription(commission.description)
  const referenceFiles = parseReferenceFilenames(parsed.referenceImages)
  const uploadedImages = commission.images ?? []
  const REFERENCE_SLOT_COUNT = Math.max(
    0,
    Math.min(5, uploadedImages.length || referenceFiles.length),
  )
  const referenceSlots = Array.from({ length: REFERENCE_SLOT_COUNT }, (_, index) => {
    const image = uploadedImages[index]
    if (image) {
      return {
        filename: image.originalFilename?.trim() || `Image ${index + 1}`,
        url: image.imageUrl,
      }
    }
    const filename = referenceFiles[index] ?? null
    return filename ? { filename, url: null as string | null } : null
  })

  const projectItems: AdminMetaItem[] = [
    field('Request number', requestNumberLabel(commission)),
    field('Piece type', commission.pieceType),
    field('Dimensions', commission.dimensions),
    field('Environment', parsed.environment),
    field('Mounting', parsed.mounting),
    field('Timeline', commission.timeline),
    field('Budget range (your estimate)', commission.budgetRange),
    field('Inspiration', commission.stylePreferences, { pre: true }),
    field('Materials and colours', commission.colorPreferences, { pre: true }),
  ]

  const fulfillmentItems = (
    [
      optionalMeta('Fulfillment', fulfillmentMethodLabel(commission.fulfillmentMethod)),
      optionalMeta('Address line 1', commission.addressLine1),
      optionalMeta('Address line 2', commission.addressLine2),
      optionalMeta('Notes', commission.fulfillmentNotes, { pre: true }),
    ] as (AdminMetaItem | null)[]
  ).filter((item): item is AdminMetaItem => item != null)

  const activityItems: AdminMetaItem[] = [
    field('Submitted', formatRelativeDay(commission.dateCreated)),
    field('Updated', formatRelativeDay(commission.dateUpdated)),
    ...(offerAmount != null
      ? [field('Offer amount', formatOfferCad(offerAmount))]
      : []),
    ...(commission.paidAt
      ? [field('Paid', formatRelativeDay(commission.paidAt))]
      : []),
  ]

  const studioReply = commission.adminReply?.trim()

  const offerFooter =
    offerReady && offerAmount != null ? (
      <div className="admin-resource__actions">
        <Button
          type="button"
          variant="primary"
          className="studio-form__submit"
          disabled={paying}
          onClick={() => {
            void onPayAndAccept()
          }}
        >
          {paying ? 'Starting payment…' : `Pay and accept · ${formatOfferCad(offerAmount)}`}
        </Button>
      </div>
    ) : undefined

  return (
    <section className={bandClass}>
      <div className="container-page">
        <AdminResourceDetail
          subheading="Account"
          title={title}
          lede="Your commission details and studio updates."
          badge={<CustomerCommissionStatusBadge status={commission.status} large />}
          error={payError}
          backHref="/account/commissions"
          backLabel="Back to requests"
          main={
            <>
              <AdminResourceCard title="Project">
                <div className="admin-resource__vision">
                  <p className="admin-resource__meta-label">Project vision</p>
                  <p className="admin-resource__brief">
                    {parsed.vision || 'Not provided'}
                  </p>
                </div>
                <AdminMetaList items={projectItems} />
                {referenceSlots.length > 0 ? (
                  <div className="admin-resource__refs-block">
                    <p className="admin-resource__meta-label">References</p>
                    <ul className="admin-resource__refs" aria-label="References">
                      {referenceSlots.map((slot, index) => (
                        <li
                          key={slot ? `${slot.filename}-${index}` : `empty-${index}`}
                          className={
                            slot
                              ? 'admin-resource__ref'
                              : 'admin-resource__ref admin-resource__ref--empty'
                          }
                        >
                          <span className="admin-resource__ref-thumb" aria-hidden>
                            {slot?.url ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={slot.url} alt="" />
                            ) : slot ? (
                              referenceExtLabel(slot.filename)
                            ) : (
                              index + 1
                            )}
                          </span>
                          {slot ? (
                            <p className="admin-resource__ref-name">{slot.filename}</p>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </AdminResourceCard>

              <AdminResourceCard
                title={offerReady ? 'Offer ready' : inProgress ? 'Commission started' : 'Studio reply'}
                description={
                  offerReady
                    ? 'Pay the offer amount to accept and start your commission.'
                    : inProgress
                      ? 'Your payment was received. The studio is working on your piece.'
                      : undefined
                }
                footer={offerFooter}
              >
                {offerAmount != null ? (
                  <p className="admin-resource__brief">
                    {inProgress ? 'Paid' : 'Offer'}: {formatOfferCad(offerAmount)}
                  </p>
                ) : null}
                {studioReply ? (
                  <p className="admin-resource__brief">{studioReply}</p>
                ) : (
                  <p className="admin-resource__muted">No studio reply yet.</p>
                )}
              </AdminResourceCard>
            </>
          }
          aside={
            <>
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
    </section>
  )
}
