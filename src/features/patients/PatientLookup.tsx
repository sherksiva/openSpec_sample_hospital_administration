import { useMemo, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useRecords } from '../../app/useRecords'
import { Field, Form, Input, Select } from '../../components/FormControls'
import type { Patient } from './types'

const noPatients: Patient[] = []

function formatExportTime(value: string): string {
  return new Date(value).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

function PatientLookup() {
  const { records, updateRecords } = useRecords()
  const [searchParams] = useSearchParams()
  const [patientIdQuery, setPatientIdQuery] = useState(searchParams.get('patientId') ?? '')
  const [patientNameQuery, setPatientNameQuery] = useState('')
  const [patientListIdFilter, setPatientListIdFilter] = useState('')
  const [doctorFilter, setDoctorFilter] = useState('')
  const [selectedPatientOverride, setSelectedPatientOverride] = useState<{ id: string | null } | null>(null)
  const [lookupError, setLookupError] = useState<string | null>(null)
  const [assignmentChoice, setAssignmentChoice] = useState<{ patientId: string; doctorId: string } | null>(null)
  const [assignmentNotice, setAssignmentNotice] = useState<{ patientId: string; message: string } | null>(null)

  const patients = records?.patients ?? noPatients
  const requestedPatientId = searchParams.get('patientId')?.trim().toLowerCase()
  const requestedPatient = requestedPatientId
    ? patients.find((patient) => patient.id.toLowerCase() === requestedPatientId)
    : undefined
  const selectedPatientId = selectedPatientOverride !== null
    ? selectedPatientOverride.id
    : requestedPatient?.id ?? null
  const selectedPatient = patients.find((patient) => patient.id === selectedPatientId) ?? null
  const assignedDoctorId = assignmentChoice && selectedPatient
    && assignmentChoice.patientId === selectedPatient.id
    ? assignmentChoice.doctorId
    : selectedPatient?.doctorId ?? ''
  const normalizedPatientListIdFilter = patientListIdFilter.trim().toLowerCase()
  const visiblePatients = useMemo(() => patients.filter((patient) => {
    const matchesId = patient.id.toLowerCase().includes(normalizedPatientListIdFilter)
    const matchesName = patient.fullName.toLowerCase().includes(patientNameQuery.trim().toLowerCase())
    const matchesDoctor = !doctorFilter || patient.doctorId === doctorFilter
    return matchesId && matchesName && matchesDoctor
  }), [patients, normalizedPatientListIdFilter, patientNameQuery, doctorFilter])

  function handleLookup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const query = patientIdQuery.trim().toLowerCase()
    const patient = patients.find((item) => item.id.toLowerCase() === query)

    if (!patient) {
      setSelectedPatientOverride({ id: null })
      setLookupError('No patient was found with that ID.')
      setAssignmentNotice(null)
      return
    }

    setSelectedPatientOverride({ id: patient.id })
    setLookupError(null)
    setAssignmentNotice(null)
  }

  function openPatient(patient: Patient) {
    setPatientIdQuery(patient.id)
    setSelectedPatientOverride({ id: patient.id })
    setLookupError(null)
    setAssignmentNotice(null)
  }

  function saveAssignment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selectedPatient) return

    const saved = updateRecords((current) => ({
      ...current,
      patients: current.patients.map((patient) => (
        patient.id === selectedPatient.id
          ? { ...patient, doctorId: assignedDoctorId || null }
          : patient
      )),
    }))

    if (saved) {
      setAssignmentChoice({ patientId: selectedPatient.id, doctorId: assignedDoctorId })
      setAssignmentNotice({ patientId: selectedPatient.id, message: 'Doctor assignment saved.' })
    }
  }

  const assignedDoctor = records?.doctors.find((doctor) => doctor.id === selectedPatient?.doctorId)

  return (
    <>
      <section className="page-heading">
        <p className="eyebrow">Patient care</p>
        <h1>Patient entry</h1>
        <p>Find a patient by ID, search the register by name, or assign a doctor.</p>
      </section>

      <section className="lookup-panel" aria-labelledby="patient-id-lookup-title">
        <div>
          <h2 id="patient-id-lookup-title">Look up by patient ID</h2>
          <p>Enter the ID shown when the patient was registered.</p>
        </div>
        <Form className="lookup-form" noValidate onSubmit={handleLookup}>
          <Field label="Patient ID">
            <Input
              aria-required="true"
              onChange={(event) => setPatientIdQuery(event.target.value)}
              placeholder="e.g. Scan patient ID from QR code..."
              value={patientIdQuery}
            />
          </Field>
          <button className="button button-primary" type="submit">Find patient</button>
        </Form>
        {lookupError && (
          <div className="lookup-error" role="alert">
            <span>{lookupError}</span>
            <Link to="/patients/new">Register a patient</Link>
          </div>
        )}
      </section>

      <div className="patient-workspace">
        <section className="patient-list-panel" aria-labelledby="patient-list-title">
          <div className="patient-list-heading">
            <div>
              <h2 id="patient-list-title">Patient register</h2>
              <p>{patients.length} patients saved</p>
            </div>
            <Link className="text-link" to="/patients/new">Register new</Link>
          </div>
          <Field className="patient-search-field" label="Search by patient name">
            <span className="patient-search-control">
              <Input
                onChange={(event) => setPatientNameQuery(event.target.value)}
                placeholder="Type a patient name"
                value={patientNameQuery}
              />
              <button
                aria-label="Clear search"
                className="button button-secondary"
                disabled={!patientNameQuery}
                onClick={() => setPatientNameQuery('')}
                type="button"
              >
                Clear
              </button>
            </span>
          </Field>
          <Field className="patient-search-field" label="Filter by patient ID">
            <span className="patient-search-control">
              <Input
                onChange={(event) => setPatientListIdFilter(event.target.value)}
                placeholder="Type part of a patient ID"
                value={patientListIdFilter}
              />
              <button
                aria-label="Clear patient ID filter"
                className="button button-secondary"
                disabled={!patientListIdFilter}
                onClick={() => setPatientListIdFilter('')}
                type="button"
              >
                Clear
              </button>
            </span>
          </Field>
          <Field className="patient-filter-field" label="Filter by doctor">
            <Select onChange={(event) => setDoctorFilter(event.target.value)} value={doctorFilter}>
              <option value="">All doctors</option>
              {records?.doctors.map((doctor) => (
                <option key={doctor.id} value={doctor.id}>{doctor.name}</option>
              ))}
            </Select>
          </Field>
          <div className="patient-list">
            {visiblePatients.map((patient) => {
              const doctor = records?.doctors.find((item) => item.id === patient.doctorId)
              return (
                <article className="patient-list-item" key={patient.id}>
                  <div>
                    <strong>{patient.fullName}</strong>
                    <span>{patient.id}</span>
                    <small>{doctor?.name ?? 'No doctor assigned'}</small>
                  </div>
                  <button className="text-link-button" onClick={() => openPatient(patient)} type="button">
                    View
                  </button>
                </article>
              )
            })}
            {records && visiblePatients.length === 0 && (
              <p className="empty-list">No matching patients. Register a patient to get started.</p>
            )}
          </div>
        </section>

        <section className="patient-detail-panel" aria-labelledby="patient-detail-title">
          <h2 id="patient-detail-title">Patient details</h2>
          {selectedPatient ? (
            <>
              <div className="patient-detail-header">
                <div>
                  <p className="eyebrow">Patient ID</p>
                  <strong className="patient-id">{selectedPatient.id}</strong>
                </div>
                <Link
                  className="text-link"
                  to={`/patients/history?patientId=${encodeURIComponent(selectedPatient.id)}`}
                >
                  View history
                </Link>
              </div>
              <dl className="patient-facts">
                <div><dt>Name</dt><dd>{selectedPatient.fullName}</dd></div>
                <div><dt>Date of birth</dt><dd>{selectedPatient.dateOfBirth}</dd></div>
                <div><dt>Contact</dt><dd>{selectedPatient.phone}</dd></div>
                <div><dt>Assigned doctor</dt><dd>{assignedDoctor?.name ?? 'No doctor assigned'}</dd></div>
              </dl>
              <section aria-label="Patient export history" className="patient-export-history">
                <h3>Export history</h3>
                {selectedPatient.exportHistory?.length ? (
                  <ul>
                    {[...selectedPatient.exportHistory]
                      .sort((left, right) => Date.parse(right) - Date.parse(left))
                      .map((timestamp) => (
                        <li key={timestamp}>
                          <time dateTime={timestamp}>{formatExportTime(timestamp)}</time>
                        </li>
                      ))}
                  </ul>
                ) : (
                  <p>No export history is available for this patient.</p>
                )}
              </section>
              <Form className="assignment-form" onSubmit={saveAssignment}>
                <Field label="Assign a doctor">
                  <Select
                    onChange={(event) => setAssignmentChoice({
                      patientId: selectedPatient.id,
                      doctorId: event.target.value,
                    })}
                    value={assignedDoctorId}
                  >
                    <option value="">No doctor assigned</option>
                    {records?.doctors.map((doctor) => (
                      <option key={doctor.id} value={doctor.id}>{doctor.name} · {doctor.specialty}</option>
                    ))}
                  </Select>
                </Field>
                <button className="button button-primary" type="submit">Save assignment</button>
                {assignmentNotice?.patientId === selectedPatient.id && (
                  <p className="success-inline" role="status">{assignmentNotice.message}</p>
                )}
              </Form>
            </>
          ) : (
            <p className="empty-state">Find or select a patient to view their details.</p>
          )}
        </section>
      </div>
    </>
  )
}

export default PatientLookup
