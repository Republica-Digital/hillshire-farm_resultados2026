# 🥩 Dashboard Hillshire Farm

Dashboard de resultados de campaña para **Hillshire Farm**. Lee los datos **en vivo**
desde el Google Sheet (`Hillshire_Farm_Sheet.xlsx` importado a Google Sheets),
igual que el dashboard de Mega Alimentos del que se derivó.

---

## ⚡ Quick start

```bash
# 1. Instalar dependencias
npm install

# 2. Configurar el ID del Sheet
cp .env.example .env
# → edita .env y pega el VITE_SHEET_ID del Google Sheet ya importado y publicado

# 3. Correr en local
npm run dev

# 4. Build de producción
npm run build
```

---

## 📊 Estructura de datos

El dashboard consume las pestañas del Sheet `Hillshire_Farm_Sheet.xlsx` (13 pestañas,
ver `_LEEME` dentro del propio archivo para instrucciones de llenado):

| Pestaña | Contenido |
|---|---|
| `_CONFIG` | Nombre, logo y colores de marca |
| `_PERIODOS` | Reportes por periodo (alimenta el desplegable de la portada) |
| `Facebook` · `Instagram` · `TikTok` | KPIs mensuales por plataforma |
| `Campañas` | Proyectado vs Real por objetivo (paid media) |
| `TopPosts` | Mejores posts con sus métricas destacadas |
| `Hallazgos` | Los 4 "Highlights" de cada informe — también arman la sección Conclusiones |
| `CampanaUGC` / `CampanaUGC_Creadores` | Solo en meses con ola de creadores |
| `DistribucionPresupuesto` | La tabla que llena la ejecutiva cada mes |

---

## 🚀 Deploy en Vercel

1. Sube este repo a GitHub.
2. En [vercel.com](https://vercel.com) → **Import Project** → selecciona el repo.
3. Vercel detecta Vite automáticamente.
4. En **Environment Variables** agrega `VITE_SHEET_ID` con el ID del Google Sheet.
5. **Deploy**.

El Google Sheet debe estar **"Publicado en la web"** como CSV
(Archivo → Compartir → Publicar en la web → toda la hoja → formato CSV).

---

## 🖥️ Cómo se navega

- **Portada (`/`)** — logo + botón "Informe mensual" y, si ya existe algún informe
  de periodo en `_PERIODOS`, un botón (o desplegable si hay varios) para entrar a ese
  reporte.
- **`/reporte/mensual/:mes/...`** — informe de un mes calendario.
- **`/reporte/periodo/:periodoId/...`** — informe de un rango de meses (mismas
  secciones, pero agregando los datos de todos los meses del rango; agrega también
  resumen histórico y tops del periodo completo en "Resumen").

Secciones del sidebar: Resumen · Facebook · Instagram · TikTok · Campaña UGC
(solo si el mes/periodo tiene datos) · Distribución de presupuesto · Conclusiones.

En pantallas pequeñas el sidebar se oculta y se abre con el botón ☰ del encabezado.

Dentro de Facebook, Instagram y TikTok hay 3 pestañas: **Rendimiento de fanpage**
(KPIs orgánicos + tasa de interacción), **Paid Media** (campañas Proyectado vs Real,
con resumen de inversión) y **Top de contenido** (una tarjeta por cada mejor post
capturado ese mes — tantas como objetivos haya tenido la plataforma).

---

## 🎨 Arquitectura

```
src/
├── pages/
│   ├── ReportSelector.jsx  ← portada: mensual vs. periodo
│   └── Dashboard.jsx       ← router principal por sección
├── components/
│   ├── layout/             ← Sidebar, Header
│   ├── sections/           ← Overview, PlatformSection, CampanaUGCSection,
│   │                          PresupuestoSection, ConclusionesSection
│   └── ui/                 ← KPICard, HighlightCard, TopPostCard, PaidMediaTable...
├── hooks/
│   └── useSheetData.js     ← carga y normaliza las pestañas del Sheet
└── utils/
    ├── periods.js          ← agregación de datos mensuales dentro de un rango
    ├── format.js           ← números, fechas, moneda
    └── urls.js              ← normalización de imágenes (Drive/GitHub)
```

---

## 🔧 Tecnologías

React 18 · React Router 6 · Vite · Tailwind CSS · Framer Motion · Recharts · Papaparse · Lucide React

---

## 🐛 Troubleshooting

**"Falta la variable de entorno VITE_SHEET_ID"** — configúrala en `.env` (local) o en
Vercel → Settings → Environment Variables (producción).

**"No se pudo leer la pestaña..."** — el Sheet no está publicado en la web como CSV,
o el nombre de una pestaña no coincide exactamente con el esperado.

**No aparece "Campaña UGC" en el sidebar** — es normal: solo aparece si el mes o
periodo seleccionado tiene una fila en `CampanaUGC`.

---
© Hillshire Farm · Dashboard v1
