import { Eye, Heart, MousePointerClick, UserPlus, Percent, Facebook, Instagram, Music2 } from 'lucide-react'
import { KPICard, KPICardSkeleton } from '../ui/KPICard'
import { SectionHeader } from '../ui/SectionHeader'
import { ChartCard, TrendAreaChart, DistributionDonut } from '../ui/Charts'
import { EditorialNotes, filterHallazgos } from '../ui/EditorialNotes'
import { TopPostCard } from '../ui/TopPostCard'
import { formatCurrency, formatNumberFull, formatMonthLong, formatMonthShort, formatPercentPlain } from '../../utils/format'
import { sumFields, bestMonthBy, filterByRange } from '../../utils/periods'

const PLATFORM_META = {
  facebook: { label: 'Facebook', icon: Facebook, color: '#3b82f6' },
  instagram: { label: 'Instagram', icon: Instagram, color: '#ec4899' },
  tiktok: { label: 'TikTok', icon: Music2, color: '#22d3ee' },
}

function PlatformCard({ platform, rows }) {
  const meta = PLATFORM_META[platform]
  const totals = sumFields(rows, ['alcance', 'views', 'interacciones', 'visitas_perfil', 'nuevos_seguidores', 'inversion'])
  const alcance = platform === 'tiktok' ? totals.views : totals.alcance
  const seguidoresTotales = rows?.[rows.length - 1]?.seguidores_totales // último mes del rango
  const Icon = meta.icon
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-4">
      <div className="flex items-center gap-2 mb-3">
        <span className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: `${meta.color}22` }}>
          <Icon className="w-3.5 h-3.5" style={{ color: meta.color }} />
        </span>
        <p className="text-sm font-bold text-white">{meta.label}</p>
      </div>
      <dl className="space-y-1.5 text-sm">
        {seguidoresTotales !== undefined && seguidoresTotales !== '' && (
          <Row label="Seguidores totales" value={formatNumberFull(seguidoresTotales)} bold />
        )}
        <Row label={platform === 'tiktok' ? 'Visualizaciones' : 'Alcance'} value={formatNumberFull(alcance)} />
        <Row label="Interacción" value={formatNumberFull(totals.interacciones)} />
        <Row label="Visitas perfil" value={formatNumberFull(totals.visitas_perfil)} />
        <Row label="Nuevos seg." value={formatNumberFull(totals.nuevos_seguidores)} />
        <Row label="Inversión" value={formatCurrency(totals.inversion)} bold />
      </dl>
    </div>
  )
}

function Row({ label, value, bold }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-white/50">{label}</dt>
      <dd className={`text-white ${bold ? 'font-bold' : 'font-medium'}`}>{value}</dd>
    </div>
  )
}

