import { passwordRequirements } from '@/lib/validation/password'

// Icon for one password rule row (met, failed, or neutral).
// Visual only. The parent form still runs passwordMeetsRequirements before api.ts.
function RequirementIcon({ met, showFailure }: { met: boolean; showFailure: boolean }) {
  // Rule passed. Show checkmark circle.
  if (met) {
    return (
      <span className="password-requirements__icon is-met" aria-hidden="true">
        <svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="8" cy="8" r="7.25" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="M4.75 8.1 6.9 10.2 11.25 5.7"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    )
  }

  // Parent asked to highlight failures after submit. Show the alert mark.
  if (showFailure) {
    return (
      <span className="password-requirements__icon is-failed" aria-hidden="true">
        <span className="form-field-error__icon">!</span>
      </span>
    )
  }

  // Neutral empty circle before the user submits or while still typing.
  return (
    <span className="password-requirements__icon" aria-hidden="true">
      <svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="8" cy="8" r="7.25" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    </span>
  )
}

// Live checklist under sign-up and reset-password fields before api.ts is called.
// Form password state goes to each requirement.test, then icons update. No auth-service hop here.
export default function PasswordRequirements({
  password,
  showFailures = false,
}: {
  // Live password string from the parent form field.
  password: string
  // After a failed submit, paint unmet rules red so the user sees what is left.
  showFailures?: boolean
}) {
  return (
    <ul className="password-requirements" aria-label="Password requirements">
      {passwordRequirements.map((requirement) => {
        // Each rule runs against form password state, not the server.
        const met = requirement.test(password)
        // Failures only paint red when the parent sets showFailures after a submit attempt.
        const failed = showFailures && !met
        return (
          <li
            key={requirement.id}
            className={`password-requirements__item${met ? ' is-met' : ''}${
              failed ? ' is-failed' : ''
            }`}
          >
            <RequirementIcon met={met} showFailure={failed} />
            {/* Label text comes from shared passwordRequirements in validation. */}
            <span>{requirement.label}</span>
          </li>
        )
      })}
    </ul>
  )
}
