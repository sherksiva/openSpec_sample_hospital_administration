import { Link } from 'react-router-dom'
import { useRecords } from '../../app/useRecords'
import PageHeading from '../../components/PageHeading'

function HospitalDashboard() {
  const { records } = useRecords()
  const doctors = records?.doctors ?? []
  const availableCount = doctors.filter((doctor) => doctor.availability === 'available').length
  const unavailableCount = doctors.length - availableCount

  return (
    <>
      <PageHeading
        description="A clear view of today's patient register and care-team availability."
        eyebrow="Welcome to Sample Hospital"
        title="Hospital at a glance"
      />
      {records ? (
        <>
          <section className="summary-grid" aria-label="Hospital summary">
            <article className="summary-card summary-primary">
              <span className="summary-icon" aria-hidden="true">P</span>
              <h2>Registered patients</h2>
              <strong>{records.patients.length}</strong>
              <span className="summary-note">In your local register</span>
            </article>
            <article className="summary-card">
              <span className="summary-icon" aria-hidden="true">+</span>
              <h2>Available doctors</h2>
              <strong>{availableCount}</strong>
              <span className="summary-note">Ready for assignment</span>
            </article>
            <article className="summary-card">
              <span className="summary-icon summary-icon-warm" aria-hidden="true">–</span>
              <h2>Doctors unavailable</h2>
              <strong>{unavailableCount}</strong>
              <span className="summary-note">Currently out</span>
            </article>
          </section>

          <section className="dashboard-lower">
            <div className="dashboard-panel" aria-labelledby="availability-title">
              <div className="panel-heading">
                <div>
                  <h2 id="availability-title">Doctor availability</h2>
                  <p>Live status from your care team</p>
                </div>
                <Link className="text-link" to="/doctors">View directory</Link>
              </div>
              <div className="availability-list">
                {doctors.map((doctor) => (
                  <div className="availability-row" key={doctor.id}>
                    <div className="availability-person">
                      <span className="doctor-avatar" aria-hidden="true">
                        {doctor.name.replace(/^Dr\.\s*/, '').split(' ').map((part) => part[0]).join('').slice(0, 2)}
                      </span>
                      <div>
                        <strong>{doctor.name}</strong>
                        <span>{doctor.specialty}</span>
                      </div>
                    </div>
                    <span className={`status-pill status-${doctor.availability}`}>
                      {doctor.availability === 'available' ? 'Available' : 'Unavailable'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <aside className="dashboard-panel quick-actions" aria-labelledby="quick-actions-title">
              <div className="panel-heading">
                <div>
                  <h2 id="quick-actions-title">Quick actions</h2>
                  <p>Common tasks, one click away</p>
                </div>
              </div>
              <Link className="quick-action" to="/patients/new">
                <span className="quick-action-icon" aria-hidden="true">+</span>
                <span><strong>Register a patient</strong><small>Add a new patient record</small></span>
                <span aria-hidden="true">→</span>
              </Link>
              <Link className="quick-action" to="/patients/lookup">
                <span className="quick-action-icon" aria-hidden="true">⌕</span>
                <span><strong>Find a patient</strong><small>Search by ID or name</small></span>
                <span aria-hidden="true">→</span>
              </Link>
              <Link className="quick-action" to="/patients/history">
                <span className="quick-action-icon" aria-hidden="true">↗</span>
                <span><strong>Patient history</strong><small>Review dated care notes</small></span>
                <span aria-hidden="true">→</span>
              </Link>
            </aside>
          </section>
        </>
      ) : (
        <p className="empty-state" role="status">Loading hospital records...</p>
      )}
    </>
  )
}

export default HospitalDashboard
