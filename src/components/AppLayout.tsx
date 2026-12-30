import { Suspense } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useRecords } from '../app/useRecords'
import { acknowledgeDeclinedAppointment } from '../services/appointments'
import { getValidDemoSession, signOutDemoUser } from '../services/demoSession'

const navigation = [
  { label: 'Overview', to: '/' },
  { label: 'Patients', to: '/patients/lookup' },
  { label: 'Doctors', to: '/doctors' },
  { label: 'Patient history', to: '/patients/history' },
]

function formatTime(startTime: string) {
  const [hourText, minute] = startTime.split(':')
  const hour = Number(hourText)
  return `${hour % 12 || 12}:${minute} ${hour < 12 ? 'AM' : 'PM'}`
}

function formatDate(dateValue: string) {
  const [year, month, day] = dateValue.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
    year: 'numeric',
  })
}

function AppLayout() {
  const { records, storageError, updateRecords } = useRecords()
  const navigate = useNavigate()
  const session = records ? getValidDemoSession(records) : null
  const unacknowledgedDeclines = records && session?.role === 'patient'
    ? records.appointments
      .filter((appointment) => (
        appointment.patientId === session.userId
        && appointment.status === 'declined'
        && !appointment.declineAcknowledgedAt
      ))
      .slice()
      .sort((left, right) => (
        left.date.localeCompare(right.date) || left.startTime.localeCompare(right.startTime)
      ))
    : []

  function handleSignOut() {
    const saved = updateRecords((current) => signOutDemoUser(current))
    if (saved) navigate('/login')
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <NavLink className="brand" to="/" aria-label="Sample Hospital home">
          <span className="brand-mark" aria-hidden="true">+</span>
          <span className="brand-copy">
            <strong>Sample</strong>
            <small>Hospital</small>
          </span>
        </NavLink>
        <nav className="main-nav" aria-label="Main navigation">
          {session?.role === 'doctor' && (
            <>
              <NavLink
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
                end
                to="/appointments"
              >
                Appointments
              </NavLink>
              <NavLink
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
                end
                to="/appointments/calendar"
              >
                Calendar
              </NavLink>
            </>
          )}
          {session?.role === 'patient' && (
            <>
              <NavLink
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
                to="/appointments/book"
              >
                Book appointments
              </NavLink>
              <NavLink
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
                aria-label="My appointments"
                to="/appointments/mine"
              >
                My appointments
                {unacknowledgedDeclines.length > 0 && (
                  <span
                    className="nav-badge"
                    role="status"
                    aria-label={`${unacknowledgedDeclines.length} unacknowledged declined appointments`}
                  >
                    {unacknowledgedDeclines.length}
                  </span>
                )}
              </NavLink>
            </>
          )}
          {navigation.map((item) => (
            <NavLink
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              end={item.to === '/'}
              key={item.to}
              to={item.to}
            >
              {item.label}
            </NavLink>
          ))}
          {session ? (
            <button className="nav-link" onClick={handleSignOut} type="button">Sign out</button>
          ) : (
            <NavLink
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              to="/login"
            >
              Sign in
            </NavLink>
          )}
        </nav>
      </header>
      <main className="main-content">
        {storageError && (
          <p className="storage-error" role="alert">
            {storageError} Refresh the page after resolving the browser storage issue.
          </p>
        )}
        {unacknowledgedDeclines.length > 0 && records && session?.role === 'patient' && (
          <section className="decline-alerts" aria-label="Unacknowledged appointment declines">
            <h2>Appointment updates</h2>
            <ul>
              {unacknowledgedDeclines.map((appointment) => {
                const doctor = records.doctors.find((candidate) => candidate.id === appointment.doctorId)
                if (!doctor) return null
                const appointmentTime = `${formatDate(appointment.date)} at ${formatTime(appointment.startTime)} IST`
                return (
                  <li className="decline-alert" key={appointment.id}>
                    <div>
                      <h3>Appointment declined</h3>
                      <p>{doctor.name} · {appointmentTime} · Declined</p>
                      {appointment.declineMessage && (
                        <p className="appointment-message">
                          <strong>Message from the doctor:</strong> {appointment.declineMessage}
                        </p>
                      )}
                    </div>
                    <button
                      className="button button-subtle"
                      onClick={() => updateRecords((current) => (
                        acknowledgeDeclinedAppointment(current, appointment.id, session.userId)
                      ))}
                      type="button"
                      aria-label={`Acknowledge declined appointment with ${doctor.name} on ${appointmentTime}`}
                    >
                      Acknowledge
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        )}
        <Suspense
          fallback={(
            <section className="route-loading" role="status" aria-live="polite" aria-busy="true">
              <div className="route-loading-message">
                <span className="route-loading-indicator" aria-hidden="true" />
                <div>
                  <p className="eyebrow">Preparing your view</p>
                  <p className="route-loading-label">Loading page...</p>
                </div>
              </div>
              <div className="route-loading-skeleton" aria-hidden="true">
                <span className="route-loading-skeleton-heading" />
                <span className="route-loading-skeleton-line" />
                <div>
                  <span className="route-loading-skeleton-card" />
                  <span className="route-loading-skeleton-card" />
                  <span className="route-loading-skeleton-card" />
                </div>
              </div>
            </section>
          )}
        >
          <Outlet />
        </Suspense>
      </main>
      <footer className="site-footer">
        <span>Sample Hospital</span>
      </footer>
    </div>
  )
}

export default AppLayout
