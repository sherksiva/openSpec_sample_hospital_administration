import { useMemo, useState } from 'react'
import { useRecords } from '../app/useRecords'
import { Field, Input, Select, Textarea } from '../components/FormControls'
import PageHeading from '../components/PageHeading'
import { getValidDemoSession } from '../services/demoSession'
import { bookAppointment, getOpenAppointmentSlots } from '../services/appointments'

function formatTime(startTime: string) {
  const [hourText, minute] = startTime.split(':')
  const hour = Number(hourText)
  const displayHour = hour % 12 || 12
  return `${displayHour}:${minute} ${hour < 12 ? 'AM' : 'PM'}`
}

function PatientAppointmentBookingPage() {
  const { records, updateRecords } = useRecords()
  const session = records ? getValidDemoSession(records) : null
  const [doctorId, setDoctorId] = useState('')
  const [date, setDate] = useState('')
  const [patientMessage, setPatientMessage] = useState('')
  const [feedback, setFeedback] = useState('')
  const [error, setError] = useState('')
  const doctor = records?.doctors.find((candidate) => candidate.id === doctorId)
  const openSlots = useMemo(
    () => doctor && records ? getOpenAppointmentSlots(date, doctor, records.appointments) : [],
    [date, doctor, records],
  )

  function handleBooking(startTime: string) {
    if (!session || session.role !== 'patient') return
    setFeedback('')
    setError('')
    try {
      const saved = updateRecords((current) => (
        bookAppointment(current, session.userId, doctorId, date, startTime, patientMessage)
      ))
      if (saved) {
        setFeedback(`Appointment booked for ${formatTime(startTime)} IST.`)
      } else {
        setError('The appointment could not be saved. Check the storage alert above and try again.')
      }
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'The appointment could not be booked.')
    }
  }

  return (
    <>
      <PageHeading
        description="Choose a doctor and weekday to view open appointment times."
        eyebrow="Patient appointments"
        title="Book appointments"
      />
      <section className="content-section form-panel" aria-label="Book an appointment">
        <p className="appointment-time-note">All appointment times are India Standard Time (IST).</p>
        <div className="record-form">
          <Field label="Select doctor">
            <Select
              onChange={(event) => {
                setDoctorId(event.target.value)
                setFeedback('')
                setError('')
              }}
              value={doctorId}
            >
              <option value="">Choose a doctor</option>
              {records?.doctors.map((candidate) => (
                <option key={candidate.id} value={candidate.id}>
                  {candidate.name} — {candidate.specialty}
                  {candidate.availability === 'unavailable' ? ' (Unavailable)' : ''}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Message for the doctor (optional)">
            <Textarea
              onChange={(event) => setPatientMessage(event.target.value)}
              value={patientMessage}
            />
          </Field>
          <Field label="Appointment date">
            <Input onChange={(event) => {
              setDate(event.target.value)
              setFeedback('')
              setError('')
            }} type="date" value={date} />
          </Field>
        </div>
        {feedback && <p className="appointment-feedback" role="status">{feedback}</p>}
        {error && <p className="form-error" role="alert">{error}</p>}
        {doctorId && date && (
          doctor ? (
            openSlots.length ? (
              <section className="appointment-slot-section" aria-label="Available appointment times">
                <h2>Available times</h2>
                <div className="appointment-slot-grid">
                  {openSlots.map((startTime) => (
                    <button
                      className="button button-secondary"
                      key={startTime}
                      onClick={() => handleBooking(startTime)}
                      type="button"
                    >
                      Book {formatTime(startTime)}
                    </button>
                  ))}
                </div>
              </section>
            ) : (
              <p className="empty-state" role="status">
                No appointments are available for this doctor on the selected date.
              </p>
            )
          ) : (
            <p className="empty-state" role="status">The selected doctor is no longer in the directory.</p>
          )
        )}
      </section>
    </>
  )
}

export default PatientAppointmentBookingPage
