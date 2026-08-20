import { motion } from 'framer-motion'
import { Trophy, TrendingUp, Lightbulb, Star, Sparkles } from 'lucide-react'

const ICONS = {
  trofeo: Trophy,
  tendencia: TrendingUp,
  foco: Lightbulb,
  estrella: Star,
}

export function HighlightCard({ item, theme, delay = 0 }) {
  const Icon = ICONS[String(item.icono || '').toLowerCase()] || Sparkles
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: delay * 0.06 }}
      className="rounded-2xl overflow-hidden border border-white/10 bg-white/[0.035]"
    >
      <div
        className="flex items-center gap-2.5 px-4 py-3"
        style={{ background: `linear-gradient(90deg, ${theme.primary}, ${theme.primary}cc)` }}
      >
        <Icon className="w-4 h-4 text-white flex-shrink-0" />
        <p className="text-sm font-bold text-white leading-snug">{item.titulo}</p>
      </div>
      <div className="p-4">
        <p className="text-sm text-white/70 leading-relaxed">{item.texto}</p>
      </div>
    </motion.div>
  )
}

export function HighlightsGrid({ items = [], theme, title = 'Highlights', subtitle = 'Hallazgos clave y aprendizajes' }) {
  const sorted = [...items].sort((a, b) => (parseInt(a.orden) || 0) - (parseInt(b.orden) || 0))
  if (!sorted.length) return null
  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-bold font-display text-white flex items-center gap-2">
          <Sparkles className="w-4 h-4" style={{ color: theme.accent }} /> {title}
        </h3>
        <p className="text-xs text-white/45">{subtitle}</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {sorted.map((item, i) => (
          <HighlightCard key={`${item.titulo}-${i}`} item={item} theme={theme} delay={i} />
        ))}
      </div>
    </div>
  )
}
