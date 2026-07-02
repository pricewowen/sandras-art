import type { Metadata } from 'next'

import Image from 'next/image'

import SignInForm from '@/components/auth/SignInForm'

import { homeSectionAttrs } from '@/components/home/homeBand'

import ScrollReveal from '@/components/ui/ScrollReveal'



export const metadata: Metadata = {

  title: 'Sign in',

  description: 'Sign in to your account.',

  robots: { index: false, follow: false },

}



export default function SignInPage() {

  const { className: bandClass } = homeSectionAttrs('light', { flush: true })



  return (

    <section className={`${bandClass} index-section--flush sign-in-page`}>

      <div className="sign-in-layout">

        <div className="sign-in-layout__media" aria-hidden="true">

          <Image

            src="/images/auth/sign-in-panel.png"

            alt=""

            fill

            className="object-cover"

            sizes="(min-width: 1024px) 50vw, 100vw"

            priority

          />

        </div>



        <div className="sign-in-layout__form">

          <ScrollReveal variant="fade-up">

            <SignInForm />

          </ScrollReveal>

        </div>

      </div>

    </section>

  )

}


