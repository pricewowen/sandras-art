import type { Metadata } from 'next'

import { homeSectionAttrs } from '@/components/home/homeBand'

export const metadata: Metadata = {
  title: 'My account',
  description: 'Your Sandra Armstrong account.',
  robots: { index: false, follow: false },
}

export default function AccountPage() {
  const { className: bandClass } = homeSectionAttrs('light')

  return (
    <section className={`${bandClass} account-page`}>
      <div className="container-page page-intro">
        <p className="subheading">Account</p>
        <h1 className="page-intro__title font-display">My account</h1>
        <p className="page-intro__lede">
          Commission history and reviews will appear here in a future update.
          You are signed in as a customer.
        </p>
      </div>
    </section>
  )
}
