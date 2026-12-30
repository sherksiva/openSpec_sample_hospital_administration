import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { Appointment } from '../features/appointments/types'
import type { Patient } from '../features/patients/types'
import { seedDoctors } from '../features/doctors/seedDoctors'
import { RECORDS_STORAGE_KEY } from '../services/recordStore'
import { AppRoutes } from './AppRoutes'
import { RecordsProvider } from './RecordsProvider'

const patients: Patient[] = [
  {
    id: 'CGH-CALENDAR-1',
    fullName: 'Taylor Morgan',
    dateOfBirth: '1990-01-15',
    phone: '555-0100',
    doctorId: null,
    createdAt: '2026-12-30T00:00:00.000Z',
    history: [],
  },
  {
    id: 'CGH-CALENDAR-2',
    fullName: 'Jamie Rivera',
    dateOfBirth: '1984-05-22',
    phone: '555-0101',
    doctorId: null,
    createdAt: '2026-12-30T00:00:00.000Z',
    history: [],
  },
  {
    id: 'CGH-CALENDAR-3',
    fullName: 'Morgan Lee',
    dateOfBirth: '1976-10-11',
    phone: '555-0102',
    doctorId: null,
    createdAt: '2026-12-30T00:00:00.000Z',
    history: [],
  },
]

function currentIndiaDate(): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    day: '2-digit',
    month: '2-digit',
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
  }).formatToParts(new Date()).reduce<Record<string, string>>((result, part) => {
    result[part.type] = part.value
    return result
  }, {})
  return `${parts.year}-${parts.month}-${parts.day}`
}

