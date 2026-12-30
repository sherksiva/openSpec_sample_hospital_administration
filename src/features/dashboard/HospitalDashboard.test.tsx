import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { AppRoutes } from '../../app/AppRoutes'
import { RecordsProvider } from '../../app/RecordsProvider'

beforeEach(() => {
  window.localStorage.clear()
})

afterEach(cleanup)

describe('hospital dashboard', () => {
  it("summarizes patient and doctor counts and shows each doctor's status", async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <RecordsProvider>
          <AppRoutes />
        </RecordsProvider>
      </MemoryRouter>,
    )

    const patientSummary = await screen.findByRole('heading', { name: 'Registered patients' })
    expect(patientSummary.parentElement).toHaveTextContent('0')

    const availableSummary = screen.getByRole('heading', { name: 'Available doctors' })
    expect(availableSummary.parentElement).toHaveTextContent('3')
    const unavailableSummary = screen.getByRole('heading', { name: 'Doctors unavailable' })
    expect(unavailableSummary.parentElement).toHaveTextContent('2')
    expect(screen.getByText('Dr. Maya Chen')).toBeInTheDocument()
    expect(screen.getByText('Dr. Aisha Patel')).toBeInTheDocument()
  })

  it('links from the dashboard to patient registration and doctor directory', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <RecordsProvider>
          <AppRoutes />
        </RecordsProvider>
      </MemoryRouter>,
    )

    fireEvent.click(await screen.findByRole('link', { name: /Register a patient/ }))
    expect(await screen.findByRole('heading', { name: 'Register a patient' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('link', { name: 'Doctors' }))
    expect(await screen.findByRole('heading', { name: 'Doctor directory' })).toBeInTheDocument()
  })
})
