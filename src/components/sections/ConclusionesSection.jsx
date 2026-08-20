import { Sparkles } from 'lucide-react'
import { SectionHeader, EmptyState } from '../ui/SectionHeader'
import { HighlightsGrid } from '../ui/HighlightCard'

export function ConclusionesSection({ hallazgos, loading, theme }) {
  if (loading) return <div className="h-64 rounded-2xl skeleton" />

  const items = hallazgos || []
  if (!items.length) {
    return (
      <div className="space-y-6">
        <SectionHeader icon={Sparkles} title="Conclusiones" accentColor={theme.primary} />
        <EmptyState icon={Sparkles} title="Sin hallazgos capturados" message="Todavía no hay hallazgos ni aprendizajes registrados para este mes o periodo." />
      </div>
    )
  }

  const bySeccion = {}
  items.forEach(h => {
    const key = h.seccion || 'General'
    if (!bySeccion[key]) bySeccion[key] = []
    bySeccion[key].push(h)
  })

  const order = ['Resumen General', 'Facebook', 'Instagram', 'TikTok', 'Campaña UGC']
  const sections = Object.keys(bySeccion).sort((a, b) => {
    const ia = order.indexOf(a), ib = order.indexOf(b)
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib)
  })

  return (
    <div className="space-y-8">
      <SectionHeader icon={Sparkles} title="Conclusiones" subtitle="Hallazgos clave y aprendizajes del informe, por sección" accentColor={theme.primary} />
      {sections.map(sec => (
        <HighlightsGrid key={sec} items={bySeccion[sec]} theme={theme} title={sec} subtitle="" />
      ))}
    </div>
  )
}
