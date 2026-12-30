import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { AppRoutes } from './app/AppRoutes'
import { RecordsProvider } from './app/RecordsProvider'

afterEach(cleanup)

describe('application routes', () => {
  it.each([
    ['/', 'Hospital at a glance'],
    ['/patients/new', 'Register a patient'],
    ['/patients/lookup', 'Patient entry'],
    ['/doctors', 'Doctor directory'],
    ['/doctors/new', 'Add a doctor'],
    ['/patients/history', 'Patient history'],
  ])('renders the page at %s', async (path, heading) => {
    render(
      <MemoryRouter initialEntries={[path]}>
        <RecordsProvider><AppRoutes /></RecordsProvider>
      </MemoryRouter>,
    )

    expect(await screen.findByRole('heading', { name: heading })).toBeInTheDocument()
  })

  it('navigates between pages using the shared navigation', async () => {
    render(
      <MemoryRouter>
        <RecordsProvider><AppRoutes /></RecordsProvider>
      </MemoryRouter>,
    )

    fireEvent.click(await screen.findByRole('link', { name: 'Doctors' }))
    expect(await screen.findByRole('heading', { name: 'Doctor directory' })).toBeInTheDocument()
  })

  it('shows a useful not-found page for unknown routes', async () => {
    render(
      <MemoryRouter initialEntries={['/unknown']}>
        <RecordsProvider><AppRoutes /></RecordsProvider>
      </MemoryRouter>,
    )

    expect(await screen.findByRole('heading', { name: 'We could not find that page' })).toBeInTheDocument()
  })
})
