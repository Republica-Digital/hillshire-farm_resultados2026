import { PenLine, Trophy, TrendingUp, Lightbulb, Star, Sparkles } from 'lucide-react'

const ICONS = { trofeo: Trophy, tendencia: TrendingUp, foco: Lightbulb, estrella: Star }

// Filtra hallazgos por sección y, opcionalmente, subsección exacta.
// subseccion=null/undefined → solo hallazgos "generales" de la sección (subseccion vacía).
// subseccion='Campañas' → solo los que tengan esa subseccion exacta.
export function filterHallazgos(hallazgos, seccion, subseccion = null) {
  return (hallazgos || []).filter(h => {
    const matchesSeccion = String(h.seccion || '').toLowerCase() === String(seccion).toLowerCase()
    if (!matchesSeccion) return false
    const hSub = String(h.subseccion || '').trim()
    if (subseccion) return hSub.toLowerCase() === subseccion.toLowerCase()
    return hSub === ''
  })
}

/**
 * Tira de notas editoriales — pensada para vivir AL LADO o DEBAJO de una
 * sección/subsección sin alterar su tamaño:
 *   - altura acotada (maxHeight) con scroll interno propio (nunca "infinito")
 *   - `self-start` cuando vive en un grid, para no estirarse con la columna vecina
 *   - si no hay items, no renderiza nada (no deja un hueco vacío)
 */
export function EditorialNotes({ items = [], theme, label = 'Notas', maxHeight = 280, className = '' }) {
  const sorted = [...items].sort((a, b) => (parseInt(a.orden) || 0) - (parseInt(b.orden) || 0))
  if (!sorted.length) return null

  return (
    <div
      className={`self-start rounded-2xl border overflow-hidden flex flex-col ${className}`}
      style={{ borderColor: `${theme.primary}35`, background: 'rgba(255,255,255,0.025)' }}
    >
      <div
        className="flex items-center gap-2 px-4 py-2.5 flex-shrink-0 border-b"
        style={{ borderColor: `${theme.primary}25`, background: `${theme.primary}12` }}
      >
        <PenLine className="w-3.5 h-3.5" style={{ color: theme.accent }} />
        <p className="text-[10px] uppercase tracking-[0.16em] font-bold" style={{ color: theme.accent }}>{label}</p>
        <span className="ml-auto text-[10px] text-white/35 font-semibold">{sorted.length}</span>
      </div>

      <div className="overflow-y-auto px-4 py-3 space-y-3.5" style={{ maxHeight }}>
        {sorted.map((item, i) => {
          const Icon = ICONS[String(item.icono || '').toLowerCase()] || Sparkles
          return (
            <div key={i} className={i > 0 ? 'pt-3.5 border-t border-white/8' : ''}>
              <div className="flex items-start gap-2">
                <Icon className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" style={{ color: theme.primary }} />
                <div className="min-w-0">
                  <p className="text-[13px] font-bold text-white/90 leading-snug font-display italic">
                    “{item.titulo}”
                  </p>
                  {item.texto && (
                    <p className="text-[12px] text-white/55 leading-relaxed mt-1">{item.texto}</p>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
