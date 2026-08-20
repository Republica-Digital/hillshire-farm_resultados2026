import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ReportSelector } from './pages/ReportSelector'
import { Dashboard } from './pages/Dashboard'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<ReportSelector />} />
        <Route path="/reporte/mensual/:mes/*" element={<Dashboard mode="mensual" />} />
        <Route path="/reporte/periodo/:periodoId/*" element={<Dashboard mode="periodo" />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
