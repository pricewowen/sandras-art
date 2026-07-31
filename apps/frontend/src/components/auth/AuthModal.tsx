'use client'

// In-app auth overlay. Same forms as standalone pages. Closes after JWT is set on sign-in.
// Child forms own form then validation then api.ts then auth-service. This shell only hosts them.
// Sign-in uses POST /api/auth/login (HttpOnly cookie). Session UI uses GET /api/auth/session.
import { useEffect, useId, useRef, useState, type AnimationEvent } from 'react'
import SignInForm from '@/components/auth/SignInForm'
import SignUpForm from '@/components/auth/SignUpForm'
import ForgotPasswordForm from '@/components/auth/ForgotPasswordForm'
import VerifyPendingForm from '@/components/auth/VerifyPendingForm'
import { useAuthModal } from '@/components/auth/AuthModalContext'
import { acquireBodyScrollLock } from '@/lib/ui'

// Renders sign-in / sign-up / forgot / verify-pending without leaving the current page.
export default function AuthModal() {
  // Mode and pendingEmail come from AuthModalContext. No JWT storage here.
  const { isOpen, mode, pendingEmail, close, switchMode } = useAuthModal()
  // Shared labelledby id for the dialog title inside each form.
  const titleId = useId()
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  // Tracks prior mode so body can animate when the user switches forms.
  const previousModeRef = useRef(mode)
  const [isModeSwitch, setIsModeSwitch] = useState(false)
  // Keep modal mounted while exit animation plays.
  const [present, setPresent] = useState(false)
  // True while closing CSS animation runs, before present becomes false.
  const [closing, setClosing] = useState(false)

  // When open, show immediately. When closing, start the exit animation first.
  // present keeps the overlay mounted so CSS exit animation can finish.
  useEffect(() => {
    if (isOpen) {
      setPresent(true)
      setClosing(false)
      return
    }

    if (present) {
      setClosing(true)
      previousModeRef.current = mode
      setIsModeSwitch(false)
    }
  }, [isOpen, present, mode])

  // Animate body swap when user switches between sign-in, sign-up, etc.
  // Forms remount via key={mode} so field state does not leak across modes.
  useEffect(() => {
    if (!isOpen || !present || closing) return

    if (previousModeRef.current !== mode) {
      setIsModeSwitch(true)
      previousModeRef.current = mode
    }
  }, [isOpen, present, closing, mode])

  // Prevent background scroll while modal is visible.
  useEffect(() => {
    if (!present) return
    return acquireBodyScrollLock()
  }, [present])

  // Skip exit animation when user prefers reduced motion.
  useEffect(() => {
    if (!closing) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!reduceMotion) return

    setPresent(false)
    setClosing(false)
  }, [closing])

  // Trap focus inside dialog and close on Escape after open animation.
  useEffect(() => {
    if (!present || closing) return

    const previouslyFocused = document.activeElement as HTMLElement | null
    closeButtonRef.current?.focus()

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        close()
        return
      }

      if (event.key !== 'Tab' || !dialogRef.current) return

      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      )
      if (focusable.length === 0) return

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      previouslyFocused?.focus?.()
    }
  }, [present, closing, close])

  // Remove from DOM once closing animation finishes.
  function finishClose() {
    setPresent(false)
    setClosing(false)
  }

  // Only finish when the dialog itself ends its close animation, not child animations.
  function handleDialogAnimationEnd(event: AnimationEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return
    if (!closing) return
    finishClose()
  }

  // Fully closed and unmounted after exit animation.
  if (!present) return null

  return (
    <div
      className={`auth-modal${closing ? ' auth-modal--closing' : ''}`}
      role="presentation"
    >
      {/* Click outside the dialog to close, ignored while closing animation runs. */}
      <button
        type="button"
        className="auth-modal__backdrop"
        aria-label="Close"
        onClick={closing ? undefined : close}
        tabIndex={closing ? -1 : undefined}
      />
      <div
        ref={dialogRef}
        className="auth-modal__dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onAnimationEnd={handleDialogAnimationEnd}
      >
        <button
          ref={closeButtonRef}
          type="button"
          className="auth-modal__close field-control"
          aria-label="Close"
          onClick={close}
          disabled={closing}
        >
          <span aria-hidden="true">×</span>
        </button>
        {/* key={mode} remounts the body so each form starts clean when switching. */}
        <div
          key={mode}
          className={`auth-modal__body${isModeSwitch ? ' auth-modal__body--switch' : ''}`}
        >
          {mode === 'sign-in' ? (
            <SignInForm
              embedded
              titleId={titleId}
              // SignInForm posts /api/auth/login then router.push. close() dismisses overlay first.
              onSuccess={close}
              onSwitchToSignUp={() => switchMode('sign-up')}
              onSwitchToForgotPassword={() => switchMode('forgot-password')}
              onSwitchToVerifyPending={(email) =>
                switchMode('verify-pending', { email })
              }
            />
          ) : mode === 'sign-up' ? (
            // Register then check-email UI. No JWT until /verify-email. Terms checkbox required.
            <SignUpForm
              embedded
              titleId={titleId}
              onSuccess={close}
              onSwitchToSignIn={() => switchMode('sign-in')}
            />
          ) : mode === 'forgot-password' ? (
            // Request reset link. Completion happens on /reset-password?token=.
            <ForgotPasswordForm
              embedded
              titleId={titleId}
              onSwitchToSignIn={() => switchMode('sign-in')}
            />
          ) : (
            // verify-pending. Email stored in AuthModalContext from failed sign-in.
            <VerifyPendingForm
              embedded
              titleId={titleId}
              email={pendingEmail ?? ''}
              onSwitchToSignIn={() => switchMode('sign-in')}
            />
          )}
        </div>
      </div>
    </div>
  )
}
