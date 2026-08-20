import { Users2, Award } from 'lucide-react'
import { SectionHeader } from '../ui/SectionHeader'
import { KPICard, KPICardSkeleton } from '../ui/KPICard'
import { EditorialNotes, filterHallazgos } from '../ui/EditorialNotes'
import { safeNumber, formatNumberFull, formatPercentPlain } from '../../utils/format'

function StatChip({ label, value }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-3 text-center">
      <p className="text-lg font-black font-display text-white">{value}</p>
      <p className="text-[10px] uppercase tracking-wide text-white/45 mt-1">{label}</p>
    </div>
  )
}

function CreatorTable({ title, rows, valueKey, valueLabel, theme, isPercent = false }) {
  const sorted = [...rows]
    .filter(r => r[valueKey] !== undefined && r[valueKey] !== null && r[valueKey] !== '')
    .sort((a, b) => safeNumber(b[valueKey]) - safeNumber(a[valueKey]))
    .slice(0, 5)
  if (!sorted.length) return null
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] overflow-hidden">
      <div className="px-4 py-2.5 bg-white/5">
        <p className="text-xs font-bold uppercase tracking-wide text-white/80">{title}</p>
      </div>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-white/10">
            <th className="px-3 py-2 text-left text-[10px] uppercase tracking-wider text-white/40 font-bold">Creador</th>
            <th className="px-3 py-2 text-right text-[10px] uppercase tracking-wider text-white/40 font-bold">{valueLabel}</th>
            <th className="px-3 py-2 text-right text-[10px] uppercase tracking-wider text-white/40 font-bold">ER</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((r, i) => (
            <tr key={i} className="border-b border-white/5 last:border-0">
              <td className="px-3 py-2 text-white/85 font-medium">{r.creador}</td>
              <td className="px-3 py-2 text-right text-white">{isPercent ? formatPercentPlain(r[valueKey]) : formatNumberFull(r[valueKey])}</td>
              <td className="px-3 py-2 text-right text-white/60">{formatPercentPlain(r.er_pct)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function CampanaUGCSection({ campanas, creadores, hallazgos, loading, theme }) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <KPICardSkeleton key={i} />)}
      </div>
    )
  }

  const ola = campanas?.[0]
  const sectionHallazgos = filterHallazgos(hallazgos, 'Campaña UGC')
  const resultadosHallazgos = filterHallazgos(hallazgos, 'Campaña UGC', 'Resultados Generales')
  const creadoresHallazgos = filterHallazgos(hallazgos, 'Campaña UGC', 'Creadores')
  const mejorBalance = (creadores || []).find(c => String(c.mejor_balance || '').toLowerCase() === 'si' || String(c.mejor_balance || '').toLowerCase() === 'sí')

  if (!ola) {
    return (
      <div className="space-y-6">
        <SectionHeader icon={Users2} title="Campaña UGC" subtitle="Blind Creator · Resultados de campaña" accentColor={theme.primary} />
        <p className="text-sm text-white/45">No hay una ola de creadores registrada para este mes/periodo.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        icon={Users2}
        title="Campaña UGC"
        subtitle={`${ola.nombre_ola || ''} · Resultados de campaña · ${ola.fecha_inicio || ''} – ${ola.fecha_fin || ''}`}
        accentColor={theme.primary}
      />

      <div>
        <p className="text-xs uppercase tracking-wider text-white/45 font-bold mb-3">Resultados generales de la campaña</p>
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-4 items-start">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
            <StatChip label="Creadores / piezas" value={formatNumberFull(ola.creadores)} />
            <StatChip label="Vistas totales" value={formatNumberFull(ola.vistas_totales)} />
            <StatChip label="Interacciones" value={formatNumberFull(ola.interacciones)} />
            <StatChip label="Engagement agregado" value={formatPercentPlain(safeNumber(ola.engagement_agregado_pct) * 100)} />
            <StatChip label="Sentimiento positivo" value={formatPercentPlain(safeNumber(ola.sentimiento_positivo_pct) * 100)} />
          </div>
          <EditorialNotes items={resultadosHallazgos} theme={theme} label="Notas" maxHeight={220} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <p className="text-xs uppercase tracking-wider text-white/45 font-bold mb-3">Composición de las interacciones</p>
          <div className="space-y-2">
            {[['Likes', ola.likes], ['Comentarios', ola.comentarios], ['Shares', ola.shares]].map(([label, value]) => (
              <div key={label} className="flex items-center justify-between text-sm">
                <span className="text-white/60">{label}</span>
                <span className="text-white font-semibold">{formatNumberFull(value)}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <p className="text-xs uppercase tracking-wider text-white/45 font-bold mb-3">Desempeño de la ola UGC</p>
          <div className="grid grid-cols-2 gap-3">
            <StatChip label="Índice neto de sentimiento" value={`+${formatNumberFull(ola.indice_neto_sentimiento)}`} />
            <StatChip label="Comentarios positivos" value={formatPercentPlain(safeNumber(ola.sentimiento_positivo_pct) * 100)} />
          </div>
          {ola.hallazgo_clave && (
            <div className="mt-3 rounded-xl bg-white/[0.03] border border-white/10 p-3">
              <p className="text-[10px] uppercase tracking-wide font-bold mb-1" style={{ color: theme.accent }}>Hallazgo clave</p>
              <p className="text-xs text-white/70 leading-relaxed">{ola.hallazgo_clave}</p>
            </div>
          )}
        </div>
      </div>

      {creadores?.length > 0 && (
        <div>
          <p className="text-xs uppercase tracking-wider text-white/45 font-bold mb-3">Desempeño por creador</p>
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-4 items-start">
            <div className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <CreatorTable title="Top 5 por vistas" rows={creadores} valueKey="vistas" valueLabel="Vistas" theme={theme} />
                <CreatorTable title="Top 5 por engagement" rows={creadores} valueKey="interacciones" valueLabel="Interacciones" theme={theme} />
              </div>
              {mejorBalance && (
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 flex items-start gap-3">
                  <span className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: `${theme.primary}22` }}>
                    <Award className="w-4 h-4" style={{ color: theme.primary }} />
                  </span>
                  <div>
                    <p className="text-[10px] uppercase tracking-wide font-bold text-white/45">Mejor balance</p>
                    <p className="text-sm font-bold text-white">{mejorBalance.creador}</p>
                    <p className="text-xs text-white/55 mt-1 leading-relaxed">{mejorBalance.nota}</p>
                  </div>
                </div>
              )}
            </div>
            <EditorialNotes items={creadoresHallazgos} theme={theme} label="Notas de creadores" maxHeight={260} />
          </div>
        </div>
      )}

      {ola.fuente && <p className="text-[11px] text-white/30">Fuente: {ola.fuente}</p>}
    </div>
  )
}
