import { Wallet } from 'lucide-react'
import { SectionHeader, EmptyState } from '../ui/SectionHeader'
import { safeNumber, formatCurrency } from '../../utils/format'

const MESES = [
  ['ene', '01'], ['feb', '02'], ['mar', '03'], ['abr', '04'], ['may', '05'], ['jun', '06'],
  ['jul', '07'], ['ago', '08'], ['sep', '09'], ['oct', '10'], ['nov', '11'], ['dic', '12'],
]

export function PresupuestoSection({ presupuesto, mesInicio, mesFin, loading, theme, nombreMarca }) {
  if (loading) return <div className="h-64 rounded-2xl skeleton" />

  const rows = (presupuesto || []).filter(r => r.categoria !== 'TOTAL')
  const totalRows = (presupuesto || []).filter(r => r.categoria === 'TOTAL')

  if (!rows.length) {
    return (
      <div className="space-y-6">
        <SectionHeader icon={Wallet} title="Distribución de Presupuesto" accentColor={theme.primary} />
        <EmptyState icon={Wallet} title="Aún sin datos" message="Todavía no hay información de distribución de presupuesto capturada." />
      </div>
    )
  }

  const year = rows[0]?.año || rows[0]?.['año'] || ''
  const isHighlighted = (monthNum) => {
    if (!mesInicio) return false
    const [, mi] = mesInicio.split('-')
    const [, mf] = (mesFin || mesInicio).split('-')
    return monthNum >= mi && monthNum <= mf
  }

  // agrupar filas por categoría para el rowSpan visual
  let lastCategoria = null

  return (
    <div className="space-y-6">
      <SectionHeader icon={Wallet} title="Distribución de Presupuesto" subtitle={[year && `Año ${year}`, nombreMarca].filter(Boolean).join(' · ')} accentColor={theme.primary} />

      <div className="rounded-2xl border border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[900px]">
            <thead>
              <tr style={{ background: theme.primary }}>
                <th className="px-3 py-2.5 text-left text-[10px] uppercase tracking-wider text-white font-bold sticky left-0" style={{ background: theme.primary }}>Campañas</th>
                <th className="px-3 py-2.5 text-left text-[10px] uppercase tracking-wider text-white font-bold">Medio</th>
                {MESES.map(([key, num]) => (
                  <th key={key} className="px-2 py-2.5 text-right text-[10px] uppercase tracking-wider text-white font-bold" style={isHighlighted(num) ? { background: theme.dark } : {}}>
                    {key.toUpperCase()}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => {
                const showCategoria = r.categoria !== lastCategoria
                lastCategoria = r.categoria
                return (
                  <tr key={i} className="border-b border-white/5">
                    <td className="px-3 py-2 text-white/70 text-xs sticky left-0" style={{ background: theme.bgBase }}>{showCategoria ? r.categoria : ''}</td>
                    <td className="px-3 py-2 text-white/85 font-medium text-xs">{r.medio}</td>
                    {MESES.map(([key, num]) => (
                      <td key={key} className="px-2 py-2 text-right text-white/70 text-xs" style={isHighlighted(num) ? { background: `${theme.primary}14` } : {}}>
                        {safeNumber(r[key]) > 0 ? formatCurrency(r[key]) : <span className="text-white/20">$0</span>}
                      </td>
                    ))}
                  </tr>
                )
              })}
            </tbody>
            {totalRows.length > 0 && (
              <tfoot>
                {totalRows.map((r, i) => {
                  const isPercentRow = String(r.medio || '').toLowerCase().includes('share')
                  return (
                    <tr key={i} className="border-t border-white/15 bg-white/[0.04]">
                      <td className="px-3 py-2 text-white font-bold text-xs sticky left-0" style={{ background: theme.bgBase }} colSpan={2}>{r.medio}</td>
                      {MESES.map(([key, num]) => {
                        const raw = r[key]
                        const hasVal = raw !== undefined && raw !== null && raw !== ''
                        return (
                          <td key={key} className="px-2 py-2 text-right text-white font-bold text-xs" style={isHighlighted(num) ? { background: `${theme.primary}22` } : {}}>
                            {hasVal ? (isPercentRow ? `${safeNumber(raw).toFixed(2)}%` : formatCurrency(raw)) : ''}
                          </td>
                        )
                      })}
                    </tr>
                  )
                })}
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  )
}
