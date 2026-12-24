import { COURT_TYPES } from '../../models/court'

export default function ReserveFilters({ reserves, filters, onChange, onClear, invalidRange }) {
  const complexes = new Map()
  for (const { court } of reserves) {
    const complex = court?.complex
    if (complex) complexes.set(complex.idComplex, complex.label)
  }

  function handleChange({ target }) {
    onChange({ ...filters, [target.name]: target.value })
  }

  return (
    <div className="filters" role="group" aria-label="Filtrar mis reservas">
      <div className="field">
        <label className="field__label" htmlFor="reserve-sport">Deporte</label>
        <select className="input" id="reserve-sport" name="sport" value={filters.sport} onChange={handleChange}>
          <option value="">Todos</option>
          {COURT_TYPES.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
        </select>
      </div>
      <div className="field">
        <label className="field__label" htmlFor="reserve-complex">Complejo</label>
        <select className="input" id="reserve-complex" name="complexId" value={filters.complexId} onChange={handleChange}>
          <option value="">Todos</option>
          {[...complexes].map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
      </div>
      <div className="field">
        <label className="field__label" htmlFor="reserve-from">Fecha del turno</label>
        <input className="input" type="date" id="reserve-from" name="from" value={filters.from} onChange={handleChange} />
      </div>
      <div className="field">
        <label className="field__label" htmlFor="reserve-to">Hasta (opcional)</label>
        <input className="input" type="date" id="reserve-to" name="to" value={filters.to}
          onChange={handleChange} min={filters.from} aria-invalid={invalidRange} />
      </div>
      <div className="field" style={{ gridColumn: '1 / -1' }}>
        {invalidRange ? (
          <p className="alert alert--error" role="alert">La fecha final no puede ser anterior a la inicial.</p>
        ) : (
          <p className="hint">Elegí una fecha para ver un día o dos para buscar entre ambas, inclusive.</p>
        )}
        <button type="button" className="btn btn--outline" style={{ alignSelf: 'start' }} onClick={onClear}>
          Limpiar filtros
        </button>
      </div>
    </div>
  )
}
