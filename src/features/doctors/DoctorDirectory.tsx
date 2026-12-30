import { Link } from 'react-router-dom'
import { useRecords } from '../../app/useRecords'
import PageHeading from '../../components/PageHeading'

function DoctorDirectory() {
  const { records, updateRecords } = useRecords()
  const doctors = records?.doctors ?? []

  function toggleAvailability(doctorId: string) {
    updateRecords((current) => ({
      ...current,
      doctors: current.doctors.map((doctor) => (
        doctor.id === doctorId
          ? {
              ...doctor,
              availability: doctor.availability === 'available' ? 'unavailable' : 'available',
            }
          : doctor
      )),
    }))
  }

  return (
    <>
      <PageHeading
        description="View the doctors on the care team and update their current availability."
        eyebrow="Care team"
        title="Doctor directory"
      />
      <section className="content-section" aria-labelledby="doctor-list-title">
        <div className="section-toolbar">
          <div>
            <h2 id="doctor-list-title">Your care team</h2>
            <p>{doctors.length} doctors in the directory</p>
          </div>
          <Link className="button button-primary" to="/doctors/new">Add a doctor</Link>
        </div>
        {records ? (
          doctors.length ? (
            <div className="doctor-grid">
              {doctors.map((doctor) => (
                <article className="doctor-card" key={doctor.id}>
                  <div className="doctor-card-top">
                    <span className="doctor-avatar" aria-hidden="true">
                      {doctor.name.replace(/^Dr\.\s*/, '').split(' ').map((part) => part[0]).join('').slice(0, 2)}
                    </span>
                    <span className={`status-pill status-${doctor.availability}`}>
                      {doctor.availability === 'available' ? 'Available' : 'Unavailable'}
                    </span>
                  </div>
                  <h3>{doctor.name}</h3>
                  <p className="doctor-specialty">{doctor.specialty}</p>
                  <button
                    className="button button-subtle"
                    onClick={() => toggleAvailability(doctor.id)}
                    type="button"
                  >
                    Mark {doctor.availability === 'available' ? 'unavailable' : 'available'}
                  </button>
                </article>
              ))}
            </div>
          ) : (
            <p className="empty-state">No doctors are in the directory yet.</p>
          )
        ) : (
          <p className="empty-state" role="status">Loading the doctor directory...</p>
        )}
      </section>
    </>
  )
}

export default DoctorDirectory
