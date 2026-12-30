import { describe, expect, it } from 'vitest'
import { seedDoctors } from '../features/doctors/seedDoctors'
import type { Patient } from '../features/patients/types'
import type { Appointment } from '../features/appointments/types'
import type { RecordsState } from './recordStore'
import {
  bookAppointment,
  completeAppointment,
  acknowledgeDeclinedAppointment,
  declineAppointment,
  getOpenAppointmentSlots,
} from './appointments'

const patient: Patient = {
  id: 'CGH-TEST-1',
  fullName: 'Taylor Morgan',
  dateOfBirth: '1990-01-15',
  phone: '555-0100',
  doctorId: null,
  createdAt: '2026-12-30T00:00:00.000Z',
  history: [],
}

function createRecords(appointments: Appointment[] = []): RecordsState {
  return { version: 4, doctors: seedDoctors, patients: [patient], appointments, session: null }
}

describe('appointment domain', () => {
  it('generates 30-minute weekday slots from 9 AM through a 5:30 PM start', () => {
    const slots = getOpenAppointmentSlots('2026-12-28', seedDoctors[0], [])

    expect(slots).toHaveLength(18)
    expect(slots[0]).toBe('09:00')
    expect(slots[1]).toBe('09:30')
    expect(slots[17]).toBe('17:30')
  })

  it('offers no slots on weekends or for unavailable doctors', () => {
    expect(getOpenAppointmentSlots('2026-12-26', seedDoctors[0], [])).toEqual([])
    expect(getOpenAppointmentSlots('2026-12-28', seedDoctors[2], [])).toEqual([])
  })

  it('removes booked, completed, and declined slots from availability', () => {
    const appointments: Appointment[] = [
      { id: 'a1', doctorId: seedDoctors[0].id, patientId: patient.id, date: '2026-12-28', startTime: '09:00', status: 'booked' },
      { id: 'a2', doctorId: seedDoctors[0].id, patientId: patient.id, date: '2026-12-28', startTime: '09:30', status: 'completed' },
      { id: 'a3', doctorId: seedDoctors[0].id, patientId: patient.id, date: '2026-12-28', startTime: '10:00', status: 'declined' },
    ]

    expect(getOpenAppointmentSlots('2026-12-28', seedDoctors[0], appointments)).not.toContain('09:00')
    expect(getOpenAppointmentSlots('2026-12-28', seedDoctors[0], appointments)).not.toContain('09:30')
    expect(getOpenAppointmentSlots('2026-12-28', seedDoctors[0], appointments)).not.toContain('10:00')
  })

  it('books only an open valid slot for an existing patient and doctor', () => {
    const records = bookAppointment(createRecords(), patient.id, seedDoctors[0].id, '2026-12-28', '09:00')

    expect(records.appointments).toHaveLength(1)
    expect(records.appointments[0]).toMatchObject({
      doctorId: seedDoctors[0].id,
      patientId: patient.id,
      date: '2026-12-28',
      startTime: '09:00',
      status: 'booked',
    })
  })

  it('rejects invalid, unavailable, and already occupied slots', () => {
    const records = createRecords([
      { id: 'a1', doctorId: seedDoctors[0].id, patientId: patient.id, date: '2026-12-28', startTime: '09:00', status: 'booked' },
    ])

    expect(() => bookAppointment(records, patient.id, seedDoctors[0].id, '2026-12-28', '09:00'))
      .toThrow('no longer available')
    expect(() => bookAppointment(createRecords(), patient.id, seedDoctors[0].id, '2026-12-26', '09:00'))
      .toThrow('weekday appointment slot')
    expect(() => bookAppointment(createRecords(), patient.id, seedDoctors[2].id, '2026-12-28', '09:00'))
      .toThrow('not available')
    expect(() => bookAppointment(createRecords(), 'missing-patient', seedDoctors[0].id, '2026-12-28', '09:00'))
      .toThrow('patient could not be found')
  })

  it('completes only booked appointments assigned to the signed-in doctor', () => {
    const appointment: Appointment = {
      id: 'a1',
      doctorId: seedDoctors[0].id,
      patientId: patient.id,
      date: '2026-12-28',
      startTime: '09:00',
      status: 'booked',
    }
    const records = createRecords([appointment])

    const wrongDoctorResult = completeAppointment(records, appointment.id, seedDoctors[1].id)
    expect(wrongDoctorResult).toBe(records)

    const completed = completeAppointment(records, appointment.id, seedDoctors[0].id)
    expect(completed.appointments[0]?.status).toBe('completed')
    expect(completeAppointment(completed, appointment.id, seedDoctors[0].id)).toBe(completed)
  })

  it('declines only the assigned doctor’s booked appointment and retains the optional message', () => {
    const appointment: Appointment = {
      id: 'a1',
      doctorId: seedDoctors[0].id,
      patientId: patient.id,
      date: '2026-12-28',
      startTime: '09:00',
      status: 'booked',
    }
    const records = createRecords([appointment])

    expect(declineAppointment(records, appointment.id, seedDoctors[1].id, 'Not available')).toBe(records)

    const declined = declineAppointment(records, appointment.id, seedDoctors[0].id, '  Please choose another time.  ')
    expect(declined.appointments[0]).toMatchObject({
      status: 'declined',
      declineMessage: 'Please choose another time.',
    })
    expect(getOpenAppointmentSlots('2026-12-28', seedDoctors[0], declined.appointments)).not.toContain('09:00')
    expect(completeAppointment(declined, appointment.id, seedDoctors[0].id)).toBe(declined)
  })

  it('allows declining without a message but does not decline a completed appointment', () => {
    const completed: Appointment = {
      id: 'a1',
      doctorId: seedDoctors[0].id,
      patientId: patient.id,
      date: '2026-12-28',
      startTime: '09:00',
      status: 'completed',
    }
    const completedRecords = createRecords([completed])
    expect(declineAppointment(completedRecords, completed.id, seedDoctors[0].id)).toBe(completedRecords)

    const bookedRecords = createRecords([{ ...completed, status: 'booked' }])
    const declined = declineAppointment(bookedRecords, completed.id, seedDoctors[0].id, '   ')
    expect(declined.appointments[0]?.status).toBe('declined')
    expect(declined.appointments[0]?.declineMessage).toBeUndefined()
  })

  it('acknowledges only the patient’s declined appointment and leaves other records unchanged', () => {
    const declined: Appointment = {
      id: 'declined-1',
      doctorId: seedDoctors[0].id,
      patientId: patient.id,
      date: '2026-12-28',
      startTime: '09:00',
      status: 'declined',
      declineMessage: 'Please call the clinic.',
    }
    const booked: Appointment = { ...declined, id: 'booked-1', startTime: '09:30', status: 'booked' }
    const records = createRecords([declined, booked])

    expect(acknowledgeDeclinedAppointment(records, declined.id, 'another-patient')).toBe(records)
    expect(acknowledgeDeclinedAppointment(records, booked.id, patient.id)).toBe(records)

    const acknowledged = acknowledgeDeclinedAppointment(records, declined.id, patient.id)
    expect(acknowledged.appointments[0]).toMatchObject({
      ...declined,
      declineAcknowledgedAt: expect.any(String),
    })
    expect(acknowledged.appointments[1]).toEqual(booked)
    expect(acknowledgeDeclinedAppointment(acknowledged, declined.id, patient.id)).toBe(acknowledged)
  })
})
