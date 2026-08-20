import { motion } from 'framer-motion'
import { Image as ImageIcon, Trophy } from 'lucide-react'

const TIPO_LABELS = {
  mejor_post_interaccion: 'Mejor post — Interacción',
  mejor_post_alcance: 'Mejor post — Alcance',
  mejor_post_views: 'Mejor post — Views',
}

export function TopPostCard({ post, theme }) {
  if (!post) return null
  const label = TIPO_LABELS[post.tipo_top] || 'Mejor post'
  const metrics = [
    [post.metrica_1_valor, post.metrica_1_label],
    [post.metrica_2_valor, post.metrica_2_label],
    [post.metrica_3_valor, post.metrica_3_label],
  ].filter(([v]) => v !== undefined && v !== null && v !== '')

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl overflow-hidden border border-white/10 bg-white/[0.035] h-full flex flex-col"
    >
      <div className="px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-white" style={{ background: theme.primary }}>
        {label}
      </div>
      <div className="flex-1 flex flex-col sm:flex-row">
        <div className="sm:w-40 sm:h-auto h-40 flex-shrink-0 bg-white/5 flex items-center justify-center overflow-hidden">
          {post.imagen_url && !String(post.imagen_url).toLowerCase().includes('pendiente') ? (
            <img src={post.imagen_url} alt={post.descripcion || 'Post'} className="w-full h-full object-cover" onError={(e) => { e.currentTarget.style.display = 'none' }} />
          ) : (
            <ImageIcon className="w-8 h-8 text-white/25" />
          )}
        </div>
        <div className="flex-1 p-4 flex flex-col justify-between gap-3">
          {post.descripcion && <p className="text-sm text-white/70 leading-snug line-clamp-2">{post.descripcion}</p>}
          {metrics.length > 0 && (
            <div className="grid grid-cols-3 gap-2">
              {metrics.map(([valor, etiqueta], i) => (
                <div key={i} className="rounded-xl border border-white/10 bg-white/[0.03] px-2 py-2 text-center">
                  <p className="text-sm font-bold font-display" style={{ color: theme.primary }}>{valor}</p>
                  <p className="text-[9px] uppercase tracking-wide text-white/40 mt-0.5">{etiqueta}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}

export function TopPostsEmpty() {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-8 text-center">
      <Trophy className="w-6 h-6 text-white/25 mx-auto mb-2" />
      <p className="text-sm text-white/40">Aún no hay mejores posts capturados para este periodo.</p>
    </div>
  )
}
