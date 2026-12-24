import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getMyReserves, cancelReserve, createPaymentPreference, syncPayments } from '../../api/reserves'
import ConfirmDialog from '../../components/confirmDialog/ConfirmDialog'
import ReserveDetailDialog from '../../components/reserveDetailDialog/ReserveDetailDialog'
import { useAuth } from '../../hooks/useAuth'
import { ROLES } from '../../utils/roles'
import ReserveFilters from './ReserveFilters'

const EMPTY_FILTERS = { sport: '', complexId: '', from: '', to: '' }

export default function Reservas() {
  const { user } = useAuth()
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [reserves, setReserves] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [notice, setNotice] = useState(null)
  const [cancellingId, setCancellingId] = useState(null)
  const [payingId, setPayingId] = useState(null)
  const [confirmingCancel, setConfirmingCancel] = useState(null)
  const [detailId, setDetailId] = useState(null)
  const closeDetail = useCallback(() => setDetailId(null), [])

  const load = useCallback(() => {
    return getMyReserves()
      .then((data) => {
        setReserves(data)
        setError(null)
      })
      .catch(() => setError('No pudimos cargar tus reservas. Probá de nuevo en un rato.'))
  }, [])

  useEffect(() => {
    // Puede haber pagos aprobados que el webhook todavía no registró
    syncPayments()
      .catch(() => null)
      .then(load)
      .finally(() => setLoading(false))
  }, [load])

  async function handleCancelConfirmed() {
    const reserve = confirmingCancel
    if (!reserve) return

    setCancellingId(reserve.idReserve)
    setConfirmingCancel(null)
    setNotice(null)
    setError(null)
    try {
      await cancelReserve(reserve.idReserve)
      setNotice('Reserva cancelada correctamente.')
      await load()
    } catch (err) {
      setError(err.response?.data?.error || 'No pudimos cancelar la reserva.')
    } finally {
      setCancellingId(null)
    }
  }

  async function handlePay(reserve) {
    setPayingId(reserve.idReserve)
    setNotice(null)
    setError(null)
    try {
      const { init_point } = await createPaymentPreference(reserve.idReserve, reserve.paymentMethod)
      window.location.assign(init_point)
    } catch (err) {
      setError(err.response?.data?.message || 'No pudimos generar el link de pago.')
      setPayingId(null)
    }
  }

  const showFilters = user?.typeUser === ROLES.CLIENTE && !loading && reserves.length > 0
  const { sport, complexId, from, to } = filters
  // Las fechas del turno y de los campos date usan el mismo formato YYYY-MM-DD.
  const start = from || to
  const end = to || from
  const invalidRange = showFilters && start > end
  const results = showFilters
    ? reserves.filter(({ court, dateReserve }) =>
        (!sport || court?.typeCourt === sport) &&
        (!complexId || String(court?.complex?.idComplex) === complexId) &&
        (!start || (dateReserve >= start && dateReserve <= end))
      )
    : reserves

  return (
    <section className="section shell">
      <div className="section-head">
        <span className="eyebrow">Tu cuenta</span>
        <h2>Mis reservas</h2>
        <p>Revisá el estado de tus reservas y sus pagos.</p>
      </div>

      {loading && <p className="hint">Cargando reservas…</p>}

      {notice && <div className="alert" role="status">{notice}</div>}
      {error && <div className="alert alert--error" role="alert">{error}</div>}

      {!loading && !error && reserves.length === 0 && (
        <div className="alert">
          Todavía no tenés reservas. <Link to="/canchas">Reservá tu primera cancha</Link>
        </div>
      )}

      {showFilters && (
        <ReserveFilters
          reserves={reserves}
          filters={filters}
          onChange={setFilters}
          onClear={() => setFilters(EMPTY_FILTERS)}
          invalidRange={invalidRange}
        />
      )}

      {showFilters && !invalidRange && results.length === 0 && (
        <p className="hint" role="status">No hay reservas que coincidan con los filtros.</p>
      )}

      {!loading && results.length > 0 && (
        <div className="reserve-list">
          {results.map((r) => (
            <div className="reserve-card" key={r.idReserve}>
              <div>
                <strong>{r.courtLabel ?? `Cancha #${r.idCourt}`}</strong> · {r.dateReserve}
                {r.scheduleLabel ? ` · ${r.scheduleLabel}` : ''}
                {r.complexName ? ` · ${r.complexName}`: ''}
                {r.paymentLabel && <div className="hint">{r.paymentLabel}</div>}
                {r.hasBalance && (
                  <div className="hint">{`Seña pagada · Resta ${r.formattedBalance} en efectivo en el complejo`}</div>
                )}
                {r.isCashPaid && <div className="hint">Saldo pagado en efectivo</div>}
                {r.canBePaid && r.paymentDeadlineLabel && (
                  <div className="hint">{`Pagá antes de las ${r.paymentDeadlineLabel} o el horario se libera`}</div>
                )}
                {r.isExpired && <div className="hint">Venció sin pagarse y el horario se liberó</div>}
              </div>
              <div>{r.formattedAmount}</div>
              <span className={`status-pill status-pill--${r.stateClass}`}>{r.stateLabel}</span>
              <div className="row-actions">
                <button className="btn btn--sm btn--outline" type="button" onClick={() => setDetailId(r.idReserve)}>
                  Ver detalle
                </button>
                {r.canBePaid && (
                  <button
                    className="btn btn--sm btn--primary"
                    type="button"
                    disabled={payingId === r.idReserve}
                    onClick={() => handlePay(r)}
                  >
                    {payingId === r.idReserve ? 'Abriendo pago…' : r.isCash ? 'Pagar seña' : 'Pagar'}
                  </button>
                )}
                {r.canBeCancelled && (
                  <button
                    className="btn btn--sm btn--danger"
                    type="button"
                    disabled={cancellingId === r.idReserve}
                    onClick={() => setConfirmingCancel(r)}
                  >
                    {cancellingId === r.idReserve ? 'Cancelando…' : 'Cancelar'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <ReserveDetailDialog idReserve={detailId} onClose={closeDetail} />

      <ConfirmDialog
        open={Boolean(confirmingCancel)}
        tone="danger"
        title="Cancelar reserva"
        message={
          confirmingCancel
            ? `Vas a cancelar tu reserva del ${confirmingCancel.dateReserve}. Esta acción no se puede deshacer.`
            : ''
        }
        confirmLabel="Sí, cancelar"
        cancelLabel="Volver"
        onConfirm={handleCancelConfirmed}
        onCancel={() => setConfirmingCancel(null)}
      />
    </section>
  )
}
