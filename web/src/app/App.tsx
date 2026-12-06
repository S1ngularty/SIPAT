import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { HomePage } from '@/features/home/HomePage'

// The admin workspace pulls in Clerk, Leaflet, and charting libraries. Keep it
// out of the public site's bundle; only visitors to /admin download it.
const AdminApp = lazy(() =>
  import('@/features/admin/AdminApp').then((module) => ({ default: module.AdminApp })),
)

function AdminFallback() {
  return (
    <div className="route-loading" role="status" aria-live="polite">
      <span className="route-loading__spinner" aria-hidden="true" />
      <p>Loading city admin…</p>
    </div>
  )
}

function App() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route
          path="/admin/*"
          element={
            <Suspense fallback={<AdminFallback />}>
              <AdminApp />
            </Suspense>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

export default App
