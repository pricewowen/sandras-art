'use client'

// In-app auth overlay: same forms as standalone pages, closes modal after JWT is set.
import { useEffect, useId, useRef, useState, type AnimationEvent } from 'react'
import SignInForm from '@/components/auth/SignInForm'
import SignUpForm from '@/components/auth/SignUpForm'
import ForgotPasswordForm from '@/components/auth/ForgotPasswordForm'
import VerifyPendingForm from '@/components/auth/VerifyPendingForm'
import { useAuthModal } from '@/components/auth/AuthModalContext'
import { acquireBodyScrollLock } from '@/lib/bodyScrollLock'

// Renders sign-in / sign-up / forgot / verify-pending without leaving the current page.
export default function AuthModal() {
  const { isOpen, mode, pendingEmail, close, switchMode } = useAuthModal()
  const titleId = useId()
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const previousModeRef = useRef(mode)
  const [isModeSwitch, setIsModeSwitch] = useState(false)
  // Keep modal mounted while exit animation plays.
  const [present, setPresent] = useState(false)
  const [closing, setClosing] = useState(false)

  // Open: show immediately. Close: start closing animation first.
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

  function handleDialogAnimationEnd(event: AnimationEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return
    if (!closing) return
    finishClose()
  }

  if (!present) return null

  return (
    <div
      className={`auth-modal${closing ? ' auth-modal--closing' : ''}`}
      role="presentation"
    >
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
        <div
          key={mode}
          className={`auth-modal__body${isModeSwitch ? ' auth-modal__body--switch' : ''}`}
        >
          {mode === 'sign-in' ? (
            <SignInForm
              embedded
              titleId={titleId}
              // SignInForm sets JWT then router.push, close() dismisses overlay first.
              onSuccess={close}
              onSwitchToSignUp={() => switchMode('sign-up')}
              onSwitchToForgotPassword={() => switchMode('forgot-password')}
              onSwitchToVerifyPending={(email) =>
                switchMode('verify-pending', { email })
              }
            />
          ) : mode === 'sign-up' ? (
            <SignUpForm
              embedded
              titleId={titleId}
              onSuccess={close}
              onSwitchToSignIn={() => switchMode('sign-in')}
            />
          ) : mode === 'forgot-password' ? (
            <ForgotPasswordForm
              embedded
              titleId={titleId}
              onSwitchToSignIn={() => switchMode('sign-in')}
            />
          ) : (
            // verify-pending: email stored in AuthModalContext from failed sign-in.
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
