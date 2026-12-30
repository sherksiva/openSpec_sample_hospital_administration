export type AppointmentStatus = 'booked' | 'completed' | 'declined'

export type Appointment = {
  id: string
  doctorId: string
  patientId: string
  date: string
  startTime: string
  status: AppointmentStatus
  patientMessage?: string
  declineMessage?: string
  declineAcknowledgedAt?: string
}
