import { motion } from 'framer-motion'
import { safeNumber, formatCurrency, formatNumberFull, formatPercentPlain, formatPercent } from '../../utils/format'

function Row({ label, proyectado, real, variacion, isPercent = false, isCurrency = false }) {
  return (
    <tr className="border-b border-white/10 last:border-0">
      <td className="px-3 py-2.5 text-xs font-bold uppercase tracking-wide text-white/85">{label}</td>
      <td className="px-3 py-2.5 text-sm text-white/70 text-center">
        {isCurrency ? formatCurrency(proyectado) : isPercent ? formatPercentPlain(proyectado) : formatNumberFull(proyectado)}
      </td>
      <td className="px-3 py-2.5 text-sm text-white font-semibold text-center">
        {isCurrency ? formatCurrency(real) : isPercent ? formatPercentPlain(real) : formatNumberFull(real)}
      </td>
      <td className="px-3 py-2.5 text-sm text-center">
        {variacion !== null && variacion !== undefined && variacion !== '' ? (
          <span className={safeNumber(variacion) >= 0 ? 'text-emerald-400 font-semibold' : 'text-rose-400 font-semibold'}>
            {formatPercent(variacion, 0)}
          </span>
        ) : <span className="text-white/25">—</span>}
      </td>
    </tr>
  )
}

export function PaidMediaTable({ campana, theme }) {
  if (!campana) return null
  const hasEtr = campana.etr_proyectado !== undefined && campana.etr_proyectado !== '' && campana.etr_proyectado !== null

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl overflow-hidden border border-white/10 bg-white/[0.03]"
    >
      <div className="px-4 py-3" style={{ background: theme.primary }}>
        <p className="text-sm font-bold text-white">{campana.objetivo}</p>
        {(campana.fecha_inicio || campana.fecha_fin) && (
          <p className="text-[11px] text-white/80 mt-0.5">{campana.fecha_inicio} — {campana.fecha_fin}</p>
        )}
      </div>
      <table className="w-full">
        <thead>
          <tr className="border-b border-white/15 bg-white/5">
            <th className="px-3 py-2 text-left text-[10px] uppercase tracking-wider text-white/50 font-bold">Métrica</th>
            <th className="px-3 py-2 text-center text-[10px] uppercase tracking-wider text-white/50 font-bold">Proyectado</th>
            <th className="px-3 py-2 text-center text-[10px] uppercase tracking-wider text-white/50 font-bold">Real</th>
            <th className="px-3 py-2 text-center text-[10px] uppercase tracking-wider text-white/50 font-bold">Variación</th>
          </tr>
        </thead>
        <tbody>
          <Row label="Inversión" proyectado={campana.inversion_proyectada} real={campana.inversion_real} isCurrency />
          <Row label="Resultados" proyectado={campana.resultado_proyectado} real={campana.resultado_real} variacion={campana.variacion_pct} />
          <Row label="CPR" proyectado={campana.cpr_proyectado} real={campana.cpr_real} isCurrency />
          {hasEtr && <Row label="ETR" proyectado={campana.etr_proyectado} real={campana.etr_real} isPercent />}
        </tbody>
      </table>
      {campana.observacion && (
        <div className="px-4 py-3 border-t border-white/10 bg-white/[0.02]">
          <p className="text-xs text-white/55 leading-relaxed">{campana.observacion}</p>
        </div>
      )}
    </motion.div>
  )
}
