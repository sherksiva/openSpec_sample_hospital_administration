import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useRecords } from '../../app/useRecords'
import { createRecordId } from '../../services/ids'

function DoctorForm() {
  const navigate = useNavigate()
  const { records, updateRecords } = useRecords()
  const [name, setName] = useState('')
  const [specialty, setSpecialty] = useState('')
  const [availability, setAvailability] = useState<'available' | 'unavailable'>('available')
  const [validationError, setValidationError] = useState<string | null>(null)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmedName = name.trim()
    const trimmedSpecialty = specialty.trim()

    if (!trimmedName || !trimmedSpecialty) {
      setValidationError('Enter the doctor name and type to continue.')
      return
    }

    if (!records) {
      setValidationError('The doctor directory is not available yet. Try again after it loads.')
      return
    }

    const added = updateRecords((current) => ({
      ...current,
      doctors: [
        ...current.doctors,
        {
          id: createRecordId('doctor'),
          name: trimmedName,
          specialty: trimmedSpecialty,
          availability,
        },
      ],
    }))

    if (added) navigate('/doctors')
  }

  return (
    <section className="form-panel" aria-labelledby="add-doctor-title">
      <div className="section-toolbar">
        <div>
          <p className="eyebrow">Care team</p>
          <h1 id="add-doctor-title">Add a doctor</h1>
          <p>Enter the doctor's basic details and availability.</p>
        </div>
        <Link className="text-link" to="/doctors">Back to directory</Link>
      </div>
      <form className="record-form" noValidate onSubmit={handleSubmit}>
        <label className="field">
          <span>Doctor name</span>
          <input
            autoComplete="name"
            aria-required="true"
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Dr. Alex Morgan"
            value={name}
          />
        </label>
        <label className="field">
          <span>Doctor type</span>
          <input
            aria-required="true"
            onChange={(event) => setSpecialty(event.target.value)}
            placeholder="e.g. General Medicine"
            value={specialty}
          />
        </label>
        <label className="field">
          <span>Availability</span>
          <select
            onChange={(event) => setAvailability(event.target.value as 'available' | 'unavailable')}
            value={availability}
          >
            <option value="available">Available</option>
            <option value="unavailable">Unavailable</option>
          </select>
        </label>
        {validationError && <p className="form-error" role="alert">{validationError}</p>}
        <div className="form-actions">
          <button className="button button-primary" type="submit">Save doctor</button>
          <Link className="button button-secondary" to="/doctors">Cancel</Link>
        </div>
      </form>
    </section>
  )
}

export default DoctorForm
