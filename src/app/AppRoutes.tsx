import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import AppLayout from '../components/AppLayout'

const HomePage = lazy(() => import('../pages/HomePage'))
const PatientRegisterPage = lazy(() => import('../pages/PatientRegisterPage'))
const PatientLookupPage = lazy(() => import('../pages/PatientLookupPage'))
const DoctorDirectoryPage = lazy(() => import('../pages/DoctorDirectoryPage'))
const DoctorAddPage = lazy(() => import('../pages/DoctorAddPage'))
const PatientHistoryPage = lazy(() => import('../pages/PatientHistoryPage'))

function NotFoundPage() {
  return (
    <section className="page-heading">
      <p className="eyebrow">Page not found</p>
      <h1>We could not find that page</h1>
      <p>Use the navigation above to return to a hospital activity.</p>
    </section>
  )
}

export function AppRoutes() {
  return (
    <Suspense fallback={<div className="route-loading" role="status">Loading page...</div>}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<HomePage />} />
          <Route path="patients/new" element={<PatientRegisterPage />} />
          <Route path="patients/lookup" element={<PatientLookupPage />} />
          <Route path="doctors" element={<DoctorDirectoryPage />} />
          <Route path="doctors/new" element={<DoctorAddPage />} />
          <Route path="patients/history" element={<PatientHistoryPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
