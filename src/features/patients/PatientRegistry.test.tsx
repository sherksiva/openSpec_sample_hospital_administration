import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AppRoutes } from '../../app/AppRoutes'
import { RecordsProvider } from '../../app/RecordsProvider'
import { loadRecords, RECORDS_STORAGE_KEY, saveRecords } from '../../services/recordStore'
import { createPatientId } from '../../services/ids'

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

describe('patient registry', () => {
  it('validates required fields and registers a patient with a unique ID', async () => {
    renderAt('/patients/new')

    fireEvent.click(await screen.findByRole('button', { name: 'Register patient' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Enter the patient name, date of birth')

    fireEvent.change(screen.getByLabelText('Patient name'), { target: { value: 'Sam Rivera' } })
    fireEvent.change(screen.getByLabelText('Date of birth'), { target: { value: '1993-07-14' } })
    fireEvent.change(screen.getByLabelText('Contact number'), { target: { value: '555-0182' } })
    fireEvent.click(screen.getByRole('button', { name: 'Register patient' }))

    const successMessage = await screen.findByRole('status')
    expect(successMessage).toHaveTextContent('Patient registered')
    expect(successMessage).toHaveTextContent(/^Patient registered\. New patient ID: CGH-/)
    const savedRecords = JSON.parse(window.localStorage.getItem(RECORDS_STORAGE_KEY) ?? '{}')
    expect(savedRecords.patients).toHaveLength(1)
    expect(savedRecords.patients[0].id).toMatch(/^CGH-/)
  })

  it('finds patients by ID and offers registration when the ID is unknown', async () => {
    renderAt('/patients/lookup')

    fireEvent.change(await screen.findByLabelText('Patient ID'), { target: { value: 'CGH-NOT-FOUND' } })
    fireEvent.click(screen.getByRole('button', { name: 'Find patient' }))

    expect(screen.getByRole('alert')).toHaveTextContent('No patient was found')
    expect(screen.getByRole('link', { name: 'Register a patient' })).toHaveAttribute('href', '/patients/new')
  })

  it('shows the matching patient details after an ID lookup', async () => {
    const records = loadRecords(window.localStorage)
    saveRecords({
      ...records,
      patients: [{
        id: 'CGH-LOOKUP-1',
        fullName: 'Taylor Quinn',
        dateOfBirth: '1984-05-09',
        phone: '555-0137',
        doctorId: null,
        createdAt: '2025-01-02T10:00:00.000Z',
        history: [],
      }],
    }, window.localStorage)

    renderAt('/patients/lookup')
    fireEvent.change(await screen.findByLabelText('Patient ID'), { target: { value: 'CGH-LOOKUP-1' } })
    fireEvent.click(screen.getByRole('button', { name: 'Find patient' }))

    const patientDetails = screen.getByRole('region', { name: 'Patient details' })
    expect(await within(patientDetails).findByText('Taylor Quinn')).toBeInTheDocument()
    expect(within(patientDetails).getByText('CGH-LOOKUP-1')).toBeInTheDocument()
    expect(within(patientDetails).getByText('No export history is available for this patient.')).toBeInTheDocument()
  })

  it('shows patient export timestamps newest first in local time', async () => {
    const records = loadRecords(window.localStorage)
    const exportHistory = ['2025-06-11T10:30:00.000Z', '2025-06-13T10:30:00.000Z']
    saveRecords({
      ...records,
      patients: [{
        id: 'CGH-LOOKUP-1',
        fullName: 'Taylor Quinn',
        dateOfBirth: '1984-05-09',
        phone: '555-0137',
        doctorId: null,
        createdAt: '2025-01-02T10:00:00.000Z',
        history: [],
        exportHistory,
      }],
    }, window.localStorage)

    renderAt('/patients/lookup?patientId=CGH-LOOKUP-1')

    const patientDetails = await screen.findByRole('region', { name: 'Patient details' })
    const exportHistoryPanel = within(patientDetails).getByRole('region', { name: 'Patient export history' })
    const exportTimes = Array.from(exportHistoryPanel.querySelectorAll('time'))
    expect(exportTimes.map((time) => time.getAttribute('dateTime'))).toEqual([...exportHistory].reverse())
    expect(exportTimes[0]).toHaveTextContent(new Date(exportHistory[1] ?? '').toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }))
  })

  it('shows an empty state for an explicit empty patient export history', async () => {
    const records = loadRecords(window.localStorage)
    saveRecords({
      ...records,
      patients: [{
        id: 'CGH-LOOKUP-1',
        fullName: 'Taylor Quinn',
        dateOfBirth: '1984-05-09',
        phone: '555-0137',
        doctorId: null,
        createdAt: '2025-01-02T10:00:00.000Z',
        history: [],
        exportHistory: [],
      }],
    }, window.localStorage)

    renderAt('/patients/lookup?patientId=CGH-LOOKUP-1')

    const patientDetails = await screen.findByRole('region', { name: 'Patient details' })
    expect(within(patientDetails).getByText('No export history is available for this patient.')).toBeInTheDocument()
  })

  it('assigns a doctor and filters the patient list by name and doctor', async () => {
    renderAt('/patients/new')
    await screen.findByRole('button', { name: 'Register patient' })
    fireEvent.change(screen.getByLabelText('Patient name'), { target: { value: 'Sam Rivera' } })
    fireEvent.change(screen.getByLabelText('Date of birth'), { target: { value: '1993-07-14' } })
    fireEvent.change(screen.getByLabelText('Contact number'), { target: { value: '555-0182' } })
    fireEvent.click(screen.getByRole('button', { name: 'Register patient' }))

    fireEvent.click(await screen.findByRole('link', { name: 'Open patient record' }))
    const doctorSelect = await screen.findByLabelText('Assign a doctor')
    fireEvent.change(doctorSelect, { target: { value: 'doctor-maya-chen' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save assignment' }))

    expect(await screen.findByRole('status')).toHaveTextContent('Doctor assignment saved')
    fireEvent.change(screen.getByLabelText('Search by patient name'), { target: { value: 'sam' } })
    fireEvent.change(screen.getByLabelText('Filter by doctor'), { target: { value: 'doctor-maya-chen' } })

    const patientList = screen.getByRole('region', { name: 'Patient register' })
    expect(within(patientList).getByText('Sam Rivera')).toBeInTheDocument()
    expect(within(patientList).getByText('Dr. Maya Chen', { selector: 'small' })).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Search by patient name'), { target: { value: 'no match' } })
    expect(within(patientList).getByText('No matching patients. Register a patient to get started.')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }))
    expect(within(patientList).getByText('Sam Rivera')).toBeInTheDocument()
  })

  it('filters the patient list by partial ID and combines active filters', async () => {
    const records = loadRecords(window.localStorage)
    saveRecords({
      ...records,
      patients: [
        {
          id: 'CGH-ALPHA-001',
          fullName: 'Taylor Quinn',
          dateOfBirth: '1984-05-09',
          phone: '555-0137',
          doctorId: 'doctor-maya-chen',
          createdAt: '2025-01-02T10:00:00.000Z',
          history: [],
        },
        {
          id: 'CGH-BETA-002',
          fullName: 'Taylor Stone',
          dateOfBirth: '1986-07-11',
          phone: '555-0138',
          doctorId: 'doctor-maya-chen',
          createdAt: '2025-01-03T10:00:00.000Z',
          history: [],
        },
        {
          id: 'CGH-ALPHA-003',
          fullName: 'Riley Quinn',
          dateOfBirth: '1991-02-14',
          phone: '555-0139',
          doctorId: null,
          createdAt: '2025-01-04T10:00:00.000Z',
          history: [],
        },
      ],
    }, window.localStorage)

    renderAt('/patients/lookup')

    const patientList = screen.getByRole('region', { name: 'Patient register' })
    const idFilter = await screen.findByLabelText('Filter by patient ID')
    fireEvent.change(idFilter, { target: { value: 'aLpHa' } })
    expect(within(patientList).getByText('Taylor Quinn')).toBeInTheDocument()
    expect(within(patientList).getByText('Riley Quinn')).toBeInTheDocument()
    expect(within(patientList).queryByText('Taylor Stone')).not.toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Search by patient name'), { target: { value: 'taylor' } })
    fireEvent.change(screen.getByLabelText('Filter by doctor'), { target: { value: 'doctor-maya-chen' } })
    expect(within(patientList).getByText('Taylor Quinn')).toBeInTheDocument()
    expect(within(patientList).queryByText('Taylor Stone')).not.toBeInTheDocument()
    expect(within(patientList).queryByText('Riley Quinn')).not.toBeInTheDocument()

    fireEvent.change(idFilter, { target: { value: 'no-match' } })
    expect(within(patientList).getByText('No matching patients. Register a patient to get started.')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Clear patient ID filter' }))
    expect(within(patientList).getByText('Taylor Quinn')).toBeInTheDocument()
    expect(within(patientList).getByText('Taylor Stone')).toBeInTheDocument()
  })

  it('avoids a colliding generated patient ID', () => {
    const dateNow = vi.spyOn(Date, 'now').mockReturnValue(123)
    const random = vi.spyOn(Math, 'random').mockReturnValue(0.5)
    const firstCandidate = `CGH-${(123).toString(36).toUpperCase()}-${(0.5).toString(36).slice(2, 8).toUpperCase()}`

    expect(createPatientId(new Set([firstCandidate]))).toBe(`${firstCandidate}-1`)

    dateNow.mockRestore()
    random.mockRestore()
  })
})
