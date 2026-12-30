import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { seedDoctors } from '../features/doctors/seedDoctors'
import type { Appointment } from '../features/appointments/types'
import type { Patient } from '../features/patients/types'
import { RECORDS_STORAGE_KEY } from '../services/recordStore'
import { AppRoutes } from './AppRoutes'
import { RecordsProvider } from './RecordsProvider'

const patients: Patient[] = [
  {
    id: 'CGH-MINE-1',
    fullName: 'Taylor Morgan',
    dateOfBirth: '1990-01-15',
    phone: '555-0100',
    doctorId: null,
    createdAt: '2026-12-30T00:00:00.000Z',
    history: [],
  },
  {
    id: 'CGH-MINE-2',
    fullName: 'Jordan Lee',
    dateOfBirth: '1984-05-22',
    phone: '555-0101',
    doctorId: null,
    createdAt: '2026-12-30T00:00:00.000Z',
    history: [],
  },
]

const appointments: Appointment[] = [
  {
    id: 'mine-declined',
    doctorId: seedDoctors[0].id,
    patientId: patients[0].id,
    date: '2026-12-29',
    startTime: '10:00',
    status: 'declined',
    patientMessage: 'Discuss ongoing symptoms.',
    declineMessage: 'Please call the clinic to arrange a new time.',
  },
  {
    id: 'mine-booked',
    doctorId: seedDoctors[1].id,
    patientId: patients[0].id,
    date: '2026-12-28',
    startTime: '09:00',
    status: 'booked',
  },
  {
    id: 'mine-second-declined',
    doctorId: seedDoctors[1].id,
    patientId: patients[0].id,
    date: '2026-12-30',
    startTime: '11:00',
    status: 'declined',
    declineMessage: 'Please reschedule this visit.',
  },
  {
    id: 'other-patient',
    doctorId: seedDoctors[0].id,
    patientId: patients[1].id,
    date: '2026-12-28',
    startTime: '09:30',
    status: 'declined',
    declineMessage: 'This message belongs to another patient.',
  },
]

function renderMyAppointments(patientId = patients[0].id, reload = false) {
  if (!reload) {
    window.localStorage.setItem(RECORDS_STORAGE_KEY, JSON.stringify({
      version: 4,
      doctors: seedDoctors,
      patients,
      appointments,
      session: { role: 'patient', userId: patientId },
    }))
  }

  return render(
    <MemoryRouter initialEntries={['/appointments/mine']}>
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

describe('patient appointment updates', () => {
  it('shows only this patient’s appointments with status and decline message', async () => {
    renderMyAppointments()

    expect(await screen.findByRole('heading', { name: 'My appointments' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'My appointments' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: seedDoctors[0].name })).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { name: seedDoctors[1].name })).toHaveLength(2)
    const appointmentHistory = screen.getByRole('region', { name: 'My appointments' })
    expect(within(appointmentHistory).getByText('Please call the clinic to arrange a new time.')).toBeInTheDocument()
    expect(within(appointmentHistory).getByText('Please reschedule this visit.')).toBeInTheDocument()
    expect(screen.queryByText('This message belongs to another patient.')).not.toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'My appointments' }).querySelectorAll('li'))
      .toHaveLength(3)
    expect(within(appointmentHistory).getAllByText('Declined')).toHaveLength(2)
    expect(screen.getByText('Booked')).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Unacknowledged appointment declines' }))
      .toHaveTextContent(seedDoctors[0].name)
    expect(screen.getByRole('status', { name: '2 unacknowledged declined appointments' }))
      .toHaveTextContent('2')
  })

  it('keeps unacknowledged alerts visible after the app reloads', async () => {
    const firstRender = renderMyAppointments()

    expect(await screen.findByRole('region', { name: 'Unacknowledged appointment declines' }))
      .toHaveTextContent('Please call the clinic to arrange a new time.')
    firstRender.unmount()
    renderMyAppointments(patients[0].id, true)

    expect(await screen.findByRole('region', { name: 'Unacknowledged appointment declines' }))
      .toHaveTextContent('Please call the clinic to arrange a new time.')
    expect(screen.getByRole('status', { name: '2 unacknowledged declined appointments' }))
      .toHaveTextContent('2')
  })

  it('shows only alerts belonging to the signed-in patient', async () => {
    renderMyAppointments(patients[1].id)

    expect(await screen.findByRole('region', { name: 'Unacknowledged appointment declines' }))
      .toHaveTextContent('This message belongs to another patient.')
    expect(screen.queryByText('Please call the clinic to arrange a new time.')).not.toBeInTheDocument()
    expect(screen.getByRole('status', { name: '1 unacknowledged declined appointments' }))
      .toHaveTextContent('1')
  })

  it('acknowledges one decline, decrements the badge, and retains history after reload', async () => {
    const firstRender = renderMyAppointments()

    expect(await screen.findByRole('status', { name: '2 unacknowledged declined appointments' }))
      .toHaveTextContent('2')
    fireEvent.click(screen.getAllByRole('button', { name: /Acknowledge declined appointment/ })[0])

    expect(screen.getByRole('status', { name: '1 unacknowledged declined appointments' }))
      .toHaveTextContent('1')
    expect(screen.getAllByRole('button', { name: /Acknowledge declined appointment/ })).toHaveLength(1)
    expect(screen.getByRole('heading', { name: 'My appointments' })).toBeInTheDocument()
    const appointmentHistory = screen.getByRole('region', { name: 'My appointments' })
    expect(within(appointmentHistory).getAllByText('Declined')).toHaveLength(2)
    expect(within(appointmentHistory).getByText('Please call the clinic to arrange a new time.'))
      .toBeInTheDocument()

    const savedRecords = JSON.parse(window.localStorage.getItem(RECORDS_STORAGE_KEY) ?? '{}')
    expect(savedRecords.appointments.find((appointment: Appointment) => appointment.id === 'mine-declined'))
      .toHaveProperty('declineAcknowledgedAt')
    firstRender.unmount()
    renderMyAppointments(patients[0].id, true)

    expect(await screen.findByRole('status', { name: '1 unacknowledged declined appointments' }))
      .toHaveTextContent('1')
    expect(within(screen.getByRole('region', { name: 'My appointments' }))
      .getByText('Please call the clinic to arrange a new time.')).toBeInTheDocument()
  })

  it('shows an empty state when the patient has no appointments', async () => {
    window.localStorage.setItem(RECORDS_STORAGE_KEY, JSON.stringify({
      version: 4,
      doctors: seedDoctors,
      patients,
      appointments: [],
      session: { role: 'patient', userId: patients[0].id },
    }))
    render(
      <MemoryRouter initialEntries={['/appointments/mine']}>
        <RecordsProvider>
          <AppRoutes />
        </RecordsProvider>
      </MemoryRouter>,
    )

    expect(await screen.findByText('You have no appointments yet.')).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})
