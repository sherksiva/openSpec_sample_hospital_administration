import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useRecords } from '../app/useRecords'
import { Field, Form, Select } from '../components/FormControls'
import type { DemoSession } from '../features/auth/types'
import PageHeading from '../components/PageHeading'
import { getValidDemoSession, signInDemoUser } from '../services/demoSession'

function sessionPath(session: DemoSession) {
  return session.role === 'doctor' ? '/appointments' : '/appointments/book'
}

function SignInPage() {
  const { records, updateRecords } = useRecords()
  const [role, setRole] = useState<DemoSession['role']>('doctor')
  const [userId, setUserId] = useState('')
  const [error, setError] = useState('')
  const session = records ? getValidDemoSession(records) : null
  const accounts = role === 'doctor' ? records?.doctors ?? [] : records?.patients ?? []

  if (session) return <Navigate replace to={sessionPath(session)} />

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    try {
      updateRecords((current) => signInDemoUser(current, role, userId))
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Sign-in could not be completed.')
    }
  }

  return (
    <>
      <PageHeading
        description="Select an existing hospital record to enter the local demo."
        eyebrow="Demo access"
        title="Sign in"
      />
      <section className="content-section form-panel" aria-label="Demo sign-in">
        <p className="demo-notice" role="note">
          This local demo does not verify credentials and is not suitable for protecting real patient information.
        </p>
        <Form className="record-form" onSubmit={handleSubmit}>
          <Field label="Account type">
            <Select
              onChange={(event) => {
                setRole(event.target.value as DemoSession['role'])
                setUserId('')
                setError('')
              }}
              value={role}
            >
              <option value="doctor">Doctor</option>
              <option value="patient">Patient</option>
            </Select>
          </Field>
          <Field label={role === 'doctor' ? 'Doctor account' : 'Patient account'}>
            <Select onChange={(event) => setUserId(event.target.value)} value={userId}>
              <option value="">Select an account</option>
              {accounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {role === 'doctor' && 'name' in account ? account.name : 'fullName' in account ? account.fullName : ''}
                </option>
              ))}
            </Select>
          </Field>
          {role === 'patient' && accounts.length === 0 && (
            <p className="empty-state">
              No patient records are available. <Link to="/patients/new">Register a patient record</Link> first.
            </p>
          )}
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button button-primary" disabled={!userId || !records} type="submit">
            Sign in
          </button>
        </Form>
      </section>
    </>
  )
}

export default SignInPage
