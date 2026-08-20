import { safeNumber } from './format'

// Devuelve true si "mes" (YYYY-MM) cae dentro de [mesInicio, mesFin] inclusive
export function monthInRange(mes, mesInicio, mesFin) {
  if (!mes) return false
  if (mesInicio && mes < mesInicio) return false
  if (mesFin && mes > mesFin) return false
  return true
}

export function filterByRange(rows, mesInicio, mesFin) {
  return (rows || []).filter(r => monthInRange(r.mes, mesInicio, mesFin))
}

// Suma un set de campos numéricos de un arreglo de filas mensuales
export function sumFields(rows, fields) {
  const out = {}
  fields.forEach(f => { out[f] = 0 })
  ;(rows || []).forEach(r => {
    fields.forEach(f => { out[f] += safeNumber(r[f]) })
  })
  return out
}

// "Mejor mes" de un arreglo de filas mensuales según un campo (mayor valor)
export function bestMonthBy(rows, field) {
  if (!rows?.length) return null
  return rows.reduce((best, r) => (safeNumber(r[field]) > safeNumber(best?.[field]) ? r : best), rows[0])
}

// Arma un resumen histórico: una fila por mes con los KPIs consolidados de las 3 plataformas
export function buildHistoricalSummary({ facebook, instagram, tiktok }, mesInicio, mesFin) {
  const months = new Set()
  ;[facebook, instagram, tiktok].forEach(arr => (arr || []).forEach(r => {
    if (monthInRange(r.mes, mesInicio, mesFin)) months.add(r.mes)
  }))
  return Array.from(months).sort().map(mes => {
    const fb = (facebook || []).find(r => r.mes === mes) || {}
    const ig = (instagram || []).find(r => r.mes === mes) || {}
    const tt = (tiktok || []).find(r => r.mes === mes) || {}
    return {
      mes,
      alcance: safeNumber(fb.alcance) + safeNumber(ig.alcance) + safeNumber(tt.views),
      interacciones: safeNumber(fb.interacciones) + safeNumber(ig.interacciones) + safeNumber(tt.interacciones),
      visitas_perfil: safeNumber(fb.visitas_perfil) + safeNumber(ig.visitas_perfil) + safeNumber(tt.visitas_perfil),
      nuevos_seguidores: safeNumber(fb.nuevos_seguidores) + safeNumber(ig.nuevos_seguidores) + safeNumber(tt.nuevos_seguidores),
      inversion: safeNumber(fb.inversion) + safeNumber(ig.inversion) + safeNumber(tt.inversion),
    }
  })
}
