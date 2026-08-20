import { useNavigate, useLocation } from 'react-router-dom'
import { RefreshCw, Menu } from 'lucide-react'
import { formatMonthLong } from '../../utils/format'

export function Header({ theme, brandConfig, mode, reportLabel, availableMonths = [], currentMonth, periodos = [], currentPeriodoId, onRefresh, isRefreshing, onMenuClick }) {
  const navigate = useNavigate()
  const location = useLocation()

  // sección actual (overview, facebook, etc.) para conservarla al cambiar de mes/periodo
  const currentSection = location.pathname.split('/').pop()

  const handleMonthChange = (e) => {
    navigate(`/reporte/mensual/${e.target.value}/${currentSection}`)
  }
  const handlePeriodoChange = (e) => {
    navigate(`/reporte/periodo/${e.target.value}/${currentSection}`)
  }
  const switchToMensual = () => {
    const m = currentMonth || availableMonths[0]
    if (m) navigate(`/reporte/mensual/${m}/${currentSection}`)
  }

  return (
    <header
      className="sticky top-0 z-20 px-4 md:px-6 py-4"
      style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 100%)', backdropFilter: 'blur(16px)' }}
    >
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="min-w-0 flex-1 flex items-center gap-3">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 -ml-1 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 transition-colors text-white/80 hover:text-white flex-shrink-0"
            aria-label="Abrir menú"
          >
            <Menu className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <h2 className="text-xs uppercase tracking-widest text-white/45 font-semibold">
              {mode === 'mensual' ? 'Informe mensual' : 'Informe por periodo'}
            </h2>
            <p className="text-lg md:text-xl font-bold font-display text-white truncate tracking-tight">
              {brandConfig?.nombre_marca}
              <span className="text-white/40 font-normal">
                {' · '}
                {mode === 'mensual' ? formatMonthLong(currentMonth) : reportLabel}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center rounded-xl overflow-hidden border border-white/15 text-xs font-semibold">
            <button
              onClick={switchToMensual}
              className="px-3 py-2 transition-colors"
              style={mode === 'mensual' ? { background: theme.primary, color: '#fff' } : { color: 'rgba(255,255,255,0.6)' }}
            >
              Mensual
            </button>
            {periodos.length > 0 && (
              <div className="px-1" style={mode === 'periodo' ? { background: theme.primary } : {}}>
                <select
                  value={mode === 'periodo' ? currentPeriodoId || '' : ''}
                  onChange={handlePeriodoChange}
                  className="bg-transparent px-2 py-2 outline-none text-white [&>option]:text-black"
                >
                  <option value="" disabled className="text-black">Por periodo…</option>
                  {periodos.map(p => (
                    <option key={p.periodo_id} value={p.periodo_id} className="text-black">{p.nombre_desplegable}</option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {mode === 'mensual' && (
            <select
              value={currentMonth || ''}
              onChange={handleMonthChange}
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-white outline-none [&>option]:text-black"
            >
              {availableMonths.map(m => (
                <option key={m} value={m} className="text-black">{formatMonthLong(m)}</option>
              ))}
            </select>
          )}

          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            className="p-2 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 transition-colors text-white/70 hover:text-white"
            title="Actualizar datos"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>
    </header>
  )
}
