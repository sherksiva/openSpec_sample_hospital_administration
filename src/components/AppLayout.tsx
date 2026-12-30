import { Suspense } from 'react'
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
        <NavLink className="brand" to="/" aria-label="Sample Hospital home">
          <span className="brand-mark" aria-hidden="true">+</span>
          <span className="brand-copy">
            <strong>Sample</strong>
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
