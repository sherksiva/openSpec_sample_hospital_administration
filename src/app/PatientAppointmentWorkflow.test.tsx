import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { seedDoctors } from '../features/doctors/seedDoctors'
import type { Patient } from '../features/patients/types'
import { loadRecords, RECORDS_STORAGE_KEY, saveRecords } from '../services/recordStore'
import { AppRoutes } from './AppRoutes'
import { RecordsProvider } from './RecordsProvider'

const patient: Patient = {
  id: 'CGH-BOOK-1',
  fullName: 'Taylor Morgan',
  dateOfBirth: '1990-01-15',
  phone: '555-0100',
  doctorId: null,
  createdAt: '2026-12-30T00:00:00.000Z',
  history: [],
}

function savePatientSession() {
  window.localStorage.setItem(RECORDS_STORAGE_KEY, JSON.stringify({
    version: 3,
    doctors: seedDoctors,
    patients: [patient],
    appointments: [],
    session: { role: 'patient', userId: patient.id },
  }))
}

function renderBookingPage() {
  return render(
    <MemoryRouter initialEntries={['/appointments/book']}>
      <RecordsProvider>
        <AppRoutes />
      </RecordsProvider>
    </MemoryRouter>,
  )
}

beforeEach(() => {
  window.localStorage.clear()
  savePatientSession()
})

afterEach(cleanup)

describe('patient appointment booking', () => {
  it('books an open slot for the signed-in patient and removes it from availability', async () => {
    renderBookingPage()

    fireEvent.change(await screen.findByLabelText('Select doctor'), {
      target: { value: seedDoctors[0].id },
    })
    fireEvent.change(screen.getByLabelText('Appointment date'), { target: { value: '2026-12-28' } })
    fireEvent.change(screen.getByLabelText('Message for the doctor (optional)'), {
      target: { value: '  Please discuss my recent symptoms.  ' },
    })
    fireEvent.click(await screen.findByRole('button', { name: 'Book 9:00 AM' }))

    expect(await screen.findByRole('status')).toHaveTextContent('Appointment booked for 9:00 AM IST')
    expect(screen.queryByRole('button', { name: 'Book 9:00 AM' })).not.toBeInTheDocument()
    expect(loadRecords().appointments).toMatchObject([{
      doctorId: seedDoctors[0].id,
      patientId: patient.id,
      date: '2026-12-28',
      startTime: '09:00',
      status: 'booked',
      patientMessage: 'Please discuss my recent symptoms.',
    }])
  })

  it('explains when a selected doctor or date has no available slots', async () => {
    renderBookingPage()

    fireEvent.change(await screen.findByLabelText('Select doctor'), {
      target: { value: seedDoctors[0].id },
    })
    fireEvent.change(screen.getByLabelText('Appointment date'), { target: { value: '2026-12-26' } })
    expect(await screen.findByRole('status')).toHaveTextContent('No appointments are available')

    fireEvent.change(screen.getByLabelText('Select doctor'), {
      target: { value: seedDoctors[2].id },
    })
    fireEvent.change(screen.getByLabelText('Appointment date'), { target: { value: '2026-12-28' } })
    expect(await screen.findByRole('status')).toHaveTextContent('No appointments are available')
  })

  it('shows a patient booking in the selected doctor appointments view', async () => {
    const view = renderBookingPage()

    fireEvent.change(await screen.findByLabelText('Select doctor'), {
      target: { value: seedDoctors[0].id },
    })
    fireEvent.change(screen.getByLabelText('Appointment date'), { target: { value: '2026-12-28' } })
    fireEvent.change(screen.getByLabelText('Message for the doctor (optional)'), {
      target: { value: '  Please discuss my recent symptoms.  ' },
    })
    fireEvent.click(await screen.findByRole('button', { name: 'Book 9:00 AM' }))
    await screen.findByRole('status')

    const records = loadRecords()
    saveRecords({ ...records, session: { role: 'doctor', userId: seedDoctors[0].id } })
    view.unmount()
    render(
      <MemoryRouter initialEntries={['/appointments']}>
        <RecordsProvider>
          <AppRoutes />
        </RecordsProvider>
      </MemoryRouter>,
    )

    const appointment = await screen.findByRole('listitem')
    expect(appointment).toHaveTextContent('Taylor Morgan')
    expect(appointment).toHaveTextContent('28 December 2026 at 9:00 AM IST')
    expect(appointment).toHaveTextContent('Booked')
    expect(appointment).toHaveTextContent('Patient message: Please discuss my recent symptoms.')
  })
})
