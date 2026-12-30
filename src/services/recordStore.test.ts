import { describe, expect, it, vi } from 'vitest'
import { seedDoctors } from '../features/doctors/seedDoctors'
import { loadRecords, RECORDS_STORAGE_KEY, saveRecords, type StorageLike } from './recordStore'

function createMemoryStorage(initialValue: string | null = null): StorageLike & { value: string | null } {
  return {
    value: initialValue,
    getItem: vi.fn(function (this: { value: string | null }) {
      return this.value
    }),
    setItem: vi.fn(function (this: { value: string | null }, _key: string, value: string) {
      this.value = value
    }),
  }
}

describe('record storage', () => {
  it('seeds five doctors only when no records exist', () => {
    const storage = createMemoryStorage()

    const records = loadRecords(storage)

    expect(records.version).toBe(4)
    expect(records.doctors).toHaveLength(5)
    expect(records.appointments).toEqual([])
    expect(storage.getItem).toHaveBeenCalledWith(RECORDS_STORAGE_KEY)
    expect(storage.setItem).toHaveBeenCalledOnce()
    expect(storage.value).toContain('"doctors"')
  })

  it('preserves a saved empty doctor list instead of reseeding it', () => {
    const saved = { version: 1, doctors: [], patients: [] }
    const storage = createMemoryStorage(JSON.stringify(saved))

    expect(loadRecords(storage)).toEqual({
      version: 4,
      doctors: [],
      patients: [],
      appointments: [],
      session: null,
    })
    expect(JSON.parse(storage.value ?? '{}')).toEqual({
      version: 4,
      doctors: [],
      patients: [],
      appointments: [],
      session: null,
    })
  })

  it('persists and reloads records', () => {
    const storage = createMemoryStorage()
    const records = {
      version: 4 as const,
      doctors: seedDoctors,
      patients: [],
      appointments: [],
      session: null,
    }

    saveRecords(records, storage)

    expect(loadRecords(storage)).toEqual(records)
  })

  it('migrates existing doctor and patient data and persists the new record version', () => {
    const legacyRecords = {
      version: 1,
      doctors: seedDoctors,
      patients: [{
        id: 'CGH-LEGACY-1',
        fullName: 'Jamie Brooks',
        dateOfBirth: '1989-04-20',
        phone: '555-0121',
        doctorId: null,
        createdAt: '2025-01-02T10:00:00.000Z',
        history: [],
      }],
    }
    const storage = createMemoryStorage(JSON.stringify(legacyRecords))

    expect(loadRecords(storage)).toEqual({
      version: 4,
      doctors: seedDoctors,
      patients: legacyRecords.patients,
      appointments: [],
      session: null,
    })
    expect(JSON.parse(storage.value ?? '{}').version).toBe(4)
    expect(storage.setItem).toHaveBeenCalledOnce()
  })

  it('migrates version-2 appointments and session without losing their data', () => {
    const patient = {
      id: 'CGH-V2-1',
      fullName: 'Alex Kim',
      dateOfBirth: '1989-04-20',
      phone: '555-0121',
      doctorId: null,
      createdAt: '2025-01-02T10:00:00.000Z',
      history: [],
    }
    const legacyAppointment = {
      id: 'appointment-v2',
      doctorId: seedDoctors[0].id,
      patientId: patient.id,
      date: '2026-12-28',
      startTime: '09:00',
      status: 'booked',
    }
    const storage = createMemoryStorage(JSON.stringify({
      version: 2,
      doctors: seedDoctors,
      patients: [patient],
      appointments: [legacyAppointment],
      session: { role: 'patient', userId: patient.id },
    }))

    expect(loadRecords(storage)).toEqual({
      version: 4,
      doctors: seedDoctors,
      patients: [patient],
      appointments: [legacyAppointment],
      session: { role: 'patient', userId: patient.id },
    })
    expect(JSON.parse(storage.value ?? '{}').version).toBe(4)
  })

  it('migrates version-3 declined appointments and their optional messages without acknowledging them', () => {
    const patient = {
      id: 'CGH-V3-1',
      fullName: 'Alex Kim',
      dateOfBirth: '1989-04-20',
      phone: '555-0121',
      doctorId: null,
      createdAt: '2025-01-02T10:00:00.000Z',
      history: [],
    }
    const records = {
      version: 3,
      doctors: seedDoctors,
      patients: [patient],
      appointments: [{
        id: 'appointment-v3',
        doctorId: seedDoctors[0].id,
        patientId: patient.id,
        date: '2026-12-28',
        startTime: '09:00',
        status: 'declined',
        patientMessage: 'Please discuss symptoms.',
        declineMessage: 'Please call to reschedule.',
      }],
      session: { role: 'patient', userId: patient.id },
    }
    const storage = createMemoryStorage(JSON.stringify(records))

    expect(loadRecords(storage)).toEqual({ ...records, version: 4 })
    expect(JSON.parse(storage.value ?? '{}')).toEqual({ ...records, version: 4 })
    expect(storage.setItem).toHaveBeenCalledOnce()
  })

  it('loads a version-4 declined appointment with a valid acknowledgement timestamp', () => {
    const patient = {
      id: 'CGH-V4-1',
      fullName: 'Alex Kim',
      dateOfBirth: '1989-04-20',
      phone: '555-0121',
      doctorId: null,
      createdAt: '2025-01-02T10:00:00.000Z',
      history: [],
    }
    const records = {
      version: 4,
      doctors: seedDoctors,
      patients: [patient],
      appointments: [{
        id: 'appointment-v4',
        doctorId: seedDoctors[0].id,
        patientId: patient.id,
        date: '2026-12-28',
        startTime: '09:00',
        status: 'declined',
        declineMessage: 'Please call to reschedule.',
        declineAcknowledgedAt: '2026-12-29T10:30:00.000Z',
      }],
      session: { role: 'patient', userId: patient.id },
    }
    const storage = createMemoryStorage(JSON.stringify(records))

    expect(loadRecords(storage)).toEqual(records)
    expect(storage.setItem).not.toHaveBeenCalled()
  })

  it('rejects invalid acknowledgement timestamps and acknowledgement on non-declined appointments', () => {
    const patient = {
      id: 'CGH-V4-2',
      fullName: 'Alex Kim',
      dateOfBirth: '1989-04-20',
      phone: '555-0121',
      doctorId: null,
      createdAt: '2025-01-02T10:00:00.000Z',
      history: [],
    }
    const baseRecords = {
      version: 4,
      doctors: seedDoctors,
      patients: [patient],
      appointments: [{
        id: 'appointment-v4-invalid',
        doctorId: seedDoctors[0].id,
        patientId: patient.id,
        date: '2026-12-28',
        startTime: '09:00',
        status: 'declined',
      }],
      session: null,
    }
    for (const appointment of [
      { ...baseRecords.appointments[0], declineAcknowledgedAt: 'not-a-timestamp' },
      { ...baseRecords.appointments[0], status: 'booked', declineAcknowledgedAt: '2026-12-29T10:30:00.000Z' },
    ]) {
      const storage = createMemoryStorage(JSON.stringify({
        ...baseRecords,
        appointments: [appointment],
      }))
      expect(() => loadRecords(storage)).toThrow('unsupported or invalid format')
    }
  })

  it('rejects invalid message values in version-3 appointment records', () => {
    const patient = {
      id: 'CGH-V3-2',
      fullName: 'Alex Kim',
      dateOfBirth: '1989-04-20',
      phone: '555-0121',
      doctorId: null,
      createdAt: '2025-01-02T10:00:00.000Z',
      history: [],
    }
    const storage = createMemoryStorage(JSON.stringify({
      version: 3,
      doctors: seedDoctors,
      patients: [patient],
      appointments: [{
        id: 'appointment-v3-invalid',
        doctorId: seedDoctors[0].id,
        patientId: patient.id,
        date: '2026-12-28',
        startTime: '09:00',
        status: 'declined',
        declineMessage: { text: 'Not a plain-text message' },
      }],
      session: null,
    }))

    expect(() => loadRecords(storage)).toThrow('unsupported or invalid format')
  })

  it('loads history entries saved before recorded timestamps were added', () => {
    const records = {
      version: 1,
      doctors: seedDoctors,
      patients: [{
        id: 'CGH-LEGACY-1',
        fullName: 'Jamie Brooks',
        dateOfBirth: '1989-04-20',
        phone: '555-0121',
        doctorId: null,
        createdAt: '2025-01-02T10:00:00.000Z',
        history: [{
          id: 'history-legacy-1',
          date: '2025-01-02',
          observation: 'Legacy history entry',
        }],
      }],
    }
    const storage = createMemoryStorage(JSON.stringify(records))

    expect(loadRecords(storage)).toEqual({
      version: 4,
      doctors: seedDoctors,
      patients: records.patients,
      appointments: [],
      session: null,
    })
  })

  it('loads and preserves patient export history timestamps', () => {
    const records = {
      version: 1,
      doctors: seedDoctors,
      patients: [{
        id: 'CGH-EXPORT-1',
        fullName: 'Jamie Brooks',
        dateOfBirth: '1989-04-20',
        phone: '555-0121',
        doctorId: null,
        createdAt: '2025-01-02T10:00:00.000Z',
        history: [],
        exportHistory: ['2025-06-11T10:30:00.000Z'],
      }],
    }
    const storage = createMemoryStorage(JSON.stringify(records))

    expect(loadRecords(storage)).toEqual({
      version: 4,
      doctors: seedDoctors,
      patients: records.patients,
      appointments: [],
      session: null,
    })
  })

  it('rejects invalid patient export history timestamps', () => {
    const records = {
      version: 1,
      doctors: seedDoctors,
      patients: [{
        id: 'CGH-EXPORT-1',
        fullName: 'Jamie Brooks',
        dateOfBirth: '1989-04-20',
        phone: '555-0121',
        doctorId: null,
        createdAt: '2025-01-02T10:00:00.000Z',
        history: [],
        exportHistory: ['not-a-timestamp'],
      }],
    }
    const storage = createMemoryStorage(JSON.stringify(records))

    expect(() => loadRecords(storage)).toThrow('unsupported or invalid format')
  })

  it('surfaces read and write failures', () => {
    const readFailure: StorageLike = {
      getItem: () => { throw new Error('blocked') },
      setItem: () => undefined,
    }
    const writeFailure: StorageLike = {
      getItem: () => null,
      setItem: () => { throw new Error('quota') },
    }

    expect(() => loadRecords(readFailure)).toThrow('could not be read')
    expect(() => loadRecords(writeFailure)).toThrow('could not be saved')
  })

  it('rejects malformed saved data rather than silently replacing it', () => {
    const storage = createMemoryStorage('{bad json')

    expect(() => loadRecords(storage)).toThrow('invalid')
    expect(storage.setItem).not.toHaveBeenCalled()
  })
})
