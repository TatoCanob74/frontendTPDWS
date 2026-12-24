import { Navigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { isAdminRole } from '../../utils/roles'
import BookingForm from '../../components/bookingForm/BookingForm'

export default function Canchas() {
  const { user } = useAuth()
  if (isAdminRole(user?.typeUser)) return <Navigate to="/admin" replace />

  return (
    <section className="section shell">
      <div className="section-head">
        <span className="eyebrow">Disponibilidad</span>
        <h2>Consultá y reservá</h2>
        <p>Elegí deporte, sede, complejo, fecha y horario. Te confirmamos al instante.</p>
      </div>
      <BookingForm />
    </section>
  )
}
