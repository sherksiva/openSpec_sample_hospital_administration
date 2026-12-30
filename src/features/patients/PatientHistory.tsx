import { useEffect, useRef, useState, type FormEvent } from 'react'
import { createPortal } from 'react-dom'
import { useSearchParams } from 'react-router-dom'
import { useRecords } from '../../app/useRecords'
import PageHeading from '../../components/PageHeading'
import { createRecordId } from '../../services/ids'
import type { Patient, PatientHistoryEntry } from './types'

type PatientHistoryPrintSnapshot = {
  generatedAt: string
  patients: Patient[]
}

function localDateValue(): string {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function formatHistoryDate(value: string): string {
  return new Date(`${value}T00:00:00`).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function formatHistoryTime(value: string): string {
  return new Date(value).toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  })
}

function formatExportDateTime(value: string): string {
  return new Date(value).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

function PatientHistory() {
  const { records, updateRecords } = useRecords()
  const [searchParams] = useSearchParams()
  const requestedPatientId = searchParams.get('patientId') ?? ''
  const [selectedPatientOverride, setSelectedPatientOverride] = useState<{ id: string } | null>(null)
  const selectedPatientId = selectedPatientOverride?.id ?? requestedPatientId
  const [patientQuery, setPatientQuery] = useState('')
  const [date, setDate] = useState(localDateValue)
  const [observation, setObservation] = useState('')
  const [medicineName, setMedicineName] = useState('')
  const [dose, setDose] = useState('')
  const [instructions, setInstructions] = useState('')
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null)
  const [managingEntryId, setManagingEntryId] = useState<string | null>(null)
  const [deletingEntryId, setDeletingEntryId] = useState<string | null>(null)
  const [validationError, setValidationError] = useState<string | null>(null)
  const [savedNotice, setSavedNotice] = useState<string | null>(null)
  const [printSnapshot, setPrintSnapshot] = useState<PatientHistoryPrintSnapshot | null>(null)
  const printRequested = useRef(false)

  const patients = records?.patients ?? []
  const selectedPatient = patients.find((patient) => patient.id === selectedPatientId) ?? null
  const matchingPatients = patients.filter((patient) => (
    patient.fullName.toLowerCase().includes(patientQuery.trim().toLowerCase())
  ))

  useEffect(() => {
    function finishPrinting() {
      setPrintSnapshot(null)
      printRequested.current = false
    }

    window.addEventListener('afterprint', finishPrinting)
    return () => window.removeEventListener('afterprint', finishPrinting)
  }, [])

  useEffect(() => {
    if (!printSnapshot || printRequested.current) return
    printRequested.current = true
    window.print()
  }, [printSnapshot])

  function exportPatientHistories() {
    const generatedAt = new Date().toISOString()
    const snapshotPatients = patients.map((patient) => ({
      ...patient,
      history: [...patient.history],
    }))
    const saved = updateRecords((current) => ({
      ...current,
      patients: current.patients.map((patient) => ({
        ...patient,
        exportHistory: [...(patient.exportHistory ?? []), generatedAt],
      })),
    }))

    if (saved) setPrintSnapshot({ generatedAt, patients: snapshotPatients })
  }

  function cancelEdit() {
    setEditingEntryId(null)
    setDate(localDateValue())
    setObservation('')
    setMedicineName('')
    setDose('')
    setInstructions('')
    setValidationError(null)
    setManagingEntryId(null)
    setDeletingEntryId(null)
  }

  function startEditing(entry: PatientHistoryEntry) {
    setEditingEntryId(entry.id)
    setDate(entry.date)
    setObservation(entry.observation)
    setMedicineName(entry.medicineName ?? '')
    setDose(entry.dose ?? '')
    setInstructions(entry.instructions ?? '')
    setValidationError(null)
    setSavedNotice(null)
    setManagingEntryId(null)
    setDeletingEntryId(null)
  }

  function deleteEntry(entryId: string) {
    if (!selectedPatient) return

    const saved = updateRecords((current) => ({
      ...current,
      patients: current.patients.map((patient) => (
        patient.id === selectedPatient.id
          ? { ...patient, history: patient.history.filter((entry) => entry.id !== entryId) }
          : patient
      )),
    }))

    if (saved) {
      setManagingEntryId(null)
      setDeletingEntryId(null)
      setSavedNotice('History entry deleted.')
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmedObservation = observation.trim()
    const trimmedMedicineName = medicineName.trim()
    const trimmedDose = dose.trim()
    const trimmedInstructions = instructions.trim()

    if (!selectedPatient) {
      setValidationError('Select a patient before adding a history entry.')
      return
    }

    if (!date || !trimmedObservation) {
      setValidationError('Enter a date and monitoring note to continue.')
      return
    }

    if (!trimmedMedicineName && (trimmedDose || trimmedInstructions)) {
      setValidationError('Enter a medicine name when adding dose or instructions.')
      return
    }

    if (editingEntryId) {
      if (!selectedPatient.history.some((entry) => entry.id === editingEntryId)) {
        setValidationError('This history entry is no longer available.')
        return
      }

      const saved = updateRecords((current) => ({
        ...current,
        patients: current.patients.map((patient) => (
          patient.id === selectedPatient.id
            ? {
                ...patient,
                history: patient.history.map((entry) => (
                  entry.id === editingEntryId
                    ? {
                        ...entry,
                        date,
                        observation: trimmedObservation,
                        medicineName: trimmedMedicineName || undefined,
                        dose: trimmedMedicineName ? trimmedDose || undefined : undefined,
                        instructions: trimmedMedicineName ? trimmedInstructions || undefined : undefined,
                      }
                    : entry
                )),
              }
            : patient
        )),
      }))

      if (saved) {
        cancelEdit()
        setSavedNotice('History entry updated.')
      }
      return
    }

    const entry: PatientHistoryEntry = {
      id: createRecordId('history'),
      date,
      recordedAt: new Date().toISOString(),
      observation: trimmedObservation,
      ...(trimmedMedicineName ? { medicineName: trimmedMedicineName } : {}),
      ...(trimmedDose ? { dose: trimmedDose } : {}),
      ...(trimmedInstructions ? { instructions: trimmedInstructions } : {}),
    }

    const saved = updateRecords((current) => ({
      ...current,
      patients: current.patients.map((patient) => (
        patient.id === selectedPatient.id
          ? { ...patient, history: [...patient.history, entry] }
          : patient
      )),
    }))

    if (saved) {
      setObservation('')
      setMedicineName('')
      setDose('')
      setInstructions('')
      setValidationError(null)
      setSavedNotice('History entry saved.')
    }
  }

  return (
    <>
      <PageHeading
        description="Select a patient to add or review dated monitoring and medicine records."
        eyebrow="Patient care"
        title="Patient history"
      />
      {records ? (
        <section className="history-workspace">
          <div className="history-export-actions">
            <button
              className="button button-primary"
              disabled={Boolean(printSnapshot)}
              onClick={exportPatientHistories}
              type="button"
            >
              Export all patient histories (PDF)
            </button>
          </div>
          <div className="history-patient-select">
            <label className="field">
              <span>Search patient by name</span>
              <input
                onChange={(event) => {
                  setPatientQuery(event.target.value)
                  setSelectedPatientOverride({ id: '' })
                  cancelEdit()
                  setSavedNotice(null)
                }}
                placeholder="Type a patient name"
                value={patientQuery}
              />
            </label>
            <label className="field">
              <span>Select patient</span>
              <select
                onChange={(event) => {
                  setSelectedPatientOverride({ id: event.target.value })
                  cancelEdit()
                  setSavedNotice(null)
                  setValidationError(null)
                }}
                value={selectedPatientId}
              >
                <option value="">Choose a patient</option>
                {matchingPatients.map((patient) => (
                  <option key={patient.id} value={patient.id}>{patient.fullName} · {patient.id}</option>
                ))}
              </select>
            </label>
          </div>

          {selectedPatient ? (
            <div className="history-columns">
              <section className="history-entry-panel" aria-labelledby="add-history-title">
                <div className="panel-heading">
                  <div>
                    <h2 id="add-history-title">{editingEntryId ? 'Edit monitoring entry' : 'Add monitoring entry'}</h2>
                    <p>For {selectedPatient.fullName}</p>
                  </div>
                </div>
                <form className="record-form" noValidate onSubmit={handleSubmit}>
                  <label className="field">
                    <span>Entry date</span>
                    <input
                      aria-required="true"
                      onChange={(event) => setDate(event.target.value)}
                      type="date"
                      value={date}
                    />
                  </label>
                  <label className="field">
                    <span>Monitoring note</span>
                    <textarea
                      aria-required="true"
                      onChange={(event) => setObservation(event.target.value)}
                      placeholder="Record the patient's monitoring details"
                      value={observation}
                    />
                  </label>
                  <fieldset className="medicine-fields">
                    <legend>Medicine details <span>(optional)</span></legend>
                    <p>Record only the details provided by the care team. This app does not give medical advice.</p>
                    <label className="field">
                      <span>Medicine name</span>
                      <input
                        onChange={(event) => setMedicineName(event.target.value)}
                        value={medicineName}
                      />
                    </label>
                    <label className="field">
                      <span>Dose</span>
                      <input
                        onChange={(event) => setDose(event.target.value)}
                        value={dose}
                      />
                    </label>
                    <label className="field">
                      <span>Instructions</span>
                      <textarea
                        onChange={(event) => setInstructions(event.target.value)}
                        value={instructions}
                      />
                    </label>
                  </fieldset>
                  {validationError && <p className="form-error" role="alert">{validationError}</p>}
                  {savedNotice && <p className="success-inline" role="status">{savedNotice}</p>}
                  <div className="form-actions">
                    <button className="button button-primary" type="submit">
                      {editingEntryId ? 'Save changes' : 'Save history entry'}
                    </button>
                    {editingEntryId && (
                      <button className="button button-secondary" onClick={cancelEdit} type="button">
                        Cancel edit
                      </button>
                    )}
                  </div>
                </form>
              </section>

              <section className="history-list-panel" aria-labelledby="history-list-title">
                <div className="panel-heading">
                  <div>
                    <h2 id="history-list-title">History for {selectedPatient.fullName}</h2>
                    <p>{selectedPatient.history.length} dated entries</p>
                  </div>
                </div>
                {selectedPatient.history.length ? (
                  <div className="history-list">
                    {[...selectedPatient.history]
                      .sort((left, right) => right.date.localeCompare(left.date))
                      .map((entry) => (
                        <article className="history-entry" key={entry.id}>
                          <div className="history-entry-timestamps">
                            <time dateTime={entry.date}>{formatHistoryDate(entry.date)}</time>
                            {entry.recordedAt && (
                              <time dateTime={entry.recordedAt}>Event time: {formatHistoryTime(entry.recordedAt)}</time>
                            )}
                          </div>
                          <p>{entry.observation}</p>
                          <div className="history-entry-management">
                            <button
                              aria-controls={`history-entry-actions-${entry.id}`}
                              aria-expanded={managingEntryId === entry.id}
                              className="button button-subtle"
                              disabled={Boolean(editingEntryId)}
                              onClick={() => {
                                setManagingEntryId(managingEntryId === entry.id ? null : entry.id)
                                setDeletingEntryId(null)
                              }}
                              type="button"
                            >
                              Manage
                            </button>
                            {managingEntryId === entry.id && (
                              <div className="history-entry-actions" id={`history-entry-actions-${entry.id}`}>
                                {deletingEntryId === entry.id ? (
                                  <div className="history-entry-delete-confirmation" role="group" aria-label="Confirm history entry deletion">
                                    <span>Delete this entry?</span>
                                    <button
                                      className="text-link-button"
                                      onClick={() => deleteEntry(entry.id)}
                                      type="button"
                                    >
                                      Confirm delete
                                    </button>
                                    <button
                                      className="text-link-button"
                                      onClick={() => setDeletingEntryId(null)}
                                      type="button"
                                    >
                                      Cancel delete
                                    </button>
                                  </div>
                                ) : (
                                  <>
                                    <button
                                      className="text-link-button"
                                      onClick={() => startEditing(entry)}
                                      type="button"
                                    >
                                      Edit history entry
                                    </button>
                                    <button
                                      className="text-link-button"
                                      onClick={() => setDeletingEntryId(entry.id)}
                                      type="button"
                                    >
                                      Delete history entry
                                    </button>
                                  </>
                                )}
                              </div>
                            )}
                          </div>
                          {entry.medicineName && (
                            <div className="medicine-record">
                              <strong>{entry.medicineName}</strong>
                              {entry.dose && <span>Dose: {entry.dose}</span>}
                              {entry.instructions && <span>{entry.instructions}</span>}
                              <small>Recorded details only; not medical advice.</small>
                            </div>
                          )}
                        </article>
                      ))}
                  </div>
                ) : (
                  <p className="empty-state">No history entries are available for this patient.</p>
                )}
              </section>
            </div>
          ) : patients.length ? (
            <p className="empty-state">Choose a patient to view or add their history.</p>
          ) : (
            <p className="empty-state">No patients are registered yet. Register a patient before adding history.</p>
          )}
        </section>
      ) : (
        <p className="empty-state" role="status">Loading patient records...</p>
      )}
      {printSnapshot && createPortal(
        <section aria-label="Printable patient histories" className="patient-history-print-export">
          <header className="patient-history-print-header">
            <h1>Cedar Grove Hospital · Patient histories</h1>
            <p>Generated at: <time dateTime={printSnapshot.generatedAt}>{formatExportDateTime(printSnapshot.generatedAt)}</time></p>
          </header>
          {printSnapshot.patients.length ? (
            printSnapshot.patients.map((patient) => (
              <article className="patient-history-print-record" key={patient.id}>
                <h2>{patient.fullName}</h2>
                <p>Patient ID: {patient.id}</p>
                {patient.history.length ? (
                  <div className="patient-history-print-entries">
                    {[...patient.history]
                      .sort((left, right) => right.date.localeCompare(left.date))
                      .map((entry) => (
                        <article className="patient-history-print-entry" key={entry.id}>
                          <h3>{formatHistoryDate(entry.date)}</h3>
                          {entry.recordedAt && (
                            <p>Event time: <time dateTime={entry.recordedAt}>{formatHistoryTime(entry.recordedAt)}</time></p>
                          )}
                          <p>{entry.observation}</p>
                          {entry.medicineName && (
                            <div>
                              <strong>{entry.medicineName}</strong>
                              {entry.dose && <p>Dose: {entry.dose}</p>}
                              {entry.instructions && <p>{entry.instructions}</p>}
                            </div>
                          )}
                        </article>
                      ))}
                  </div>
                ) : (
                  <p>No history entries are available for this patient.</p>
                )}
              </article>
            ))
          ) : (
            <p>No patient records are available.</p>
          )}
        </section>,
        document.body,
      )}
    </>
  )
}

export default PatientHistory
