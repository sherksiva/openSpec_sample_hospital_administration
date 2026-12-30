import { lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from '../components/AppLayout'
import type { ReactNode } from 'react'
import type { DemoSession } from '../features/auth/types'
import { useRecords } from './useRecords'
import { getValidDemoSession } from '../services/demoSession'

const HomePage = lazy(() => import('../pages/HomePage'))
const PatientRegisterPage = lazy(() => import('../pages/PatientRegisterPage'))
const PatientLookupPage = lazy(() => import('../pages/PatientLookupPage'))
const DoctorDirectoryPage = lazy(() => import('../pages/DoctorDirectoryPage'))
const DoctorAddPage = lazy(() => import('../pages/DoctorAddPage'))
const PatientHistoryPage = lazy(() => import('../pages/PatientHistoryPage'))
const SignInPage = lazy(() => import('../pages/SignInPage'))
const PatientAppointmentBookingPage = lazy(() => import('../pages/PatientAppointmentBookingPage'))
const DoctorAppointmentsPage = lazy(() => import('../pages/DoctorAppointmentsPage'))
const DoctorCalendarPage = lazy(() => import('../pages/DoctorCalendarPage'))
const PatientAppointmentsPage = lazy(() => import('../pages/PatientAppointmentsPage'))

function sessionPath(session: DemoSession) {
  return session.role === 'doctor' ? '/appointments' : '/appointments/book'
}

function RequireRole({ role, children }: { role: DemoSession['role']; children: ReactNode }) {
  const { records } = useRecords()
  const session = records ? getValidDemoSession(records) : null

  if (!session) return <Navigate replace to="/login" />
  if (session.role !== role) return <Navigate replace to={sessionPath(session)} />
  return children
}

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
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route path="login" element={<SignInPage />} />
        <Route path="patients/new" element={<PatientRegisterPage />} />
        <Route path="patients/lookup" element={<PatientLookupPage />} />
        <Route path="doctors" element={<DoctorDirectoryPage />} />
        <Route path="doctors/new" element={<DoctorAddPage />} />
        <Route path="patients/history" element={<PatientHistoryPage />} />
        <Route
          path="appointments"
          element={(
            <RequireRole role="doctor">
              <DoctorAppointmentsPage />
            </RequireRole>
          )}
        />
        <Route
          path="appointments/calendar"
          element={(
            <RequireRole role="doctor">
              <DoctorCalendarPage />
            </RequireRole>
          )}
        />
        <Route
          path="appointments/book"
          element={(
            <RequireRole role="patient">
              <PatientAppointmentBookingPage />
            </RequireRole>
          )}
        />
        <Route
          path="appointments/mine"
          element={(
            <RequireRole role="patient">
              <PatientAppointmentsPage />
            </RequireRole>
          )}
        />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
