import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useRecords } from '../app/useRecords'
import { Field, Form, Textarea } from '../components/FormControls'
import PageHeading from '../components/PageHeading'
import { getValidDemoSession } from '../services/demoSession'
import { completeAppointment, declineAppointment } from '../services/appointments'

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

function DoctorAppointmentsPage() {
  const { records, updateRecords } = useRecords()
  const session = records ? getValidDemoSession(records) : null
  const [decliningAppointmentId, setDecliningAppointmentId] = useState<string | null>(null)
  const [declineMessage, setDeclineMessage] = useState('')
  const [actionError, setActionError] = useState('')
  if (!session || session.role !== 'doctor') return <Navigate replace to="/login" />
  const doctorId = session.userId

  const appointments = (records?.appointments ?? [])
    .filter((appointment) => appointment.doctorId === doctorId)
    .slice()
    .sort((left, right) => (
      left.date.localeCompare(right.date) || left.startTime.localeCompare(right.startTime)
    ))

  function markCompleted(appointmentId: string) {
    updateRecords((current) => completeAppointment(current, appointmentId, doctorId))
  }

  function handleDecline(appointmentId: string) {
    setActionError('')
    let changed = false
    const saved = updateRecords((current) => {
      const updated = declineAppointment(current, appointmentId, doctorId, declineMessage)
      changed = updated !== current
      return updated
    })
    if (saved && changed) {
      setDecliningAppointmentId(null)
      setDeclineMessage('')
    } else if (saved) {
      setActionError('This appointment can no longer be declined.')
    } else {
      setActionError('The decline could not be saved. Check the storage alert above and try again.')
    }
  }

  return (
    <>
      <PageHeading
        description="Review your booked visits and keep completed appointments in this list."
        eyebrow="Doctor workspace"
        title="Appointments"
      />
      <section className="content-section" aria-label="Doctor appointments">
        <p className="appointment-time-note">All appointment times are India Standard Time (IST).</p>
        {appointments.length ? (
          <ul className="appointment-list">
            {appointments.map((appointment) => {
              const patient = records?.patients.find((candidate) => candidate.id === appointment.patientId)
              if (!patient) return null
              return (
                <li className="appointment-card" key={appointment.id}>
                  <div className="appointment-card-heading">
                    <div>
                      <h2>{patient.fullName}</h2>
                      <p>{formatDate(appointment.date)} at {formatTime(appointment.startTime)} IST</p>
                      {appointment.patientMessage && (
                        <p className="appointment-message">
                          <strong>Patient message:</strong> {appointment.patientMessage}
                        </p>
                      )}
                    </div>
                    <span className={`appointment-status appointment-status-${appointment.status}`}>
                      {appointment.status === 'booked'
                        ? 'Booked'
                        : appointment.status === 'completed' ? 'Completed' : 'Declined'}
                    </span>
                  </div>
                  {appointment.status === 'booked' && (
                    <>
                      <div className="appointment-card-actions">
                        <button
                          className="button button-primary"
                          onClick={() => markCompleted(appointment.id)}
                          type="button"
                        >
                          Mark completed
                        </button>
                        <button
                          className="button button-secondary"
                          onClick={() => {
                            setDecliningAppointmentId(appointment.id)
                            setDeclineMessage('')
                            setActionError('')
                          }}
                          type="button"
                        >
                          Decline appointment
                        </button>
                      </div>
                      {decliningAppointmentId === appointment.id && (
                        <Form
                          className="appointment-decline-form"
                          onSubmit={(event) => {
                            event.preventDefault()
                            handleDecline(appointment.id)
                          }}
                        >
                          <Field label="Message to patient (optional)">
                            <Textarea
                              onChange={(event) => setDeclineMessage(event.target.value)}
                              value={declineMessage}
                            />
                          </Field>
                          {actionError && <p className="form-error" role="alert">{actionError}</p>}
                          <div className="appointment-card-actions">
                            <button className="button button-primary" type="submit">Confirm decline</button>
                            <button
                              className="button button-secondary"
                              onClick={() => {
                                setDecliningAppointmentId(null)
                                setDeclineMessage('')
                                setActionError('')
                              }}
                              type="button"
                            >
                              Cancel
                            </button>
                          </div>
                        </Form>
                      )}
                    </>
                  )}
                  {appointment.status === 'declined' && appointment.declineMessage && (
                    <p className="appointment-message">
                      <strong>Message to patient:</strong> {appointment.declineMessage}
                    </p>
                  )}
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="empty-state">You have no appointments.</p>
        )}
      </section>
    </>
  )
}

export default DoctorAppointmentsPage
