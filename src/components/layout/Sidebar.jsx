import { NavLink, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { LayoutDashboard, Facebook, Instagram, Music2, Users2, Wallet, Sparkles, Home, X } from 'lucide-react'

export const SIDEBAR_WIDTH = 272

function brandInitials(nombreMarca) {
  if (!nombreMarca) return '?'
  return nombreMarca
    .trim()
    .split(/\s+/)
    .map(w => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

export function Sidebar({ theme, brandConfig, hasUgc, basePath, isOpen = false, onClose }) {
  const navigate = useNavigate()

  const navItems = [
    { to: 'overview', label: 'Resumen', icon: LayoutDashboard },
    { to: 'facebook', label: 'Facebook', icon: Facebook },
    { to: 'instagram', label: 'Instagram', icon: Instagram },
    { to: 'tiktok', label: 'TikTok', icon: Music2 },
    ...(hasUgc ? [{ to: 'campana-ugc', label: 'Campaña UGC', icon: Users2 }] : []),
    { to: 'presupuesto', label: 'Distribución de presupuesto', icon: Wallet },
    { to: 'conclusiones', label: 'Conclusiones', icon: Sparkles },
  ]

  const nombreMarca = brandConfig?.nombre_marca || ''

  return (
    <>
      {/* Overlay móvil — cierra el sidebar al tocar fuera */}
      {isOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 left-0 h-screen z-30 flex flex-col transition-transform duration-300 ease-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}
        style={{
          width: SIDEBAR_WIDTH,
          background: theme.sidebarBg,
          backdropFilter: 'blur(24px) saturate(180%)',
          borderRight: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        <div className="flex flex-col h-full p-4">
          <div className="flex items-center gap-3 mb-6 mt-1 px-1">
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 overflow-hidden"
              style={brandConfig?.logo_url ? undefined : { background: '#fff', boxShadow: '0 4px 12px -2px rgba(0,0,0,0.35)' }}
            >
              {brandConfig?.logo_url ? (
                <img
                  src={brandConfig.logo_url}
                  alt={nombreMarca}
                  className="w-full h-full object-contain"
                  onError={(e) => { e.currentTarget.style.display = 'none' }}
                />
              ) : (
                <span className="text-[10px] font-black" style={{ color: theme.primary }}>{brandInitials(nombreMarca)}</span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] uppercase tracking-widest text-white/45 font-semibold">Marca</p>
              <p className="text-sm font-bold text-white truncate font-display">{nombreMarca}</p>
            </div>
            <button
              onClick={onClose}
              className="lg:hidden p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors flex-shrink-0"
              aria-label="Cerrar menú"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={() => navigate('/')}
            className="mb-4 flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-white/60 hover:text-white hover:bg-white/10 transition-colors"
          >
            <Home className="w-3.5 h-3.5 flex-shrink-0" />
            <span>Cambiar informe</span>
          </button>

          <nav className="flex-1 space-y-1 overflow-y-auto -mx-2 px-2">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={`${basePath}/${item.to}`}
                onClick={onClose}
                className={({ isActive }) =>
                  `relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                    isActive ? 'text-white' : 'text-white/55 hover:text-white hover:bg-white/5'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.div
                        layoutId="active-pill"
                        className="absolute inset-0 rounded-xl"
                        style={{
                          background: `linear-gradient(135deg, ${theme.primary}44, ${theme.primary}18)`,
                          border: `1px solid ${theme.primary}66`,
                          boxShadow: `0 4px 16px -4px ${theme.primary}66`,
                        }}
                        transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }}
                      />
                    )}
                    <Icon className="w-4 h-4 flex-shrink-0 relative" />
                    <span className="relative leading-tight">{item.label}</span>
                  </>
                )}
              </NavLink>
            )
          })}
          </nav>

          {brandConfig?.slogan && (
            <div className="mt-4 px-3 py-2 text-[10px] text-white/35 leading-relaxed">
              {brandConfig.slogan}
            </div>
          )}
        </div>
      </aside>
    </>
  )
}
