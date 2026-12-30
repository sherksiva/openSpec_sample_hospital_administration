import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AppRoutes } from '../../app/AppRoutes'
import { RecordsProvider } from '../../app/RecordsProvider'
import { loadRecords, saveRecords, type StorageLike } from '../../services/recordStore'
import type { Patient, PatientHistoryEntry } from './types'

const patient: Patient = {
  id: 'CGH-TEST-1',
  fullName: 'Jamie Brooks',
  dateOfBirth: '1989-04-20',
  phone: '555-0121',
  doctorId: null,
  createdAt: '2025-01-02T10:00:00.000Z',
  history: [],
}

function renderAt(path: string, storage?: StorageLike) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <RecordsProvider storage={storage}>
        <AppRoutes />
      </RecordsProvider>
    </MemoryRouter>,
  )
}

const historyEntry: PatientHistoryEntry = {
  id: 'history-test-1',
  date: '2025-06-11',
  recordedAt: '2025-06-11T10:30:00.000Z',
  observation: 'Initial note',
}

const otherHistoryEntry: PatientHistoryEntry = {
  id: 'history-test-2',
  date: '2025-06-12',
  recordedAt: '2025-06-12T10:30:00.000Z',
  observation: 'Other note',
}

function savePatient(history: PatientHistoryEntry[] = []) {
  const records = loadRecords(window.localStorage)
  saveRecords({ ...records, patients: [{ ...patient, history }] }, window.localStorage)
}

function savePatients(patients: Patient[]) {
  const records = loadRecords(window.localStorage)
  saveRecords({ ...records, patients }, window.localStorage)
}

