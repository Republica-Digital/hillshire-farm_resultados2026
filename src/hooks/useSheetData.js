import { useState, useEffect, useCallback } from 'react'
import Papa from 'papaparse'
import { normalizeImageUrl } from '../utils/urls'

const SHEET_ID = import.meta.env.VITE_SHEET_ID

function getSheetURL(sheetName) {
  return `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(sheetName)}`
}

async function fetchSheet(sheetName) {
  if (!SHEET_ID) {
    throw new Error(
      'Falta la variable de entorno VITE_SHEET_ID. Configúrala en Vercel → Settings → Environment Variables y vuelve a desplegar.'
    )
  }
  const response = await fetch(getSheetURL(sheetName))
  const csvText = await response.text()
  if (!response.ok || csvText.includes('<!DOCTYPE')) {
    throw new Error(
      `No se pudo leer la pestaña "${sheetName}". Verifica que el Google Sheet esté "Publicado en la web" como CSV y que VITE_SHEET_ID sea correcto.`
    )
  }
  const { data } = Papa.parse(csvText, { header: true, skipEmptyLines: true })
  return data.map(row => {
    const out = {}
    for (const [k, v] of Object.entries(row)) {
      out[String(k).trim()] = typeof v === 'string' ? v.trim() : v
    }
    return out
  })
}

function onlyBrand(rows, marcaId) {
  return (rows || []).filter(r => !r.marca || String(r.marca).toLowerCase() === marcaId)
}

function normalizeImgRows(rows, field = 'imagen_url') {
  return rows.map(r => ({ ...r, [field]: normalizeImageUrl(r[field]) }))
}

const YES = new Set(['si', 'sí', 'yes', 'true', '1'])
const isYes = (v) => YES.has(String(v || '').trim().toLowerCase())

const EMPTY = {
  config: {},
  periodos: [],
  facebook: [], instagram: [], tiktok: [],
  campanas: [], topPosts: [], hallazgos: [],
  campanaUgc: [], campanaUgcCreadores: [],
  presupuesto: [],
}

export function useSheetData(marcaId = 'hillshire') {
  const [data, setData] = useState(EMPTY)
  const [availableMonths, setAvailableMonths] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isRefreshing, setIsRefreshing] = useState(false)

  const loadData = useCallback(async () => {
    try {
      setIsRefreshing(true)
      const [
        configRows, periodosRows,
        fbRows, igRows, ttRows,
        campanasRows, topPostsRows, hallazgosRows,
        ugcRows, ugcCreadoresRows,
        presupuestoRows,
      ] = await Promise.all([
        fetchSheet('_CONFIG'),
        fetchSheet('_PERIODOS').catch(() => []),
        fetchSheet('Facebook'),
        fetchSheet('Instagram'),
        fetchSheet('TikTok').catch(() => []),
        fetchSheet('Campañas').catch(() => fetchSheet('Campanas').catch(() => [])),
        fetchSheet('TopPosts').catch(() => []),
        fetchSheet('Hallazgos').catch(() => []),
        fetchSheet('CampanaUGC').catch(() => []),
        fetchSheet('CampanaUGC_Creadores').catch(() => []),
        fetchSheet('DistribucionPresupuesto').catch(() => []),
      ])

      const config = {}
      configRows.forEach(row => { if (row.campo) config[row.campo] = row.valor })
      if (config.logo_url) config.logo_url = normalizeImageUrl(config.logo_url)

      const periodos = periodosRows
        .filter(r => r.periodo_id)
        .map(r => ({ ...r, activo: r.activo === undefined ? true : isYes(r.activo) }))
        .filter(r => r.activo)
        .sort((a, b) => (parseInt(a.orden) || 0) - (parseInt(b.orden) || 0))

      const facebook = onlyBrand(fbRows, marcaId)
      const instagram = onlyBrand(igRows, marcaId)
      const tiktok = onlyBrand(ttRows, marcaId)
      const campanas = onlyBrand(campanasRows, marcaId)
      const topPosts = normalizeImgRows(onlyBrand(topPostsRows, marcaId))
      const hallazgos = onlyBrand(hallazgosRows, marcaId)
      const campanaUgc = onlyBrand(ugcRows, marcaId)
      const campanaUgcCreadores = onlyBrand(ugcCreadoresRows, marcaId)
      const presupuesto = presupuestoRows.filter(r => r.categoria)

      const monthsSet = new Set()
      ;[facebook, instagram, tiktok].forEach(arr => arr.forEach(r => { if (r.mes) monthsSet.add(r.mes) }))
      const months = Array.from(monthsSet).sort().reverse()

      setData({ config, periodos, facebook, instagram, tiktok, campanas, topPosts, hallazgos, campanaUgc, campanaUgcCreadores, presupuesto })
      setAvailableMonths(months)
      setError(null)
      setLoading(false)
      setIsRefreshing(false)
    } catch (err) {
      console.error('Error loading data:', err)
      setError(err?.message || 'Error al cargar los datos. Verifica la conexión y el ID del Sheet.')
      setLoading(false)
      setIsRefreshing(false)
    }
  }, [marcaId])

  useEffect(() => { loadData() }, [loadData])

  return { data, availableMonths, loading, error, isRefreshing, refresh: loadData }
}
