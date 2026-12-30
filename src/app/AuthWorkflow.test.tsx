import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { seedDoctors } from '../features/doctors/seedDoctors'
import type { Patient } from '../features/patients/types'
import { loadRecords, RECORDS_STORAGE_KEY } from '../services/recordStore'
import { signInDemoUser } from '../services/demoSession'
import { AppRoutes } from './AppRoutes'
import { RecordsProvider } from './RecordsProvider'

const patient: Patient = {
  id: 'CGH-AUTH-1',
  fullName: 'Taylor Morgan',
  dateOfBirth: '1990-01-15',
  phone: '555-0100',
  doctorId: null,
  createdAt: '2026-12-30T00:00:00.000Z',
  history: [],
}

function saveRecords(session: { role: 'doctor' | 'patient'; userId: string } | null = null) {
  window.localStorage.setItem(RECORDS_STORAGE_KEY, JSON.stringify({
    version: 3,
    doctors: seedDoctors,
    patients: [patient],
    appointments: [],
    session,
  }))
}

function renderAt(path: string) {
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

describe('demo sign-in and protected routes', () => {
  it('signs in as a doctor selected from the current doctor directory', async () => {
    renderAt('/login')

    expect(await screen.findByRole('note'))
      .toHaveTextContent('does not verify credentials')
    expect(screen.getByRole('link', { name: 'Sign in' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Appointments' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Book appointments' })).not.toBeInTheDocument()
    fireEvent.change(await screen.findByLabelText('Doctor account'), { target: { value: seedDoctors[0].id } })
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByRole('heading', { name: 'Appointments' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Appointments' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Book appointments' })).not.toBeInTheDocument()
    expect(JSON.parse(window.localStorage.getItem(RECORDS_STORAGE_KEY) ?? '{}').session)
      .toEqual({ role: 'doctor', userId: seedDoctors[0].id })
  })

  it('signs in as a patient selected from registered patients', async () => {
    saveRecords()
    renderAt('/login')

    fireEvent.change(await screen.findByLabelText('Account type'), { target: { value: 'patient' } })
    fireEvent.change(screen.getByLabelText('Patient account'), { target: { value: patient.id } })
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByRole('heading', { name: 'Book appointments' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Book appointments' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Appointments' })).not.toBeInTheDocument()
  })

  it('redirects signed-out users from protected appointment routes to sign-in', async () => {
    renderAt('/appointments')

    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
  })

  it('does not restore a session whose identity is missing from current records', async () => {
    saveRecords({ role: 'patient', userId: 'removed-patient' })
    renderAt('/appointments/book')

    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
  })

  it('rejects sign-in when the selected identity is not in the current records', () => {
    saveRecords()
    const records = loadRecords()

    expect(() => signInDemoUser(records, 'doctor', 'removed-doctor'))
      .toThrow('exists in the current hospital records')
    expect(() => signInDemoUser(records, 'patient', 'removed-patient'))
      .toThrow('exists in the current hospital records')
  })

  it('redirects a signed-in doctor away from the patient booking route', async () => {
    saveRecords({ role: 'doctor', userId: seedDoctors[0].id })
    renderAt('/appointments/book')

    expect(await screen.findByRole('heading', { name: 'Appointments' })).toBeInTheDocument()
  })

  it('restores a valid session and lets the user sign out', async () => {
    saveRecords({ role: 'doctor', userId: seedDoctors[0].id })
    renderAt('/login')

    expect(await screen.findByRole('heading', { name: 'Appointments' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }))
    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
    expect(JSON.parse(window.localStorage.getItem(RECORDS_STORAGE_KEY) ?? '{}').session).toBeNull()
  })
})
