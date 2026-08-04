// Insertable reply presets for admin commission accept/decline.
// Fill the message textarea only. Admin still edits and confirms Send.
// No API hop. AI draft remains a separate preview path.

type CommissionReplyTemplate = {
  id: string
  label: string
  // Plain text inserted into the reply field when the admin picks this preset.
  body: string
}

export const COMMISSION_REPLY_TEMPLATES: CommissionReplyTemplate[] = [
  {
    id: 'accept-offer',
    label: 'Accept with offer',
    body: [
      'Thank you for your commission request. I am happy to take this on.',
      '',
      'Please find my offer amount above. When you are ready, use the payment link in your email to secure the work.',
      '',
      'I will follow up after payment with next steps and timing.',
    ].join('\n'),
  },
  {
    id: 'accept-next-steps',
    label: 'Accept next steps',
    body: [
      'Thank you for your request. I can proceed with this commission at the offer amount shown.',
      '',
      'After you pay via the link in your email, I will confirm materials, size, and timeline with you before starting.',
    ].join('\n'),
  },
  {
    id: 'decline',
    label: 'Decline politely',
    body: [
      'Thank you for thinking of me for this piece.',
      '',
      'I am not able to take on this commission at the moment. I appreciate you reaching out and hope we can work together another time.',
    ].join('\n'),
  },
]