function weekdayDatesInCurrentMonth(): string[] {
  const [year, month] = currentIndiaDate().split('-').map(Number)
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate()
  return Array.from({ length: lastDay }, (_, index) => {
    const day = index + 1
    return new Date(Date.UTC(year, month - 1, day)).getUTCDay() % 6 === 0
      ? null
      : `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
  }).filter((date): date is string => date !== null)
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

function formatMonth(month: Date): string {
  return month.toLocaleDateString('en-IN', {
    month: 'long',
    timeZone: 'UTC',
    year: 'numeric',
  })
}

function moveMonth(dateValue: string, offset: number): Date {
  const [year, month] = dateValue.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1 + offset, 1))
}

const selectedDate = weekdayDatesInCurrentMonth()[0]
const emptyDate = weekdayDatesInCurrentMonth()[1]
const appointments: Appointment[] = [
  {
    id: 'calendar-booked',
    doctorId: seedDoctors[0].id,
    patientId: patients[0].id,
    date: selectedDate,
    startTime: '11:00',
    status: 'booked',
    patientMessage: 'Please review my test results.',
  },
  {
    id: 'calendar-completed',
    doctorId: seedDoctors[0].id,
    patientId: patients[1].id,
    date: selectedDate,
    startTime: '09:00',
    status: 'completed',
  },
  {
    id: 'calendar-declined',
    doctorId: seedDoctors[0].id,
    patientId: patients[2].id,
    date: selectedDate,
    startTime: '10:00',
    status: 'declined',
    declineMessage: 'Please contact the clinic to reschedule.',
  },
  {
    id: 'calendar-other-doctor',
    doctorId: seedDoctors[1].id,
    patientId: patients[2].id,
    date: selectedDate,
    startTime: '09:30',
    status: 'booked',
  },
]

function saveRecords(session: { role: 'doctor' | 'patient'; userId: string } | null = {
  role: 'doctor',
  userId: seedDoctors[0].id,
}) {
  window.localStorage.setItem(RECORDS_STORAGE_KEY, JSON.stringify({
    version: 4,
    doctors: seedDoctors,
    patients,
    appointments,
    session,
  }))
}

function renderCalendar(path = '/appointments/calendar') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <RecordsProvider>
        <AppRoutes />
      </RecordsProvider>
    </MemoryRouter>,
  )
}

beforeEach(() => {
  window.localStorage.clear()
})

afterEach(cleanup)

describe('doctor appointment calendar', () => {
  it('shows the current IST month and allows unrestricted month navigation for doctors', async () => {
    saveRecords()
    renderCalendar()

    expect(await screen.findByRole('heading', { name: 'Doctor calendar' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Calendar' })).toBeInTheDocument()

    const currentMonth = moveMonth(currentIndiaDate(), 0)
    expect(screen.getByRole('heading', { level: 2, name: formatMonth(currentMonth) }))
      .toBeInTheDocument()
    const currentDate = currentIndiaDate()
    const currentDateCount = selectedDate === currentDate ? '3 appointments' : '0 appointments'
    expect(screen.getByRole('button', {
      name: `${formatDate(currentDate)}, ${currentDateCount}`,
    })).toHaveAttribute('aria-pressed', 'true')

    for (let monthOffset = 1; monthOffset <= 15; monthOffset += 1) {
      fireEvent.click(screen.getByRole('button', { name: 'Next month' }))
    }
    expect(screen.getByRole('heading', {
      level: 2,
      name: formatMonth(moveMonth(currentIndiaDate(), 15)),
    })).toBeInTheDocument()

    for (let monthOffset = 1; monthOffset <= 30; monthOffset += 1) {
      fireEvent.click(screen.getByRole('button', { name: 'Previous month' }))
    }
    expect(screen.getByRole('heading', {
      level: 2,
      name: formatMonth(moveMonth(currentIndiaDate(), -15)),
    })).toBeInTheDocument()
  })

  it('does not expose the doctor calendar to patients or signed-out users', async () => {
    saveRecords({ role: 'patient', userId: patients[0].id })
    renderCalendar()

    expect(await screen.findByRole('heading', { name: 'Book appointments' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Doctor calendar' })).not.toBeInTheDocument()

    cleanup()
    window.localStorage.setItem(RECORDS_STORAGE_KEY, JSON.stringify({
      version: 4,
      doctors: seedDoctors,
      patients,
      appointments,
      session: null,
    }))
    renderCalendar()

    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Doctor calendar' })).not.toBeInTheDocument()
  })

  it('shows selected-date counts and the signed-in doctor’s records in time order', async () => {
    saveRecords()
    renderCalendar()

    const dateName = formatDate(selectedDate)
    const dateButton = await screen.findByRole('button', { name: `${dateName}, 3 appointments` })
    fireEvent.click(dateButton)

    const selectedDay = screen.getByRole('region', { name: `Appointments for ${dateName}` })
    const appointmentItems = within(selectedDay).getAllByRole('listitem')
    expect(appointmentItems).toHaveLength(3)
    expect(appointmentItems[0]).toHaveTextContent('Jamie Rivera')
    expect(appointmentItems[0]).toHaveTextContent('9:00 AM IST')
    expect(appointmentItems[0]).toHaveTextContent('Completed')
    expect(appointmentItems[1]).toHaveTextContent('Morgan Lee')
    expect(appointmentItems[1]).toHaveTextContent('10:00 AM IST')
    expect(appointmentItems[1]).toHaveTextContent('Declined')
    expect(appointmentItems[1]).toHaveTextContent('Please contact the clinic to reschedule.')
    expect(appointmentItems[2]).toHaveTextContent('Taylor Morgan')
    expect(appointmentItems[2]).toHaveTextContent('11:00 AM IST')
    expect(appointmentItems[2]).toHaveTextContent('Booked')
    expect(appointmentItems[2]).toHaveTextContent('Please review my test results.')
    expect(within(selectedDay).queryByText('Morgan Lee', { exact: true })).toBeInTheDocument()
  })

  it('shows an empty state when a date has no appointments', async () => {
    saveRecords()
    renderCalendar()

    const dateName = formatDate(emptyDate)
    fireEvent.click(await screen.findByRole('button', { name: `${dateName}, 0 appointments` }))

    expect(screen.getByRole('region', { name: `Appointments for ${dateName}` }))
      .toHaveTextContent('No appointments for this date.')
  })
})
