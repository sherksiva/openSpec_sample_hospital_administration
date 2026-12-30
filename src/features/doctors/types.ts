export type DoctorAvailability = 'available' | 'unavailable'

export type Doctor = {
  id: string
  name: string
  specialty: string
  availability: DoctorAvailability
}
