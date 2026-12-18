import { useState, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import PasswordSee from '../../components/passwordSee/PasswordSee.jsx'
import Turnstile from '../../components/turnstile/Turnstile.jsx'
import {
  MIN_AGE,
  maxBirthDateIso,
  minBirthDateIso,
  toBackendDate,
  validateBirthDate
} from '../../utils/birthDate'

const initialForm = {
  nameUser: '',
  surnameUser: '',
  aliasUser: '',
  emailUser: '',
  dateUser: '',
  passwordUser: ''
}

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const [dateError, setDateError] = useState(null)
  const turnstileRef = useRef(null)
  const [turnstileToken, setTurnstileToken] = useState(null)

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
    if (e.target.name === 'dateUser') setDateError(null)
  }

  function handleDateBlur() {
    setDateError(form.dateUser ? validateBirthDate(form.dateUser) : null)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)

    const birthDateError = validateBirthDate(form.dateUser)
    if (birthDateError) {
      setDateError(birthDateError)
      return
    }

    if (!turnstileToken) return

    setLoading(true)
    setTurnstileToken(null)
    try {
      await register({ ...form, dateUser: toBackendDate(form.dateUser), typeUser: 'CLIENTE', turnstileToken })
      navigate('/verifyemail', { replace : true ,state: { emailUser: form.emailUser } })
    } catch (err) {
      setError(err.response?.data?.error || 'No pudimos crear tu cuenta. Intentá de nuevo.')
      // El token de Turnstile se puede usar una sola vez: para reintentar hace falta uno nuevo
      turnstileRef.current?.reset()
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="section shell">
      <div className="section-head">
        <span className="eyebrow">Sumate a CanchaYa</span>
        <h2>Creá tu cuenta</h2>
        <p>Registrate para reservar canchas en segundos.</p>
      </div>

      <form className="booking" onSubmit={handleSubmit} noValidate>
        <div className="field__row">
          <div className="field">
            <label className="field__label" htmlFor="nameUser">Nombre</label>
            <input className="input" id="nameUser" name="nameUser" required value={form.nameUser} onChange={handleChange} />
          </div>
          <div className="field">
            <label className="field__label" htmlFor="surnameUser">Apellido</label>
            <input className="input" id="surnameUser" name="surnameUser" required value={form.surnameUser} onChange={handleChange} />
          </div>
        </div>

        <div className="field__row">
          <div className="field">
            <label className="field__label" htmlFor="aliasUser">Alias</label>
            <input className="input" id="aliasUser" name="aliasUser" required value={form.aliasUser} onChange={handleChange} />
          </div>
          <div className="field">
            <label className="field__label" htmlFor="dateUser">Fecha de nacimiento</label>
            <input
              className="input"
              type="date"
              id="dateUser"
              name="dateUser"
              min={minBirthDateIso()}
              max={maxBirthDateIso()}
              required
              aria-invalid={Boolean(dateError)}
              aria-describedby="dateUser-hint"
              value={form.dateUser}
              onChange={handleChange}
              onBlur={handleDateBlur}
            />
            <p className={dateError ? 'hint hint--error' : 'hint'} id="dateUser-hint">
              {dateError ?? `Mínimo ${MIN_AGE} años.`}
            </p>
          </div>
        </div>

        <div className="field">
          <label className="field__label" htmlFor="emailUser">Email</label>
          <input className="input" type="email" id="emailUser" name="emailUser" autoComplete="email" required value={form.emailUser} onChange={handleChange} />
        </div>

        <div className="field">
          <label className="field__label" htmlFor="passwordUser">Contraseña</label>
          <PasswordSee
            className="input"
            id="passwordUser"
            name="passwordUser"
            autoComplete="new-password"
            minLength={8}
            required
            value={form.passwordUser}
            onChange={handleChange}
          />
          <p className="hint">Mínimo 8 caracteres.</p>
        </div>

        <Turnstile
          ref={turnstileRef}
          action="register"
          onVerify={setTurnstileToken}
          onExpire={() => setTurnstileToken(null)}
          onError={() => setTurnstileToken(null)}
        />

        {error && <div className="alert alert--error" role="alert">{error}</div>}

        <div className="booking__foot">
          <span className="summary__label">¿Ya tenés cuenta? <Link to="/login">Ingresá</Link></span>
          <button className="btn btn--primary" type="submit" disabled={loading || !turnstileToken}>
            {loading ? 'Creando cuenta…' : 'Crear cuenta'}
          </button>
        </div>
      </form>
    </section>
  )
}
