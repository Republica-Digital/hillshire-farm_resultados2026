import { useMemo, useState, useEffect } from 'react'
import { Routes, Route, useParams, useLocation, Navigate } from 'react-router-dom'
import { Sidebar, SIDEBAR_WIDTH } from '../components/layout/Sidebar'
import { Header } from '../components/layout/Header'
import { useSheetData } from '../hooks/useSheetData'
import { filterByRange, buildHistoricalSummary } from '../utils/periods'
import { Overview } from '../components/sections/Overview'
import { PlatformSection } from '../components/sections/PlatformSection'
import { CampanaUGCSection } from '../components/sections/CampanaUGCSection'
import { PresupuestoSection } from '../components/sections/PresupuestoSection'
import { ConclusionesSection } from '../components/sections/ConclusionesSection'

const DEFAULT_THEME = {
  primary: '#C41230',
  dark: '#8A0C1E',
  accent: '#FECBCB',
  bgBase: '#1a0509',
  ambient1: 'rgba(196, 18, 48, 0.30)',
  ambient2: 'rgba(254, 203, 203, 0.14)',
  sidebarBg: 'rgba(20, 4, 7, 0.60)',
}

export function Dashboard({ mode }) {
  const { mes, periodoId } = useParams()
  const location = useLocation()
  const { data, availableMonths, loading, error, refresh, isRefreshing } = useSheetData('hillshire')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Cierra el menú móvil automáticamente al navegar entre secciones
  useEffect(() => { setSidebarOpen(false) }, [location.pathname])

  const theme = useMemo(() => ({
    ...DEFAULT_THEME,
    primary: data.config?.color_primario || DEFAULT_THEME.primary,
    dark: data.config?.color_oscuro || DEFAULT_THEME.dark,
    accent: data.config?.color_acento || DEFAULT_THEME.accent,
  }), [data.config])

  const periodoActivo = mode === 'periodo'
    ? (data.periodos || []).find(p => p.periodo_id === periodoId)
    : null

  const mesInicio = mode === 'mensual' ? mes : periodoActivo?.mes_inicio
  const mesFin = mode === 'mensual' ? mes : periodoActivo?.mes_fin

  const filteredData = useMemo(() => ({
    facebook: filterByRange(data.facebook, mesInicio, mesFin),
    instagram: filterByRange(data.instagram, mesInicio, mesFin),
    tiktok: filterByRange(data.tiktok, mesInicio, mesFin),
    campanas: filterByRange(data.campanas, mesInicio, mesFin),
    topPosts: filterByRange(data.topPosts, mesInicio, mesFin),
    hallazgos: filterByRange(data.hallazgos, mesInicio, mesFin),
    campanaUgc: filterByRange(data.campanaUgc, mesInicio, mesFin),
    campanaUgcCreadores: filterByRange(data.campanaUgcCreadores, mesInicio, mesFin),
  }), [data, mesInicio, mesFin])

  // Resumen histórico completo (todos los meses) — para el "resumen histórico" del periodo
  const fullHistorical = useMemo(() => buildHistoricalSummary(data, null, null), [data])

  const hasUgc = (filteredData.campanaUgc || []).length > 0
  const reportLabel = mode === 'mensual' ? mes : (periodoActivo?.nombre_desplegable || periodoId)
  const basePath = mode === 'mensual' ? `/reporte/mensual/${mes}` : `/reporte/periodo/${periodoId}`

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white" style={{ background: theme.bgBase }}>
        <div className="glass-card p-8 rounded-2xl text-center max-w-md">
          <h2 className="text-xl font-bold mb-2">Error</h2>
          <p className="text-white/60 text-sm">{error}</p>
          <button onClick={refresh} className="mt-4 px-4 py-2 rounded-lg glass-strong text-sm">Reintentar</button>
        </div>
      </div>
    )
  }

  if (mode === 'periodo' && !loading && !periodoActivo) {
    return <Navigate to="/" replace />
  }

  return (
    <div className="min-h-screen text-white" style={{ background: theme.bgBase }}>
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 rounded-full blur-[120px] opacity-60" style={{ background: theme.ambient1 }} />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 rounded-full blur-[120px] opacity-40" style={{ background: theme.ambient2 }} />
      </div>

      <div className="relative flex min-h-screen">
        <Sidebar
          theme={theme}
          brandConfig={data.config}
          hasUgc={hasUgc}
          basePath={basePath}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <main className="flex-1 min-w-0 lg:ml-[var(--sidebar-w)] transition-all duration-300" style={{ '--sidebar-w': `${SIDEBAR_WIDTH}px` }}>
          <Header
            theme={theme}
            brandConfig={data.config}
            mode={mode}
            reportLabel={reportLabel}
            availableMonths={availableMonths}
            currentMonth={mes}
            periodos={data.periodos}
            currentPeriodoId={periodoId}
            onRefresh={refresh}
            isRefreshing={isRefreshing}
            onMenuClick={() => setSidebarOpen(true)}
          />

          <div className="p-4 md:p-6 space-y-6">
            <Routes>
              <Route path="overview" element={
                <Overview
                  mode={mode}
                  data={filteredData}
                  fullHistorical={fullHistorical}
                  mesInicio={mesInicio}
                  mesFin={mesFin}
                  loading={loading}
                  theme={theme}
                  periodoActivo={periodoActivo}
                />
              } />

              {['facebook', 'instagram', 'tiktok'].map(platform => (
                <Route key={platform} path={platform} element={
                  <PlatformSection
                    platform={platform}
                    mode={mode}
                    data={filteredData[platform]}
                    campanas={filteredData.campanas}
                    topPosts={filteredData.topPosts}
                    hallazgos={filteredData.hallazgos}
                    loading={loading}
                    theme={theme}
                  />
                } />
              ))}

              {hasUgc && (
                <Route path="campana-ugc" element={
                  <CampanaUGCSection
                    campanas={filteredData.campanaUgc}
                    creadores={filteredData.campanaUgcCreadores}
                    hallazgos={filteredData.hallazgos}
                    loading={loading}
                    theme={theme}
                  />
                } />
              )}

              <Route path="presupuesto" element={
                <PresupuestoSection
                  presupuesto={data.presupuesto}
                  mesInicio={mesInicio}
                  mesFin={mesFin}
                  loading={loading}
                  theme={theme}
                  nombreMarca={data.config?.nombre_marca}
                />
              } />

              <Route path="conclusiones" element={
                <ConclusionesSection
                  hallazgos={filteredData.hallazgos}
                  loading={loading}
                  theme={theme}
                />
              } />

              <Route path="*" element={<Navigate to="overview" replace />} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  )
}