export function Overview({ mode, data, fullHistorical, mesInicio, mesFin, loading, theme, periodoActivo }) {
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <KPICardSkeleton key={i} />)}
        </div>
      </div>
    )
  }

  const { facebook, instagram, tiktok, hallazgos } = data
  const fb = sumFields(facebook, ['alcance', 'interacciones', 'visitas_perfil', 'nuevos_seguidores', 'inversion'])
  const ig = sumFields(instagram, ['alcance', 'interacciones', 'visitas_perfil', 'nuevos_seguidores', 'inversion'])
  const tt = sumFields(tiktok, ['views', 'interacciones', 'visitas_perfil', 'nuevos_seguidores', 'inversion'])

  const totalAlcance = fb.alcance + ig.alcance + tt.views
  const totalInteraccion = fb.interacciones + ig.interacciones + tt.interacciones
  const totalVisitas = fb.visitas_perfil + ig.visitas_perfil + tt.visitas_perfil
  const totalNuevosSeg = fb.nuevos_seguidores + ig.nuevos_seguidores + tt.nuevos_seguidores
  const totalInversion = fb.inversion + ig.inversion + tt.inversion
  const engagementRateGlobal = totalAlcance > 0 ? (totalInteraccion / totalAlcance) * 100 : null

  // Mezcla de plataformas — lectura rápida de dónde se concentra el alcance y la inversión
  const alcanceMix = [
    { name: 'Facebook', value: fb.alcance, color: PLATFORM_META.facebook.color },
    { name: 'Instagram', value: ig.alcance, color: PLATFORM_META.instagram.color },
    { name: 'TikTok', value: tt.views, color: PLATFORM_META.tiktok.color },
  ].filter(d => d.value > 0)
  const inversionMix = [
    { name: 'Facebook', value: fb.inversion, color: PLATFORM_META.facebook.color },
    { name: 'Instagram', value: ig.inversion, color: PLATFORM_META.instagram.color },
    { name: 'TikTok', value: tt.inversion, color: PLATFORM_META.tiktok.color },
  ].filter(d => d.value > 0)

  const overviewHallazgos = filterHallazgos(hallazgos, 'Resumen General')

  const periodHistorical = mode === 'periodo' ? filterByRange(fullHistorical, mesInicio, mesFin) : []
  const bestAlcanceMonth = mode === 'periodo' ? bestMonthBy(periodHistorical, 'alcance') : null
  const bestInteraccionMonth = mode === 'periodo' ? bestMonthBy(periodHistorical, 'interacciones') : null

  return (
    <div className="space-y-6">
      <SectionHeader
        icon={Eye}
        title="Resumen General"
        subtitle={mode === 'mensual' ? `Resultados consolidados — ${formatMonthLong(mesInicio)}` : `Resultados consolidados — ${periodoActivo?.nombre_desplegable || ''}`}
        accentColor={theme.primary}
      />

      <div className="rounded-2xl overflow-hidden border border-white/10">
        <div className="px-5 py-3 flex items-center justify-between flex-wrap gap-2" style={{ background: theme.primary }}>
          <p className="text-xs font-bold uppercase tracking-wide text-white">Inversión total del período</p>
          <p className="text-2xl font-black text-white font-display">{formatCurrency(totalInversion)} MXN</p>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-px bg-white/5">
          <KPICard title="Alcance" value={totalAlcance} icon={Eye} accentColor={theme.primary} subtitle="personas únicas alcanzadas" delay={0} />
          <KPICard title="Interacción" value={totalInteraccion} icon={Heart} accentColor={theme.primary} subtitle="likes + comments + shares + saved" delay={1} />
          {engagementRateGlobal !== null && (
            <KPICard title="Tasa de interacción" value={engagementRateGlobal} formatter={(v) => formatPercentPlain(v)} icon={Percent} accentColor={theme.primary} subtitle="interacciones / alcance" delay={2} />
          )}
          <KPICard title="Visitas al perfil" value={totalVisitas} icon={MousePointerClick} accentColor={theme.primary} subtitle="visitas únicas a la página" delay={3} />
          <KPICard title="Nuevos seguidores" value={totalNuevosSeg} icon={UserPlus} accentColor={theme.primary} subtitle="fans ganados en el periodo" delay={4} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-4 items-start">
        <div className="space-y-4">
          <div>
            <p className="text-xs uppercase tracking-wider text-white/45 font-bold mb-3">Desglose por plataforma</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <PlatformCard platform="facebook" rows={facebook} />
              <PlatformCard platform="instagram" rows={instagram} />
              {tiktok?.length > 0 && <PlatformCard platform="tiktok" rows={tiktok} />}
            </div>
          </div>

          {(alcanceMix.length > 1 || inversionMix.length > 1) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {alcanceMix.length > 1 && (
                <ChartCard title="Mezcla de alcance" subtitle="Participación por plataforma" expandable={false} allowLogScale={false}>
                  {() => <DistributionDonut data={alcanceMix} centerLabel="Alcance total" centerValue={formatNumberFull(totalAlcance)} height={220} />}
                </ChartCard>
              )}
              {inversionMix.length > 1 && (
                <ChartCard title="Mezcla de inversión" subtitle="Participación por plataforma" expandable={false} allowLogScale={false}>
                  {() => <DistributionDonut data={inversionMix} centerLabel="Inversión total" centerValue={formatCurrency(totalInversion)} height={220} />}
                </ChartCard>
              )}
            </div>
          )}
        </div>
        <EditorialNotes items={overviewHallazgos} theme={theme} label="Hallazgos del mes" maxHeight={300} />
      </div>

      {mode === 'periodo' && (
        <div className="space-y-4">
          <ChartCard title="Resumen histórico del periodo" subtitle="Alcance mes a mes" allowLogScale={false}>
            {() => (
              <TrendAreaChart
                data={periodHistorical.map(r => ({ mes: formatMonthShort(r.mes), value: r.alcance }))}
                dataKey="value"
                color={theme.primary}
              />
            )}
          </ChartCard>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {bestAlcanceMonth && (
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <p className="text-[10px] uppercase tracking-wider text-white/45 font-bold mb-1">Mejor mes por alcance</p>
                <p className="text-lg font-bold text-white font-display">{formatMonthLong(bestAlcanceMonth.mes)}</p>
                <p className="text-sm text-white/60 mt-1">{formatNumberFull(bestAlcanceMonth.alcance)} personas alcanzadas</p>
              </div>
            )}
            {bestInteraccionMonth && (
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <p className="text-[10px] uppercase tracking-wider text-white/45 font-bold mb-1">Mejor mes por interacción</p>
                <p className="text-lg font-bold text-white font-display">{formatMonthLong(bestInteraccionMonth.mes)}</p>
                <p className="text-sm text-white/60 mt-1">{formatNumberFull(bestInteraccionMonth.interacciones)} interacciones</p>
              </div>
            )}
          </div>

          {(data.topPosts || []).length > 0 && (
            <div>
              <p className="text-xs uppercase tracking-wider text-white/45 font-bold mb-3">Tops de contenido del periodo completo</p>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {(data.topPosts || []).map((p, i) => <TopPostCard key={i} post={p} theme={theme} />)}
              </div>
            </div>
          )}
        </div>
      )}

    </div>
  )
}
