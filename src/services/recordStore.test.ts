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

    expect(records.doctors).toHaveLength(5)
    expect(storage.getItem).toHaveBeenCalledWith(RECORDS_STORAGE_KEY)
    expect(storage.setItem).toHaveBeenCalledOnce()
    expect(storage.value).toContain('"doctors"')
  })

  it('preserves a saved empty doctor list instead of reseeding it', () => {
    const saved = { version: 1, doctors: [], patients: [] }
    const storage = createMemoryStorage(JSON.stringify(saved))

    expect(loadRecords(storage)).toEqual(saved)
    expect(storage.setItem).not.toHaveBeenCalled()
  })

  it('persists and reloads records', () => {
    const storage = createMemoryStorage()
    const records = { version: 1 as const, doctors: seedDoctors, patients: [] }

    saveRecords(records, storage)

    expect(loadRecords(storage)).toEqual(records)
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

    expect(loadRecords(storage)).toEqual(records)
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

    expect(loadRecords(storage)).toEqual(records)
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
