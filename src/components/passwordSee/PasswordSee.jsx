import { useState } from 'react'

function EyeIcon({ visible }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      {visible ? (
        <path d="M12 4C7 4 2.7 7.2 1 12c1.7 4.8 6 8 11 8s9.3-3.2 11-8C21.3 7.2 17 4 12 4Zm0 13a5 5 0 1 1 0-10 5 5 0 0 1 0 10Zm0-2a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />
      ) : (
        <path d="M2.7 1.3 1.3 2.7l4 4A13 13 0 0 0 1 12c1.7 4.8 6 8 11 8 2 0 3.8-.5 5.4-1.2l3.9 3.9 1.4-1.4ZM7.9 9.3l6.8 6.8a5 5 0 0 1-6.8-6.8ZM12 4c-1.6 0-3 .3-4.4.8l2.6 2.6a5 5 0 0 1 6.4 6.4l3.5 3.5A13 13 0 0 0 23 12C21.3 7.2 17 4 12 4Zm0 5 3 3a3 3 0 0 0-3-3Z" />
      )}
    </svg>
  )
}

export default function PasswordSee({ className = 'input', disabled, ...inputProps }) {
  const [visible, setVisible] = useState(false)
  const label = visible ? 'Ocultar contraseña' : 'Mostrar contraseña'

  return (
    <div className="password-field">
      <input
        {...inputProps}
        className={className}
        disabled={disabled}
        type={visible ? 'text' : 'password'}
      />
      <button
        type="button"
        className="password-field__toggle"
        onClick={() => setVisible((current) => !current)}
        disabled={disabled}
        aria-label={label}
        title={label}
      >
        <EyeIcon visible={visible} />
      </button>
    </div>
  )
}
