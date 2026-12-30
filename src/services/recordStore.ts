import { seedDoctors } from '../features/doctors/seedDoctors'
import type { Doctor } from '../features/doctors/types'
import type { Patient, PatientHistoryEntry } from '../features/patients/types'

export const RECORDS_STORAGE_KEY = 'cedar-grove-hospital.records.v1'

export type RecordsState = {
  version: 1
  doctors: Doctor[]
  patients: Patient[]
}

export type StorageLike = Pick<Storage, 'getItem' | 'setItem'>

function isDoctor(value: unknown): value is Doctor {
  if (!value || typeof value !== 'object') return false
  const doctor = value as Record<string, unknown>
  return typeof doctor.id === 'string'
    && typeof doctor.name === 'string'
    && typeof doctor.specialty === 'string'
    && (doctor.availability === 'available' || doctor.availability === 'unavailable')
}

function isHistoryEntry(value: unknown): value is PatientHistoryEntry {
  if (!value || typeof value !== 'object') return false
  const entry = value as Record<string, unknown>
  return typeof entry.id === 'string'
    && typeof entry.date === 'string'
    && (entry.recordedAt === undefined
      || (typeof entry.recordedAt === 'string' && Number.isFinite(Date.parse(entry.recordedAt))))
    && typeof entry.observation === 'string'
    && (entry.medicineName === undefined || typeof entry.medicineName === 'string')
    && (entry.dose === undefined || typeof entry.dose === 'string')
    && (entry.instructions === undefined || typeof entry.instructions === 'string')
}

function isPatient(value: unknown): value is Patient {
  if (!value || typeof value !== 'object') return false
  const patient = value as Record<string, unknown>
  return typeof patient.id === 'string'
    && typeof patient.fullName === 'string'
    && typeof patient.dateOfBirth === 'string'
    && typeof patient.phone === 'string'
    && (patient.doctorId === null || typeof patient.doctorId === 'string')
    && typeof patient.createdAt === 'string'
    && Array.isArray(patient.history)
    && patient.history.every(isHistoryEntry)
    && (patient.exportHistory === undefined
      || (Array.isArray(patient.exportHistory)
        && patient.exportHistory.every((timestamp) => (
          typeof timestamp === 'string' && Number.isFinite(Date.parse(timestamp))
        ))))
}

function isRecordsState(value: unknown): value is RecordsState {
  if (!value || typeof value !== 'object') return false
  const records = value as Record<string, unknown>
  return records.version === 1
    && Array.isArray(records.doctors)
    && records.doctors.every(isDoctor)
    && Array.isArray(records.patients)
    && records.patients.every(isPatient)
}

export function loadRecords(storage: StorageLike = window.localStorage): RecordsState {
  let serialized: string | null

  try {
    serialized = storage.getItem(RECORDS_STORAGE_KEY)
  } catch (error) {
    throw new Error('Saved hospital records could not be read from this browser.', { cause: error })
  }

  if (serialized === null) {
    const initialRecords: RecordsState = {
      version: 1,
      doctors: seedDoctors.map((doctor) => ({ ...doctor })),
      patients: [],
    }
    saveRecords(initialRecords, storage)
    return initialRecords
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(serialized)
  } catch (error) {
    throw new Error('Saved hospital records are invalid. They could not be loaded.', { cause: error })
  }

  if (!isRecordsState(parsed)) {
    throw new Error('Saved hospital records have an unsupported or invalid format.')
  }

  return parsed
}

export function saveRecords(records: RecordsState, storage: StorageLike = window.localStorage): void {
  try {
    storage.setItem(RECORDS_STORAGE_KEY, JSON.stringify(records))
  } catch (error) {
    throw new Error('Hospital records could not be saved in this browser.', { cause: error })
  }
}
