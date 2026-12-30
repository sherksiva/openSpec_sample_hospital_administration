import type { DemoSession } from '../features/auth/types'
import type { RecordsState } from './recordStore'

export function getValidDemoSession(records: RecordsState): DemoSession | null {
  const session = records.session
  if (!session) return null

  const exists = session.role === 'doctor'
    ? records.doctors.some((doctor) => doctor.id === session.userId)
    : records.patients.some((patient) => patient.id === session.userId)
  return exists ? session : null
}

export function signInDemoUser(
  records: RecordsState,
  role: DemoSession['role'],
  userId: string,
): RecordsState {
  const exists = role === 'doctor'
    ? records.doctors.some((doctor) => doctor.id === userId)
    : records.patients.some((patient) => patient.id === userId)
  if (!exists) throw new Error('Select an account that exists in the current hospital records.')

  return { ...records, session: { role, userId } }
}

export function signOutDemoUser(records: RecordsState): RecordsState {
  return { ...records, session: null }
}