beforeEach(() => {
  window.localStorage.clear()
  savePatient()
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('patient history', () => {
  it('shows an empty state for a patient with no history', async () => {
    renderAt('/patients/history?patientId=CGH-TEST-1')

    expect(await screen.findByText('No history entries are available for this patient.')).toBeInTheDocument()
  })

  it('filters patient selection by name', async () => {
    renderAt('/patients/history')

    fireEvent.change(await screen.findByLabelText('Search patient by name'), { target: { value: 'Jamie' } })
    fireEvent.change(screen.getByLabelText('Select patient'), { target: { value: 'CGH-TEST-1' } })

    expect(await screen.findByRole('heading', { name: 'History for Jamie Brooks' })).toBeInTheDocument()
  })

  it('saves dated monitoring and medicine details and keeps them after reload', async () => {
    const path = '/patients/history?patientId=CGH-TEST-1'
    renderAt(path)

    await screen.findByRole('heading', { name: 'Add monitoring entry' })
    fireEvent.change(screen.getByLabelText('Entry date'), { target: { value: '2025-06-11' } })
    fireEvent.change(screen.getByLabelText('Monitoring note'), { target: { value: 'Follow-up recorded. Patient comfortable.' } })
    fireEvent.change(screen.getByLabelText('Medicine name'), { target: { value: 'Example medicine' } })
    fireEvent.change(screen.getByLabelText('Dose'), { target: { value: 'As recorded by care team' } })
    fireEvent.change(screen.getByLabelText('Instructions'), { target: { value: 'Take with food' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save history entry' }))

    expect(await screen.findByRole('status')).toHaveTextContent('History entry saved')
    expect(screen.getByText('Follow-up recorded. Patient comfortable.')).toBeInTheDocument()
    expect(screen.getByText('Example medicine')).toBeInTheDocument()
    expect(document.querySelector('time[datetime="2025-06-11"]')).toBeInTheDocument()
    const savedEntry = loadRecords(window.localStorage).patients[0]?.history[0]
    expect(savedEntry?.recordedAt).toBeDefined()
    if (!savedEntry?.recordedAt) throw new Error('Saved history entry has no recorded time')
    const expectedTime = new Date(savedEntry.recordedAt).toLocaleTimeString(undefined, {
      hour: 'numeric',
      minute: '2-digit',
    })
    expect(screen.getByText(`Event time: ${expectedTime}`)).toBeInTheDocument()
    expect(screen.queryByText(/Saved at:/i)).not.toBeInTheDocument()

    cleanup()
    renderAt(path)

    expect(await screen.findByText('Follow-up recorded. Patient comfortable.')).toBeInTheDocument()
    expect(screen.getByText('Take with food')).toBeInTheDocument()
    expect(screen.getByText(`Event time: ${expectedTime}`)).toBeInTheDocument()
  })

  it('defaults the entry date to today and keeps same-day entries separate', async () => {
    renderAt('/patients/history?patientId=CGH-TEST-1')

    await screen.findByRole('heading', { name: 'Add monitoring entry' })
    const today = new Date()
    const expectedDate = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, '0'),
      String(today.getDate()).padStart(2, '0'),
    ].join('-')
    const dateInput = screen.getByLabelText('Entry date')
    expect(dateInput).toHaveValue(expectedDate)

    fireEvent.change(screen.getByLabelText('Monitoring note'), { target: { value: 'First same-day note' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save history entry' }))
    fireEvent.change(screen.getByLabelText('Monitoring note'), { target: { value: 'Second same-day note' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save history entry' }))

    expect(screen.getByText('First same-day note')).toBeInTheDocument()
    expect(screen.getByText('Second same-day note')).toBeInTheDocument()
    const savedEntries = loadRecords(window.localStorage).patients[0]?.history
    expect(savedEntries).toHaveLength(2)
    expect(savedEntries?.map((entry) => entry.date)).toEqual([expectedDate, expectedDate])
    expect(new Set(savedEntries?.map((entry) => entry.id)).size).toBe(2)
  })

  it('requires a monitoring note and medicine name when other medicine details are entered', async () => {
    renderAt('/patients/history?patientId=CGH-TEST-1')

    await screen.findByRole('heading', { name: 'Add monitoring entry' })
    fireEvent.click(screen.getByRole('button', { name: 'Save history entry' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a date and monitoring note')

    fireEvent.change(screen.getByLabelText('Monitoring note'), { target: { value: 'Routine check' } })
    fireEvent.change(screen.getByLabelText('Dose'), { target: { value: 'Recorded dose' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save history entry' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a medicine name')
  })

  it('edits a history entry without changing its recorded time', async () => {
    savePatient([historyEntry])
    renderAt('/patients/history?patientId=CGH-TEST-1')

    fireEvent.click(await screen.findByRole('button', { name: 'Manage' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Edit history entry' }))
    fireEvent.change(screen.getByLabelText('Entry date'), { target: { value: '2025-06-12' } })
    fireEvent.change(screen.getByLabelText('Monitoring note'), { target: { value: 'Updated note' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

    expect(await screen.findByRole('status')).toHaveTextContent('History entry updated')
    expect(screen.getByText('Updated note')).toBeInTheDocument()
    const updatedEntry = loadRecords(window.localStorage).patients[0]?.history[0]
    expect(updatedEntry).toMatchObject({
      id: historyEntry.id,
      date: '2025-06-12',
      recordedAt: historyEntry.recordedAt,
      observation: 'Updated note',
    })
  })

  it('keeps a saved entry unchanged when an edit is invalid', async () => {
    savePatient([historyEntry])
    renderAt('/patients/history?patientId=CGH-TEST-1')

    fireEvent.click(await screen.findByRole('button', { name: 'Manage' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Edit history entry' }))
    fireEvent.change(screen.getByLabelText('Monitoring note'), { target: { value: '' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Enter a date and monitoring note')
    expect(loadRecords(window.localStorage).patients[0]?.history[0]).toEqual(historyEntry)
  })

  it('discards unsaved changes when an edit is canceled', async () => {
    savePatient([historyEntry])
    renderAt('/patients/history?patientId=CGH-TEST-1')

    fireEvent.click(await screen.findByRole('button', { name: 'Manage' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Edit history entry' }))
    fireEvent.change(screen.getByLabelText('Monitoring note'), { target: { value: 'Unsaved draft' } })
    fireEvent.click(screen.getByRole('button', { name: 'Cancel edit' }))

    expect(screen.getByText('Initial note')).toBeInTheDocument()
    expect(loadRecords(window.localStorage).patients[0]?.history[0]).toEqual(historyEntry)
  })

  it('confirms deletion of only the selected entry and persists the removal', async () => {
    savePatient([historyEntry, otherHistoryEntry])
    const path = '/patients/history?patientId=CGH-TEST-1'
    renderAt(path)

    const target = screen.getByText('Initial note').closest('article')
    if (!target) throw new Error('History entry article was not rendered')
    fireEvent.click(within(target).getByRole('button', { name: 'Manage' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Delete history entry' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Cancel delete' }))
    expect(screen.getByText('Initial note')).toBeInTheDocument()
    expect(loadRecords(window.localStorage).patients[0]?.history).toHaveLength(2)

    fireEvent.click(await screen.findByRole('button', { name: 'Delete history entry' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Confirm delete' }))

    expect(await screen.findByRole('status')).toHaveTextContent('History entry deleted')
    expect(screen.queryByText('Initial note')).not.toBeInTheDocument()
    expect(screen.getByText('Other note')).toBeInTheDocument()
    expect(loadRecords(window.localStorage).patients[0]?.history).toEqual([otherHistoryEntry])

    cleanup()
    renderAt(path)
    expect(await screen.findByText('Other note')).toBeInTheDocument()
    expect(screen.queryByText('Initial note')).not.toBeInTheDocument()
  })

  it('prints all patients and persists the same export time for each patient', async () => {
    const secondHistoryEntry: PatientHistoryEntry = {
      ...otherHistoryEntry,
      medicineName: 'Example medicine',
      dose: 'Recorded dose',
      instructions: 'Take with food',
    }
    savePatients([
      { ...patient, history: [historyEntry] },
      {
        ...patient,
        id: 'CGH-TEST-2',
        fullName: 'Morgan Lee',
        history: [secondHistoryEntry],
      },
    ])
    const print = vi.spyOn(window, 'print').mockImplementation(() => undefined)
    renderAt('/patients/history')

    fireEvent.click(await screen.findByRole('button', { name: 'Export all patient histories (PDF)' }))

    const printView = await screen.findByRole('region', { name: 'Printable patient histories' })
    expect(within(printView).getByText('Jamie Brooks')).toBeInTheDocument()
    expect(within(printView).getByText('Patient ID: CGH-TEST-1')).toBeInTheDocument()
    expect(within(printView).getByText('Initial note')).toBeInTheDocument()
    expect(within(printView).getAllByText(/^Event time:/)).toHaveLength(2)
    expect(within(printView).getByText('Morgan Lee')).toBeInTheDocument()
    expect(within(printView).getByText('Patient ID: CGH-TEST-2')).toBeInTheDocument()
    expect(within(printView).getByText('Other note')).toBeInTheDocument()
    expect(within(printView).getByText('Example medicine')).toBeInTheDocument()
    expect(within(printView).getByText('Dose: Recorded dose')).toBeInTheDocument()
    expect(within(printView).getByText('Take with food')).toBeInTheDocument()
    expect(within(printView).getByText(/^Generated at:/)).toBeInTheDocument()
    expect(printView.parentElement).toBe(document.body)
    expect(printView.closest('.app-shell')).toBeNull()
    expect(within(printView).queryByRole('button')).not.toBeInTheDocument()

    const exportedPatients = loadRecords(window.localStorage).patients
    expect(exportedPatients[0]?.exportHistory).toHaveLength(1)
    expect(exportedPatients[1]?.exportHistory).toEqual(exportedPatients[0]?.exportHistory)
    expect(print).toHaveBeenCalledOnce()
  })

  it('appends a timestamp on repeated exports without replacing prior timestamps', async () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => undefined)
    renderAt('/patients/history')
    const exportButton = await screen.findByRole('button', { name: 'Export all patient histories (PDF)' })

    fireEvent.click(exportButton)
    await screen.findByRole('region', { name: 'Printable patient histories' })
    const firstTimestamp = loadRecords(window.localStorage).patients[0]?.exportHistory?.[0]

    fireEvent(window, new Event('afterprint'))
    fireEvent.click(exportButton)

    expect(await screen.findByRole('region', { name: 'Printable patient histories' })).toBeInTheDocument()
    expect(loadRecords(window.localStorage).patients[0]?.exportHistory).toHaveLength(2)
    expect(loadRecords(window.localStorage).patients[0]?.exportHistory?.[0]).toBe(firstTimestamp)
    expect(print).toHaveBeenCalledTimes(2)
  })

  it('does not open the print dialog when export timestamps cannot be saved', async () => {
    const initialRecords = loadRecords(window.localStorage)
    const storage: StorageLike = {
      getItem: () => JSON.stringify({ ...initialRecords, patients: [patient] }),
      setItem: () => { throw new Error('quota exceeded') },
    }
    const print = vi.spyOn(window, 'print').mockImplementation(() => undefined)
    renderAt('/patients/history', storage)

    fireEvent.click(await screen.findByRole('button', { name: 'Export all patient histories (PDF)' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Hospital records could not be saved')
    expect(screen.queryByRole('region', { name: 'Printable patient histories' })).not.toBeInTheDocument()
    expect(print).not.toHaveBeenCalled()
  })

  it('prints a generated-at time and an empty-register message when no patients exist', async () => {
    window.localStorage.clear()
    const print = vi.spyOn(window, 'print').mockImplementation(() => undefined)
    renderAt('/patients/history')

    fireEvent.click(await screen.findByRole('button', { name: 'Export all patient histories (PDF)' }))

    const printView = await screen.findByRole('region', { name: 'Printable patient histories' })
    expect(within(printView).getByText(/^Generated at:/)).toBeInTheDocument()
    expect(within(printView).getByText('No patient records are available.')).toBeInTheDocument()
    expect(print).toHaveBeenCalledOnce()
  })
})
