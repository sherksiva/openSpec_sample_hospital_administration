import type { Doctor } from '../features/doctors/types'
import type { Appointment } from '../features/appointments/types'
import type { RecordsState } from './recordStore'
import { createRecordId } from './ids'

const FIRST_SLOT_MINUTES = 9 * 60
const LAST_SLOT_MINUTES = 18 * 60
const SLOT_DURATION_MINUTES = 30

function isWeekdayDate(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false
  const [year, month, day] = date.split('-').map(Number)
  const parsedDate = new Date(Date.UTC(year, month - 1, day))
  return parsedDate.getUTCFullYear() === year
    && parsedDate.getUTCMonth() === month - 1
    && parsedDate.getUTCDate() === day
    && parsedDate.getUTCDay() !== 0
    && parsedDate.getUTCDay() !== 6
}

function isSlotTime(startTime: string): boolean {
  const match = /^(\d{2}):(\d{2})$/.exec(startTime)
  if (!match) return false
  const minutes = Number(match[1]) * 60 + Number(match[2])
  return minutes >= FIRST_SLOT_MINUTES
    && minutes < LAST_SLOT_MINUTES
    && minutes % SLOT_DURATION_MINUTES === 0
}

export function getOpenAppointmentSlots(
  date: string,
  doctor: Doctor,
  appointments: readonly Appointment[],
): string[] {
  if (!isWeekdayDate(date) || doctor.availability !== 'available') return []

  const occupiedSlots = new Set(
    appointments
      .filter((appointment) => appointment.doctorId === doctor.id && appointment.date === date)
      .map((appointment) => appointment.startTime),
  )

  const slots: string[] = []
  for (let minutes = FIRST_SLOT_MINUTES; minutes < LAST_SLOT_MINUTES; minutes += SLOT_DURATION_MINUTES) {
    const hour = Math.floor(minutes / 60).toString().padStart(2, '0')
    const minute = (minutes % 60).toString().padStart(2, '0')
    const startTime = `${hour}:${minute}`
    if (!occupiedSlots.has(startTime)) slots.push(startTime)
  }
  return slots
}

export function bookAppointment(
  records: RecordsState,
  patientId: string,
  doctorId: string,
  date: string,
  startTime: string,
  message?: string,
): RecordsState {
  const doctor = records.doctors.find((candidate) => candidate.id === doctorId)
  if (!doctor || doctor.availability !== 'available') {
    throw new Error('That doctor is not available for appointments.')
  }
  if (!records.patients.some((patient) => patient.id === patientId)) {
    throw new Error('The signed-in patient could not be found.')
  }
  if (!isWeekdayDate(date) || !isSlotTime(startTime)) {
    throw new Error('Select a weekday appointment slot between 9:00 AM and 6:00 PM India time.')
  }
  if (!getOpenAppointmentSlots(date, doctor, records.appointments).includes(startTime)) {
    throw new Error('That appointment slot is no longer available. Choose another time.')
  }

  const patientMessage = message?.trim()
  const appointment: Appointment = {
    id: createRecordId('appointment'),
    doctorId,
    patientId,
    date,
    startTime,
    status: 'booked',
    ...(patientMessage ? { patientMessage } : {}),
  }
  return { ...records, appointments: [...records.appointments, appointment] }
}

export function completeAppointment(
  records: RecordsState,
  appointmentId: string,
  doctorId: string,
): RecordsState {
  const appointment = records.appointments.find((candidate) => candidate.id === appointmentId)
  if (!appointment || appointment.doctorId !== doctorId || appointment.status !== 'booked') return records

  return {
    ...records,
    appointments: records.appointments.map((candidate) => (
      candidate.id === appointmentId ? { ...candidate, status: 'completed' } : candidate
    )),
  }
}

export function declineAppointment(
  records: RecordsState,
  appointmentId: string,
  doctorId: string,
  message?: string,
): RecordsState {
  const appointment = records.appointments.find((candidate) => candidate.id === appointmentId)
  if (!appointment || appointment.doctorId !== doctorId || appointment.status !== 'booked') return records

  const declineMessage = message?.trim()
  return {
    ...records,
    appointments: records.appointments.map((candidate) => (
      candidate.id === appointmentId
        ? {
            ...candidate,
            status: 'declined',
            ...(declineMessage ? { declineMessage } : { declineMessage: undefined }),
          }
        : candidate
    )),
  }
}

export function acknowledgeDeclinedAppointment(
  records: RecordsState,
  appointmentId: string,
  patientId: string,
): RecordsState {
  const appointment = records.appointments.find((candidate) => candidate.id === appointmentId)
  if (!appointment
    || appointment.patientId !== patientId
    || appointment.status !== 'declined'
    || appointment.declineAcknowledgedAt) return records

  return {
    ...records,
    appointments: records.appointments.map((candidate) => (
      candidate.id === appointmentId
        ? { ...candidate, declineAcknowledgedAt: new Date().toISOString() }
        : candidate
    )),
  }
}
