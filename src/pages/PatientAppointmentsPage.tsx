import { Navigate } from 'react-router-dom'
import { useRecords } from '../app/useRecords'
import PageHeading from '../components/PageHeading'
import { getValidDemoSession } from '../services/demoSession'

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

function PatientAppointmentsPage() {
  const { records } = useRecords()
  const session = records ? getValidDemoSession(records) : null
  if (!session || session.role !== 'patient') return <Navigate replace to="/login" />

  const appointments = (records?.appointments ?? [])
    .filter((appointment) => appointment.patientId === session.userId)
    .slice()
    .sort((left, right) => (
      left.date.localeCompare(right.date) || left.startTime.localeCompare(right.startTime)
    ))

  return (
    <>
      <PageHeading
        description="Review your booked, completed, and declined appointments."
        eyebrow="Patient workspace"
        title="My appointments"
      />
      <section className="content-section" aria-label="My appointments">
        <p className="appointment-time-note">
          Appointment updates are shown here in this local demo. All times are India Standard Time (IST).
        </p>
        {appointments.length ? (
          <ul className="appointment-list">
            {appointments.map((appointment) => {
              const doctor = records?.doctors.find((candidate) => candidate.id === appointment.doctorId)
              if (!doctor) return null
              return (
                <li className="appointment-card" key={appointment.id}>
                  <div className="appointment-card-heading">
                    <div>
                      <h2>{doctor.name}</h2>
                      <p>{formatDate(appointment.date)} at {formatTime(appointment.startTime)} IST</p>
                    </div>
                    <span className={`appointment-status appointment-status-${appointment.status}`}>
                      {appointment.status === 'booked'
                        ? 'Booked'
                        : appointment.status === 'completed' ? 'Completed' : 'Declined'}
                    </span>
                  </div>
                  {appointment.status === 'declined' && appointment.declineMessage && (
                    <p className="appointment-message">
                      <strong>Message from the doctor:</strong> {appointment.declineMessage}
                    </p>
                  )}
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="empty-state">You have no appointments yet.</p>
        )}
      </section>
    </>
  )
}

export default PatientAppointmentsPage
