import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useRecords } from '../../app/useRecords'
import { createPatientId } from '../../services/ids'
import type { Patient } from './types'

function PatientRegistrationForm() {
  const { records, updateRecords } = useRecords()
  const [fullName, setFullName] = useState('')
  const [dateOfBirth, setDateOfBirth] = useState('')
  const [phone, setPhone] = useState('')
  const [validationError, setValidationError] = useState<string | null>(null)
  const [savedPatient, setSavedPatient] = useState<Patient | null>(null)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmedName = fullName.trim()
    const trimmedPhone = phone.trim()

    if (!trimmedName || !dateOfBirth || !trimmedPhone) {
      setValidationError('Enter the patient name, date of birth, and contact number to continue.')
      return
    }

    if (!records) {
      setValidationError('The patient register is not available yet. Try again after it loads.')
      return
    }

    let patient: Patient | null = null
    const saved = updateRecords((current) => {
      patient = {
        id: createPatientId(new Set(current.patients.map((item) => item.id))),
        fullName: trimmedName,
        dateOfBirth,
        phone: trimmedPhone,
        doctorId: null,
        createdAt: new Date().toISOString(),
        history: [],
      }
      return { ...current, patients: [...current.patients, patient] }
    })

    if (saved && patient) {
      setSavedPatient(patient)
      setFullName('')
      setDateOfBirth('')
      setPhone('')
      setValidationError(null)
    }
  }

  return (
    <section className="form-panel" aria-labelledby="register-patient-title">
      <div className="section-toolbar">
        <div>
          <p className="eyebrow">Patient care</p>
          <h1 id="register-patient-title">Register a patient</h1>
          <p>Enter the patient's basic details to create a local record.</p>
        </div>
        <Link className="text-link" to="/patients/lookup">Find a patient</Link>
      </div>
      {savedPatient && (
        <div className="success-message" role="status">
          Patient registered. New patient ID: <strong>{savedPatient.id}</strong>
          <Link to={`/patients/lookup?patientId=${encodeURIComponent(savedPatient.id)}`}>
            Open patient record
          </Link>
        </div>
      )}
      <form className="record-form" noValidate onSubmit={handleSubmit}>
        <label className="field">
          <span>Patient name</span>
          <input
            autoComplete="name"
            aria-required="true"
            onChange={(event) => setFullName(event.target.value)}
            placeholder="Full name"
            value={fullName}
          />
        </label>
        <label className="field">
          <span>Date of birth</span>
          <input
            aria-required="true"
            onChange={(event) => setDateOfBirth(event.target.value)}
            type="date"
            value={dateOfBirth}
          />
        </label>
        <label className="field">
          <span>Contact number</span>
          <input
            autoComplete="tel"
            aria-required="true"
            onChange={(event) => setPhone(event.target.value)}
            placeholder="Phone number"
            type="tel"
            value={phone}
          />
        </label>
        {validationError && <p className="form-error" role="alert">{validationError}</p>}
        <div className="form-actions">
          <button className="button button-primary" type="submit">Register patient</button>
          <Link className="button button-secondary" to="/patients/lookup">Cancel</Link>
        </div>
      </form>
    </section>
  )
}

export default PatientRegistrationForm
