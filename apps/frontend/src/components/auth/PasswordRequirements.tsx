import { passwordRequirements } from '@/lib/validation/password'

function RequirementIcon({ met, showFailure }: { met: boolean; showFailure: boolean }) {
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

  if (showFailure) {
    return (
      <span className="password-requirements__icon is-failed" aria-hidden="true">
        <span className="form-field-error__icon">!</span>
      </span>
    )
  }

  return (
    <span className="password-requirements__icon" aria-hidden="true">
      <svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="8" cy="8" r="7.25" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    </span>
  )
}

export default function PasswordRequirements({
  password,
  showFailures = false,
}: {
  password: string
  showFailures?: boolean
}) {
  // Live password string drives which checklist icons show as met or failed.
  return (
    <ul className="password-requirements" aria-label="Password requirements">
      {passwordRequirements.map((requirement) => {
        const met = requirement.test(password)
        const failed = showFailures && !met
        return (
          <li
            key={requirement.id}
            className={`password-requirements__item${met ? ' is-met' : ''}${
              failed ? ' is-failed' : ''
            }`}
          >
            <RequirementIcon met={met} showFailure={failed} />
            <span>{requirement.label}</span>
          </li>
        )
      })}
    </ul>
  )
}
