import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import type { Appointment } from '../features/appointments/types'
import { useRecords } from '../app/useRecords'
import PageHeading from '../components/PageHeading'
import { getValidDemoSession } from '../services/demoSession'

const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

function getTodayInIndia(): string {
  const dateParts = new Intl.DateTimeFormat('en-CA', {
    day: '2-digit',
    month: '2-digit',
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
  }).formatToParts(new Date()).reduce<Record<string, string>>((parts, part) => {
    parts[part.type] = part.value
    return parts
  }, {})
  if (!dateParts.year || !dateParts.month || !dateParts.day) {
    throw new Error('The current India Standard Time date could not be determined.')
  }
  return `${dateParts.year}-${dateParts.month}-${dateParts.day}`
}

function dateKey(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function monthStartForDate(date: string): Date {
  const [year, month] = date.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, 1))
}

function getCalendarDates(month: Date): Array<string | null> {
  const year = month.getUTCFullYear()
  const monthIndex = month.getUTCMonth()
  const dayCount = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate()
  const firstDayOffset = (new Date(Date.UTC(year, monthIndex, 1)).getUTCDay() + 6) % 7
  const cellCount = Math.ceil((firstDayOffset + dayCount) / 7) * 7

  return Array.from({ length: cellCount }, (_, index) => {
    const day = index - firstDayOffset + 1
    return day < 1 || day > dayCount ? null : dateKey(year, monthIndex + 1, day)
  })
}

function formatMonth(month: Date): string {
  return month.toLocaleDateString('en-IN', {
    month: 'long',
    timeZone: 'UTC',
    year: 'numeric',
  })
}

function formatDate(dateValue: string): string {
  const [year, month, day] = dateValue.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
    year: 'numeric',
  })
}

function formatTime(startTime: string): string {
  const [hourText, minute] = startTime.split(':')
  const hour = Number(hourText)
  return `${hour % 12 || 12}:${minute} ${hour < 12 ? 'AM' : 'PM'}`
}

function statusLabel(status: Appointment['status']): string {
  if (status === 'completed') return 'Completed'
  if (status === 'declined') return 'Declined'
  return 'Booked'
}

function DoctorCalendarPage() {
  const { records } = useRecords()
  const session = records ? getValidDemoSession(records) : null
  const [today] = useState(getTodayInIndia)
  const [displayedMonth, setDisplayedMonth] = useState(() => monthStartForDate(today))
  const [selectedDate, setSelectedDate] = useState(today)

  if (!session || session.role !== 'doctor') return <Navigate replace to="/login" />

  const doctorAppointments = (records?.appointments ?? [])
    .filter((appointment) => appointment.doctorId === session.userId)
  const appointmentCounts = new Map<string, number>()
  for (const appointment of doctorAppointments) {
    appointmentCounts.set(appointment.date, (appointmentCounts.get(appointment.date) ?? 0) + 1)
  }
  const calendarDates = getCalendarDates(displayedMonth)
  const selectedAppointments = doctorAppointments
    .filter((appointment) => appointment.date === selectedDate)
    .slice()
    .sort((left, right) => left.startTime.localeCompare(right.startTime))

  function changeMonth(offset: number) {
    const nextMonth = new Date(Date.UTC(
      displayedMonth.getUTCFullYear(),
      displayedMonth.getUTCMonth() + offset,
      1,
    ))
    setDisplayedMonth(nextMonth)
    setSelectedDate(dateKey(nextMonth.getUTCFullYear(), nextMonth.getUTCMonth() + 1, 1))
  }

  return (
    <>
      <PageHeading
        description="Browse your appointments by date. Select a calendar day to view its records."
        eyebrow="Doctor workspace"
        title="Doctor calendar"
      />
      <section className="content-section doctor-calendar" aria-label="Doctor appointment calendar">
        <p className="appointment-time-note">All appointment times are India Standard Time (IST).</p>
        <div className="calendar-toolbar">
          <button
            className="button button-secondary"
            onClick={() => changeMonth(-1)}
            type="button"
          >
            Previous month
          </button>
          <h2>{formatMonth(displayedMonth)}</h2>
          <button
            className="button button-secondary"
            onClick={() => changeMonth(1)}
            type="button"
          >
            Next month
          </button>
        </div>
        <div className="calendar-grid" role="grid" aria-label={`${formatMonth(displayedMonth)} appointments`}>
          <div className="calendar-week" role="row">
            {WEEKDAYS.map((weekday) => (
              <div className="calendar-weekday" key={weekday} role="columnheader" aria-label={weekday}>
                {weekday.slice(0, 3)}
              </div>
            ))}
          </div>
          {Array.from(
            { length: calendarDates.length / 7 },
            (_, weekIndex) => (
              <div className="calendar-week" key={weekIndex} role="row">
                {calendarDates
                  .slice(weekIndex * 7, (weekIndex + 1) * 7)
                  .map((date, dayIndex) => {
                    if (!date) {
                      return <div className="calendar-cell calendar-cell-empty" key={`empty-${weekIndex}-${dayIndex}`} role="gridcell" />
                    }
                    const count = appointmentCounts.get(date) ?? 0
                    const day = Number(date.slice(-2))
                    return (
                      <div className="calendar-cell" key={date} role="gridcell">
                        <button
                          aria-label={`${formatDate(date)}, ${count} ${count === 1 ? 'appointment' : 'appointments'}`}
                          aria-pressed={selectedDate === date}
                          className={`calendar-day${selectedDate === date ? ' calendar-day-selected' : ''}${count ? ' calendar-day-has-appointments' : ''}`}
                          onClick={() => setSelectedDate(date)}
                          type="button"
                        >
                          <span>{day}</span>
                          {count > 0 && <span className="calendar-day-count" aria-hidden="true">{count}</span>}
                        </button>
                      </div>
                    )
                  })}
              </div>
            ),
          )}
        </div>
      </section>
      <section
        className="content-section"
        aria-label={`Appointments for ${formatDate(selectedDate)}`}
      >
        <div className="calendar-day-heading">
          <h2>{formatDate(selectedDate)}</h2>
          <p>{selectedAppointments.length} {selectedAppointments.length === 1 ? 'appointment' : 'appointments'}</p>
        </div>
        {selectedAppointments.length > 0 ? (
          <ul className="appointment-list">
            {selectedAppointments.map((appointment) => {
              const patient = records?.patients.find((candidate) => candidate.id === appointment.patientId)
              if (!patient) return null
              return (
                <li className="appointment-card" key={appointment.id}>
                  <div className="appointment-card-heading">
                    <div>
                      <h2>{patient.fullName}</h2>
                      <p>{formatDate(appointment.date)} at {formatTime(appointment.startTime)} IST</p>
                    </div>
                    <span className={`appointment-status appointment-status-${appointment.status}`}>
                      {statusLabel(appointment.status)}
                    </span>
                  </div>
                  {appointment.patientMessage && (
                    <p className="appointment-message">
                      <strong>Patient message:</strong> {appointment.patientMessage}
                    </p>
                  )}
                  {appointment.declineMessage && (
                    <p className="appointment-message">
                      <strong>Message to patient:</strong> {appointment.declineMessage}
                    </p>
                  )}
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="empty-state">No appointments for this date.</p>
        )}
      </section>
    </>
  )
}

export default DoctorCalendarPage
