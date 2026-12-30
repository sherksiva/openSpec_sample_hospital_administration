import { seedDoctors } from '../features/doctors/seedDoctors'
import type { Doctor } from '../features/doctors/types'
import type { Appointment } from '../features/appointments/types'
import type { DemoSession } from '../features/auth/types'
import type { Patient, PatientHistoryEntry } from '../features/patients/types'

export const RECORDS_STORAGE_KEY = 'cedar-grove-hospital.records.v1'

export type RecordsState = {
  version: 4
  doctors: Doctor[]
  patients: Patient[]
  appointments: Appointment[]
  session: DemoSession | null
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

function isAppointmentDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  return date.getUTCFullYear() === year
    && date.getUTCMonth() === month - 1
    && date.getUTCDate() === day
    && date.getUTCDay() !== 0
    && date.getUTCDay() !== 6
}

function isAppointmentTime(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{2}:\d{2}$/.test(value)) return false
  const [hour, minute] = value.split(':').map(Number)
  return hour >= 9 && hour < 18 && (minute === 0 || minute === 30)
}

function isDemoSession(value: unknown): value is DemoSession | null {
  if (value === null) return true
  if (!value || typeof value !== 'object') return false
  const session = value as Record<string, unknown>
  return (session.role === 'doctor' || session.role === 'patient')
    && typeof session.userId === 'string'
}

function isAppointmentList(
  value: unknown,
  doctorIds: ReadonlySet<string>,
  patientIds: ReadonlySet<string>,
  allowedStatuses: readonly string[],
  allowAcknowledgement = false,
): value is Appointment[] {
  if (!Array.isArray(value)) return false
  const occupiedSlots = new Set<string>()
  return value.every((item) => {
    if (!item || typeof item !== 'object') return false
    const appointment = item as Record<string, unknown>
    if (typeof appointment.id !== 'string'
      || typeof appointment.doctorId !== 'string'
      || !doctorIds.has(appointment.doctorId)
      || typeof appointment.patientId !== 'string'
      || !patientIds.has(appointment.patientId)
      || !isAppointmentDate(appointment.date)
      || !isAppointmentTime(appointment.startTime)
      || typeof appointment.status !== 'string'
      || !allowedStatuses.includes(appointment.status)
      || (appointment.patientMessage !== undefined && typeof appointment.patientMessage !== 'string')
      || (appointment.declineMessage !== undefined && typeof appointment.declineMessage !== 'string')
      || (appointment.declineAcknowledgedAt !== undefined
        && (!allowAcknowledgement
          || appointment.status !== 'declined'
          || typeof appointment.declineAcknowledgedAt !== 'string'
          || !Number.isFinite(Date.parse(appointment.declineAcknowledgedAt))))) return false
    const slotKey = `${appointment.doctorId}:${appointment.date}:${appointment.startTime}`
    if (occupiedSlots.has(slotKey)) return false
    occupiedSlots.add(slotKey)
    return true
  })
}

function isRecordsState(value: unknown): value is RecordsState {
  if (!value || typeof value !== 'object') return false
  const records = value as Record<string, unknown>
  if (records.version !== 4
    || !Array.isArray(records.doctors)
    || !records.doctors.every(isDoctor)
    || !Array.isArray(records.patients)
    || !records.patients.every(isPatient)
    || !isDemoSession(records.session)) return false

  const doctorIds = new Set(records.doctors.map((doctor) => doctor.id))
  const patientIds = new Set(records.patients.map((patient) => patient.id))
  return isAppointmentList(records.appointments, doctorIds, patientIds, ['booked', 'completed', 'declined'], true)
}

function isVersionThreeRecords(value: unknown): value is {
  version: 3
  doctors: Doctor[]
  patients: Patient[]
  appointments: Appointment[]
  session: DemoSession | null
} {
  if (!value || typeof value !== 'object') return false
  const records = value as Record<string, unknown>
  if (records.version !== 3
    || !Array.isArray(records.doctors)
    || !records.doctors.every(isDoctor)
    || !Array.isArray(records.patients)
    || !records.patients.every(isPatient)
    || !isDemoSession(records.session)) return false

  const doctorIds = new Set(records.doctors.map((doctor) => doctor.id))
  const patientIds = new Set(records.patients.map((patient) => patient.id))
  return isAppointmentList(records.appointments, doctorIds, patientIds, ['booked', 'completed', 'declined'])
}

function isVersionTwoRecords(value: unknown): value is {
  version: 2
  doctors: Doctor[]
  patients: Patient[]
  appointments: Appointment[]
  session: DemoSession | null
} {
  if (!value || typeof value !== 'object') return false
  const records = value as Record<string, unknown>
  if (records.version !== 2
    || !Array.isArray(records.doctors)
    || !records.doctors.every(isDoctor)
    || !Array.isArray(records.patients)
    || !records.patients.every(isPatient)
    || !isDemoSession(records.session)) return false

  const doctorIds = new Set(records.doctors.map((doctor) => doctor.id))
  const patientIds = new Set(records.patients.map((patient) => patient.id))
  return isAppointmentList(records.appointments, doctorIds, patientIds, ['booked', 'completed'])
}

function isVersionOneRecords(value: unknown): value is { version: 1; doctors: Doctor[]; patients: Patient[] } {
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
      version: 4,
      doctors: seedDoctors.map((doctor) => ({ ...doctor })),
      patients: [],
      appointments: [],
      session: null,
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

  if (isVersionOneRecords(parsed)) {
    const migratedRecords: RecordsState = {
      version: 4,
      doctors: parsed.doctors,
      patients: parsed.patients,
      appointments: [],
      session: null,
    }
    saveRecords(migratedRecords, storage)
    return migratedRecords
  }

  if (isVersionTwoRecords(parsed)) {
    const migratedRecords: RecordsState = {
      version: 4,
      doctors: parsed.doctors,
      patients: parsed.patients,
      appointments: parsed.appointments,
      session: parsed.session,
    }
    saveRecords(migratedRecords, storage)
    return migratedRecords
  }

  if (isVersionThreeRecords(parsed)) {
    const migratedRecords: RecordsState = {
      version: 4,
      doctors: parsed.doctors,
      patients: parsed.patients,
      appointments: parsed.appointments,
      session: parsed.session,
    }
    saveRecords(migratedRecords, storage)
    return migratedRecords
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
