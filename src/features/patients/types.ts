export type PatientHistoryEntry = {
  id: string
  date: string
  recordedAt?: string
  observation: string
  medicineName?: string
  dose?: string
  instructions?: string
}

export type Patient = {
  id: string
  fullName: string
  dateOfBirth: string
  phone: string
  doctorId: string | null
  createdAt: string
  history: PatientHistoryEntry[]
  exportHistory?: string[]
}
