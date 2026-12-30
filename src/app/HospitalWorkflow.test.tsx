import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { AppRoutes } from './AppRoutes'
import { RecordsProvider } from './RecordsProvider'
import { RECORDS_STORAGE_KEY } from '../services/recordStore'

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

describe('hospital records workflow', () => {
  it('registers a patient, assigns a doctor, records history, and retains it after reload', async () => {
    renderAt('/patients/new')

    fireEvent.change(await screen.findByLabelText('Patient name'), { target: { value: 'Riley Jordan' } })
    fireEvent.change(screen.getByLabelText('Date of birth'), { target: { value: '1987-02-11' } })
    fireEvent.change(screen.getByLabelText('Contact number'), { target: { value: '555-0198' } })
    fireEvent.click(screen.getByRole('button', { name: 'Register patient' }))

    fireEvent.click(await screen.findByRole('link', { name: 'Open patient record' }))
    fireEvent.change(await screen.findByLabelText('Assign a doctor'), { target: { value: 'doctor-maya-chen' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save assignment' }))
    expect(await screen.findByRole('status')).toHaveTextContent('Doctor assignment saved')

    fireEvent.click(screen.getByRole('link', { name: 'View history' }))
    await screen.findByRole('heading', { name: 'Add monitoring entry' })
    fireEvent.change(screen.getByLabelText('Entry date'), { target: { value: '2026-02-13' } })
    fireEvent.change(screen.getByLabelText('Monitoring note'), { target: { value: 'Patient reviewed by assigned doctor.' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save history entry' }))
    expect(await screen.findByRole('status')).toHaveTextContent('History entry saved')

    fireEvent.click(screen.getByRole('link', { name: 'Overview' }))
    const patientSummary = await screen.findByRole('heading', { name: 'Registered patients' })
    expect(patientSummary.parentElement).toHaveTextContent('1')

    const storedRecords = JSON.parse(window.localStorage.getItem(RECORDS_STORAGE_KEY) ?? '{}')
    const patientId: string = storedRecords.patients[0].id
    expect(storedRecords.patients[0].doctorId).toBe('doctor-maya-chen')
    cleanup()
    renderAt('/')

    const reloadedSummary = await screen.findByRole('heading', { name: 'Registered patients' })
    expect(reloadedSummary.parentElement).toHaveTextContent('1')
    fireEvent.click(screen.getByRole('link', { name: 'Patient history' }))
    fireEvent.change(await screen.findByLabelText('Select patient'), { target: { value: patientId } })
    expect(await screen.findByText('Patient reviewed by assigned doctor.')).toBeInTheDocument()
  })
})
