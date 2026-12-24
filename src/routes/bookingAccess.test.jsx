import { afterEach, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import App from '../App'
import { login } from '../api/auth'
import { setToken } from '../api/client'

vi.mock('../api/auth', () => ({ login: vi.fn() }))
vi.mock('../api/complexes', () => ({ getMyComplex: async () => null }))
vi.mock('../pages/admin/ComplexesTab', () => ({ default: () => null }))
vi.mock('../components/bookingForm/BookingForm', () => ({ default: () => null }))
vi.mock('../components/turnstile/Turnstile.jsx', () => ({
  default: ({ onVerify }) => <button type="button" onClick={() => onVerify('test')}>Verificar</button>
}))

function tokenFor(typeUser) {
  return `test.${btoa(JSON.stringify({ typeUser, idUser: 1 }))}.test`
}

afterEach(() => {
  setToken(null)
  window.history.replaceState(null, '', '/')
})

it.each([
  ['ADMIN', 'Panel de complejo'],
  ['SUPERADMIN', 'Panel de superadministrador'],
  ['CLIENTE', 'Consultá y reservá']
])('al iniciar sesión como %s abre la pantalla correspondiente', async (role, title) => {
  login.mockResolvedValueOnce({ token: tokenFor(role) })
  const from = role === 'ADMIN' ? { pathname: '/perfil' } : undefined
  window.history.replaceState({ usr: { from } }, '', '/login')
  render(<App />)
  fireEvent.click(screen.getByText('Verificar'))
  fireEvent.click(screen.getByText('Ingresar', { selector: 'button' }))
  expect(await screen.findByText(title)).toBeInTheDocument()
  expect(window.location.pathname).toBe(role === 'CLIENTE' ? '/canchas' : '/admin')
})

it.each(['ADMIN', 'SUPERADMIN'])('redirige a %s si abre directamente una URL de reserva', async role => {
  setToken(tokenFor(role))
  window.history.replaceState(null, '', '/canchas?deporte=tenis')
  render(<App />)
  expect(screen.queryByText('Consultá y reservá')).not.toBeInTheDocument()
  expect(await screen.findByText(role === 'ADMIN' ? 'Panel de complejo' : 'Panel de superadministrador')).toBeInTheDocument()
  expect(window.location.pathname).toBe('/admin')
})

it('permite consultar la disponibilidad sin iniciar sesión', () => {
  window.history.replaceState(null, '', '/canchas')
  render(<App />)
  expect(screen.getByText('Consultá y reservá')).toBeInTheDocument()
})
