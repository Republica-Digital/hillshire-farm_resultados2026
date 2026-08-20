import { useState } from 'react'
import { Facebook, Instagram, Music2, Eye, Heart, MousePointerClick, UserPlus, Users, Percent, Wallet, Trophy, LayoutGrid } from 'lucide-react'
import { KPICard, KPICardSkeleton, ComparisonLegend } from '../ui/KPICard'
import { SectionHeader, EmptyState } from '../ui/SectionHeader'
import { PaidMediaTable } from '../ui/PaidMediaTable'
import { TopPostCard, TopPostsEmpty } from '../ui/TopPostCard'
import { EditorialNotes, filterHallazgos } from '../ui/EditorialNotes'
import { sumFields } from '../../utils/periods'
import { pctChange, formatCurrency, formatPercentPlain } from '../../utils/format'

const META = {
  facebook: { label: 'Facebook', icon: Facebook, metricKey: 'alcance', metricLabel: 'Alcance' },
  instagram: { label: 'Instagram', icon: Instagram, metricKey: 'alcance', metricLabel: 'Alcance' },
  tiktok: { label: 'TikTok', icon: Music2, metricKey: 'views', metricLabel: 'Visualizaciones' },
}

const TABS = [
  { id: 'fanpage', label: 'Rendimiento de fanpage', icon: LayoutGrid },
  { id: 'paid', label: 'Paid Media', icon: Wallet },
  { id: 'top', label: 'Top de contenido', icon: Trophy },
]

