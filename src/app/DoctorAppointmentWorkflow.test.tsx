import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { seedDoctors } from '../features/doctors/seedDoctors'
import type { Patient } from '../features/patients/types'
import type { Appointment } from '../features/appointments/types'
import { RECORDS_STORAGE_KEY } from '../services/recordStore'
import { AppRoutes } from './AppRoutes'
import { RecordsProvider } from './RecordsProvider'

const patients: Patient[] = [
  {
    id: 'CGH-DOCTOR-1',
    fullName: 'Taylor Morgan',
    dateOfBirth: '1990-01-15',
    phone: '555-0100',
    doctorId: null,
    createdAt: '2026-12-30T00:00:00.000Z',
    history: [],
  },
  {
    id: 'CGH-DOCTOR-2',
    fullName: 'Jamie Rivera',
    dateOfBirth: '1984-05-22',
    phone: '555-0101',
    doctorId: null,
    createdAt: '2026-12-30T00:00:00.000Z',
    history: [],
  },
  {
    id: 'CGH-DOCTOR-3',
    fullName: 'Morgan Lee',
    dateOfBirth: '1976-10-11',
    phone: '555-0102',
    doctorId: null,
    createdAt: '2026-12-30T00:00:00.000Z',
    history: [],
  },
]

const appointments: Appointment[] = [
  { id: 'late', doctorId: seedDoctors[0].id, patientId: patients[0].id, date: '2026-12-29', startTime: '10:00', status: 'booked' },
  { id: 'other-doctor', doctorId: seedDoctors[1].id, patientId: patients[2].id, date: '2026-12-28', startTime: '09:30', status: 'booked' },
  { id: 'early', doctorId: seedDoctors[0].id, patientId: patients[1].id, date: '2026-12-28', startTime: '09:00', status: 'booked' },
]

function saveDoctorRecords(savedAppointments = appointments) {
  window.localStorage.setItem(RECORDS_STORAGE_KEY, JSON.stringify({
    version: 3,
    doctors: seedDoctors,
    patients,
    appointments: savedAppointments,
    session: { role: 'doctor', userId: seedDoctors[0].id },
  }))
}

function renderAppointments() {
  return render(
    <MemoryRouter initialEntries={['/appointments']}>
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

describe('doctor appointment workflow', () => {
  it('shows only the signed-in doctor appointments in date and time order', async () => {
    saveDoctorRecords()
    renderAppointments()

    expect(await screen.findByRole('heading', { name: 'Appointments' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Taylor Morgan' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Jamie Rivera' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Morgan Lee' })).not.toBeInTheDocument()
    const appointmentItems = screen.getAllByRole('listitem')
    expect(appointmentItems).toHaveLength(2)
    expect(appointmentItems[0]).toHaveTextContent('28 December 2026 at 9:00 AM IST')
    expect(appointmentItems[1]).toHaveTextContent('29 December 2026 at 10:00 AM IST')
    expect(screen.getAllByText('Booked')).toHaveLength(2)
  })

  it('marks a booked appointment completed and keeps it in the list', async () => {
    saveDoctorRecords([appointments[2]])
    renderAppointments()

    const item = (await screen.findAllByRole('listitem'))[0]
    fireEvent.click(within(item).getByRole('button', { name: 'Mark completed' }))

    expect(await within(item).findByText('Completed')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Jamie Rivera' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Mark completed' })).not.toBeInTheDocument()
  })

  it('lets the assigned doctor decline with an optional patient message', async () => {
    saveDoctorRecords([appointments[2]])
    renderAppointments()

    const item = (await screen.findAllByRole('listitem'))[0]
    fireEvent.click(within(item).getByRole('button', { name: 'Decline appointment' }))
    fireEvent.change(within(item).getByLabelText('Message to patient (optional)'), {
      target: { value: 'Please contact the clinic to reschedule.' },
    })
    fireEvent.click(within(item).getByRole('button', { name: 'Confirm decline' }))

    expect(await within(item).findByText('Declined')).toBeInTheDocument()
    expect(item).toHaveTextContent('Message to patient: Please contact the clinic to reschedule.')
    expect(JSON.parse(window.localStorage.getItem(RECORDS_STORAGE_KEY) ?? '{}').appointments[0])
      .toMatchObject({ status: 'declined', declineMessage: 'Please contact the clinic to reschedule.' })
    expect(within(item).queryByRole('button', { name: 'Mark completed' })).not.toBeInTheDocument()
  })

  it('lets the assigned doctor decline without a message', async () => {
    saveDoctorRecords([appointments[2]])
    renderAppointments()

    const item = (await screen.findAllByRole('listitem'))[0]
    fireEvent.click(within(item).getByRole('button', { name: 'Decline appointment' }))
    fireEvent.click(within(item).getByRole('button', { name: 'Confirm decline' }))

    expect(await within(item).findByText('Declined')).toBeInTheDocument()
    expect(item).not.toHaveTextContent('Message to patient:')
    expect(JSON.parse(window.localStorage.getItem(RECORDS_STORAGE_KEY) ?? '{}').appointments[0])
      .toMatchObject({ status: 'declined' })
    expect(JSON.parse(window.localStorage.getItem(RECORDS_STORAGE_KEY) ?? '{}').appointments[0].declineMessage)
      .toBeUndefined()
  })

  it('shows an empty state when the doctor has no appointments', async () => {
    saveDoctorRecords([])
    renderAppointments()

    expect(await screen.findByText('You have no appointments.')).toBeInTheDocument()
  })
})
