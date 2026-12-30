import { NavLink, Outlet } from 'react-router-dom'
import { useRecords } from '../app/useRecords'

const navigation = [
  { label: 'Overview', to: '/' },
  { label: 'Patients', to: '/patients/lookup' },
  { label: 'Doctors', to: '/doctors' },
  { label: 'Patient history', to: '/patients/history' },
]

function AppLayout() {
  const { storageError } = useRecords()

  return (
    <div className="app-shell">
      <header className="site-header">
        <NavLink className="brand" to="/" aria-label="Cedar Grove Hospital home">
          <span className="brand-mark" aria-hidden="true">+</span>
          <span className="brand-copy">
            <strong>Cedar Grove</strong>
            <small>Hospital</small>
          </span>
        </NavLink>
        <nav className="main-nav" aria-label="Main navigation">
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
        </nav>
      </header>
      <main className="main-content">
        {storageError && (
          <p className="storage-error" role="alert">
            {storageError} Refresh the page after resolving the browser storage issue.
          </p>
        )}
        <Outlet />
      </main>
      <footer className="site-footer">
        <span>Cedar Grove Hospital</span>
        <span>Local demo register · Not for real patient information</span>
      </footer>
    </div>
  )
}

export default AppLayout