function TabBar({ tabs, active, onChange, theme }) {
  return (
    <div className="flex items-center gap-1 p-1 rounded-2xl border border-white/10 bg-white/[0.03] w-fit max-w-full overflow-x-auto">
      {tabs.map(t => {
        const Icon = t.icon
        const isActive = active === t.id
        return (
          <button
            key={t.id}
            onClick={() => onChange(t.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors flex-shrink-0 ${
              isActive ? 'text-white' : 'text-white/50 hover:text-white'
            }`}
            style={isActive ? { background: theme.primary } : {}}
          >
            <Icon className="w-3.5 h-3.5" />
            {t.label}
            {t.count !== undefined && (
              <span
                className={`text-[10px] font-bold rounded-full px-1.5 ${isActive ? 'bg-white/25' : 'bg-white/10'}`}
              >
                {t.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

export function PlatformSection({ platform, mode, data, campanas, topPosts, hallazgos, loading, theme }) {
  const meta = META[platform]
  const [tab, setTab] = useState('fanpage')

  if (loading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <KPICardSkeleton key={i} />)}
      </div>
    )
  }

  const proyMetricKey = `${meta.metricKey}_proyectado`
  const totals = sumFields(data, [meta.metricKey, 'interacciones', 'visitas_perfil', 'nuevos_seguidores', 'inversion', proyMetricKey, 'interacciones_proyectado', 'inversion_proyectada'])
  const seguidoresTotales = data?.[data.length - 1]?.seguidores_totales

  const variacionMetric = totals[proyMetricKey] > 0 ? pctChange(totals[meta.metricKey], totals[proyMetricKey]) : null
  const variacionInteraccion = totals.interacciones_proyectado > 0 ? pctChange(totals.interacciones, totals.interacciones_proyectado) : null
  const variacionInversion = totals.inversion_proyectada > 0 ? pctChange(totals.inversion, totals.inversion_proyectada) : null

  // Tasa de interacción: interacciones sobre el alcance/views total del periodo — lectura clave para un analista de medios.
  const engagementRate = totals[meta.metricKey] > 0 ? (totals.interacciones / totals[meta.metricKey]) * 100 : null

  const platCampanas = (campanas || []).filter(c => String(c.plataforma || '').toLowerCase() === platform)
  const platPosts = (topPosts || []).filter(p => String(p.plataforma || '').toLowerCase() === platform)

  const sectionHallazgos = filterHallazgos(hallazgos, platform)
  const campanasHallazgos = filterHallazgos(hallazgos, platform, 'Campañas')
  const postsHallazgos = filterHallazgos(hallazgos, platform, 'Mejores Posts')

  const tabsWithCount = TABS.map(t => ({
    ...t,
    count: t.id === 'paid' ? platCampanas.length : t.id === 'top' ? platPosts.length : undefined,
  }))

  // Resumen de inversión en Paid Media — útil para presentar de un vistazo el cumplimiento del mes/periodo
  const paidTotals = platCampanas.reduce((acc, c) => {
    acc.real += Number(c.inversion_real) || 0
    acc.proyectada += Number(c.inversion_proyectada) || 0
    return acc
  }, { real: 0, proyectada: 0 })
  const paidCumplimiento = paidTotals.proyectada > 0 ? (paidTotals.real / paidTotals.proyectada) * 100 : null

  return (
    <div className="space-y-6">
      <SectionHeader
        icon={meta.icon}
        title={meta.label}
        subtitle={mode === 'mensual' ? 'Resultados del mes' : 'Resultados del periodo'}
        accentColor={theme.primary}
      />

      <TabBar tabs={tabsWithCount} active={tab} onChange={setTab} theme={theme} />

      {tab === 'fanpage' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-4 items-start">
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
              {seguidoresTotales !== undefined && seguidoresTotales !== '' && (
                <KPICard title="Seguidores totales" value={seguidoresTotales} icon={Users} accentColor={theme.primary} delay={0} />
              )}
              <KPICard title={meta.metricLabel} value={totals[meta.metricKey]} icon={Eye} accentColor={theme.primary} variationProj={variacionMetric} delay={1} />
              <KPICard title="Interacción" value={totals.interacciones} icon={Heart} accentColor={theme.primary} variationProj={variacionInteraccion} delay={2} />
              {engagementRate !== null && (
                <KPICard
                  title="Tasa de interacción"
                  value={engagementRate}
                  formatter={(v) => formatPercentPlain(v)}
                  icon={Percent}
                  accentColor={theme.primary}
                  subtitle={`interacciones / ${meta.metricLabel.toLowerCase()}`}
                  delay={3}
                />
              )}
              <KPICard title="Visitas perfil" value={totals.visitas_perfil} icon={MousePointerClick} accentColor={theme.primary} delay={4} />
              <KPICard title="Nuevos seg." value={totals.nuevos_seguidores} icon={UserPlus} accentColor={theme.primary} delay={5} />
              <KPICard title="Inversión" value={totals.inversion} formatter={(v) => `$${v.toLocaleString('es-MX', { maximumFractionDigits: 0 })}`} accentColor={theme.primary} variationProj={variacionInversion} lowerIsBetter delay={6} />
            </div>
            <EditorialNotes items={sectionHallazgos} theme={theme} label="Hallazgos" maxHeight={340} />
          </div>
          {(variacionMetric !== null || variacionInteraccion !== null || variacionInversion !== null) && (
            <ComparisonLegend />
          )}
        </div>
      )}

      {tab === 'paid' && (
        platCampanas.length > 0 ? (
          <div className="space-y-4">
            {paidTotals.proyectada > 0 && (
              <div className="rounded-2xl overflow-hidden border border-white/10 flex flex-wrap items-center gap-x-8 gap-y-2 px-5 py-3" style={{ background: `${theme.primary}18` }}>
                <p className="text-xs font-bold uppercase tracking-wide text-white/70">
                  {platCampanas.length} {platCampanas.length === 1 ? 'campaña activa' : 'campañas activas'}
                </p>
                <p className="text-sm text-white/80">
                  Inversión real <span className="font-bold text-white">{formatCurrency(paidTotals.real)}</span>
                  <span className="text-white/40"> vs. proyectada </span>
                  <span className="font-bold text-white">{formatCurrency(paidTotals.proyectada)}</span>
                </p>
                {paidCumplimiento !== null && (
                  <p className="text-sm font-bold" style={{ color: paidCumplimiento <= 105 ? '#4ade80' : '#facc15' }}>
                    {formatPercentPlain(paidCumplimiento)} del presupuesto ejercido
                  </p>
                )}
              </div>
            )}
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-4 items-start">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {platCampanas.map((c, i) => <PaidMediaTable key={i} campana={c} theme={theme} />)}
              </div>
              <EditorialNotes items={campanasHallazgos} theme={theme} label="Notas de campañas" maxHeight={340} />
            </div>
            <ComparisonLegend />
          </div>
        ) : (
          <EmptyState icon={Wallet} title="Sin paid media este periodo" message="No hay campañas pagadas registradas para esta plataforma en el mes o periodo seleccionado." />
        )
      )}

      {tab === 'top' && (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-4 items-start">
          {platPosts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {platPosts.map((p, i) => <TopPostCard key={i} post={p} theme={theme} />)}
            </div>
          ) : <TopPostsEmpty />}
          <EditorialNotes items={postsHallazgos} theme={theme} label="Notas de contenido" maxHeight={340} />
        </div>
      )}
    </div>
  )
}
