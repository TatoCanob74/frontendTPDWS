import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { expect, it, vi } from 'vitest'
import { AuthContext } from '../../context/authContextBase'
import { getMyReserves } from '../../api/reserves'
import { Reserve } from '../../models/reserve'
import Reservas from './Reservas'

vi.mock('../../api/reserves', () => ({
  syncPayments: async () => {},
  getMyReserves: vi.fn()
}))

function reservation(id, sport, complexId) {
  return new Reserve({
    idReserve: id,
    dateReserve: `2026-12-0${id}`,
    stateReserva: 'cancelada',
    totalAmount: 1000,
    court: {
      typeCourt: sport,
      idComplex: complexId,
      complex: { idComplex: complexId, nameComplex: complexId === 1 ? 'Norte' : 'Sur' }
    }
  })
}

async function openList(typeUser = 'CLIENTE') {
  getMyReserves.mockResolvedValueOnce([
    reservation(1, 'TENIS', 1),
    reservation(2, 'PADEL', 1),
    reservation(3, 'TENIS', 2),
    reservation(4, 'TENIS', 1)
  ])
  render(
    <MemoryRouter>
      <AuthContext.Provider value={{ user: { typeUser } }}>
        <Reservas />
      </AuthContext.Provider>
    </MemoryRouter>
  )
  await screen.findByText(/2026-12-01/)
}

function change(label, value) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } })
}

it('combina deporte, complejo y fecha, y permite limpiar una búsqueda sin resultados', async () => {
  await openList()
  expect(screen.getAllByRole('option', { name: 'Norte' })).toHaveLength(1)
  change('Deporte', 'TENIS')
  expect(screen.queryByText(/2026-12-02/)).not.toBeInTheDocument()
  change('Complejo', '1')
  expect(screen.queryByText(/2026-12-03/)).not.toBeInTheDocument()
  change('Fecha del turno', '2026-12-04')
  expect(screen.getAllByText(/2026-12-/)).toHaveLength(1)
  expect(screen.getByText(/2026-12-04/)).toBeInTheDocument()
  change('Complejo', '2')
  expect(screen.getByText(/No hay reservas que coincidan/)).toBeInTheDocument()
  fireEvent.click(screen.getByText('Limpiar filtros'))
  expect(screen.getAllByText(/2026-12-/)).toHaveLength(4)
})

it('incluye ambos extremos y avisa si las fechas están invertidas', async () => {
  await openList()
  change('Fecha del turno', '2026-12-02')
  change('Hasta (opcional)', '2026-12-04')
  expect(screen.getAllByText(/2026-12-/)).toHaveLength(3)
  expect(screen.queryByText(/2026-12-01/)).not.toBeInTheDocument()
  change('Hasta (opcional)', '2026-12-01')
  expect(screen.getByRole('alert')).toHaveTextContent(/fecha final/)
  expect(screen.queryByText(/No hay reservas/)).not.toBeInTheDocument()
})

it.each(['ADMIN', 'SUPERADMIN'])('no muestra los filtros del cliente a %s', async role => {
  await openList(role)
  expect(screen.queryByLabelText('Deporte')).not.toBeInTheDocument()
})
