import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Facebook, Instagram, Loader2, Music2 } from 'lucide-react'
import { useSheetData } from '../hooks/useSheetData'
import { formatMonthLong } from '../utils/format'

const DEFAULT_PRIMARY = '#C41230'
const DEFAULT_DARK = '#8A0C1E'

export function ReportSelector() {
  const navigate = useNavigate()
  const { data, availableMonths, loading, error } = useSheetData('hillshire')
  const [selectedPeriodo, setSelectedPeriodo] = useState('')

  const periodos = data.periodos || []
  const logo = data.config?.logo_url
  const nombreMarca = data.config?.nombre_marca || 'Hillshire Farm'
  const slogan = data.config?.slogan
  const primary = data.config?.color_primario || DEFAULT_PRIMARY
  const dark = data.config?.color_oscuro || DEFAULT_DARK

  const latestMonth = availableMonths?.[0]

  const goMensual = () => {
    if (latestMonth) navigate(`/reporte/mensual/${latestMonth}/overview`)
  }
  const goPeriodo = (periodoId) => {
    if (periodoId) navigate(`/reporte/periodo/${periodoId}/overview`)
  }

  return (
    <div className="min-h-screen flex flex-col text-white" style={{ background: primary }}>
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-16 text-center">
        <motion.div
          initial={{ opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          {logo ? (
            <img src={logo} alt={nombreMarca} className="h-28 md:h-36 object-contain drop-shadow-xl" />
          ) : (
            <div className="h-28 md:h-36 px-10 flex items-center justify-center rounded-2xl bg-white font-black text-3xl tracking-tight" style={{ color: primary }}>
              {nombreMarca}
            </div>
          )}
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-3xl md:text-5xl font-black uppercase tracking-tight font-display"
        >
          Resultados de Campaña
        </motion.h1>
        <p className="mt-2 text-white/80 uppercase tracking-[0.3em] text-xs md:text-sm font-semibold">
          {slogan ? `${nombreMarca} · ${slogan}` : nombreMarca}
        </p>

        <div className="flex items-center gap-4 mt-4 text-white/70">
          <Facebook className="w-4 h-4" /> <Instagram className="w-4 h-4" /> <Music2 className="w-4 h-4" />
        </div>

        {loading && (
          <div className="mt-14 flex items-center gap-2 text-white/80 text-sm">
            <Loader2 className="w-4 h-4 animate-spin" /> Cargando informes…
          </div>
        )}

        {error && (
          <div className="mt-14 max-w-md rounded-xl bg-black/20 border border-white/20 p-4 text-sm text-white/85">
            {error}
          </div>
        )}

        {!loading && !error && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-14 w-full max-w-sm space-y-4"
          >
            <button
              onClick={goMensual}
              disabled={!latestMonth}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-white font-bold py-4 px-6 text-sm uppercase tracking-wide shadow-lg hover:scale-[1.02] active:scale-[0.99] transition-transform disabled:opacity-50"
              style={{ color: primary }}
            >
              Informe mensual
              {latestMonth && <span className="font-normal normal-case opacity-70">· {formatMonthLong(latestMonth)}</span>}
              <ArrowRight className="w-4 h-4" />
            </button>

            {periodos.length === 1 && (
              <button
                onClick={() => goPeriodo(periodos[0].periodo_id)}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-transparent border-2 border-white/70 text-white font-bold py-4 px-6 text-sm uppercase tracking-wide hover:bg-white/10 transition-colors"
              >
                {periodos[0].nombre_desplegable}
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            {periodos.length > 1 && (
              <div className="rounded-xl border-2 border-white/70 overflow-hidden text-left">
                <select
                  value={selectedPeriodo}
                  onChange={(e) => setSelectedPeriodo(e.target.value)}
                  className="w-full bg-transparent text-white px-4 py-3 text-sm font-semibold outline-none [&>option]:text-black"
                >
                  <option value="" className="text-black">Elige un informe por periodo…</option>
                  {periodos.map(p => (
                    <option key={p.periodo_id} value={p.periodo_id} className="text-black">{p.nombre_desplegable}</option>
                  ))}
                </select>
                <button
                  onClick={() => goPeriodo(selectedPeriodo)}
                  disabled={!selectedPeriodo}
                  className="w-full flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 transition-colors py-3 text-sm font-bold uppercase tracking-wide disabled:opacity-40"
                >
                  Ver informe de periodo <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </motion.div>
        )}
      </div>

      <div className="py-3 text-center text-xs text-white/70" style={{ background: dark }}>
        Informe Mensual — {nombreMarca}
      </div>
    </div>
  )
}
