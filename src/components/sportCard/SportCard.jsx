import { Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { isAdminRole } from '../../utils/roles'

export default function SportCard({ sport, icon, name, desc, feats, className = '' }) {
  const { user } = useAuth()

  return (
    <article className={`card card--${sport} ${className}`} data-reveal>
      <div className="card__icon" aria-hidden="true">{icon}</div>
      <h3>{name}</h3>
      <p className="card__desc">{desc}</p>
      <ul className="card__feats">
        {feats.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>
      {!isAdminRole(user?.typeUser) && (
        <div className="card__foot">
          <Link className="btn btn--sm card__cta" to={`/canchas?deporte=${sport}`}>Reservar</Link>
        </div>
      )}
    </article>
  )
}
