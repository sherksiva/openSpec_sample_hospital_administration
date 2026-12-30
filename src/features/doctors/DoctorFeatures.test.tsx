import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { AppRoutes } from '../../app/AppRoutes'
import { RecordsProvider } from '../../app/RecordsProvider'
import { RECORDS_STORAGE_KEY } from '../../services/recordStore'

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <RecordsProvider>
        <AppRoutes />
      </RecordsProvider>
    </MemoryRouter>,
  )
}

beforeEach(() => {
  window.localStorage.clear()
})

afterEach(cleanup)

describe('doctor directory and form', () => {
  it('shows at least five seeded doctors and persists availability updates', async () => {
    renderAt('/doctors')

    expect(await screen.findByText('5 doctors in the directory')).toBeInTheDocument()
    const mayaCard = screen.getByText('Dr. Maya Chen').closest('article')
    expect(mayaCard).not.toBeNull()
    expect(within(mayaCard as HTMLElement).getByText('Available')).toBeInTheDocument()

    fireEvent.click(within(mayaCard as HTMLElement).getByRole('button', { name: 'Mark unavailable' }))

    expect(within(mayaCard as HTMLElement).getByText('Unavailable')).toBeInTheDocument()
    const savedRecords = JSON.parse(window.localStorage.getItem(RECORDS_STORAGE_KEY) ?? '{}')
    expect(savedRecords.doctors[0].availability).toBe('unavailable')
  })

  it('validates required details and adds a doctor to the directory', async () => {
    renderAt('/doctors/new')

    fireEvent.click(await screen.findByRole('button', { name: 'Save doctor' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Enter the doctor name and type')

    fireEvent.change(screen.getByLabelText('Doctor name'), { target: { value: 'Dr. Alex Morgan' } })
    fireEvent.change(screen.getByLabelText('Doctor type'), { target: { value: 'Dermatology' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save doctor' }))

    expect(await screen.findByText('Dr. Alex Morgan')).toBeInTheDocument()
    expect(screen.getByText('6 doctors in the directory')).toBeInTheDocument()
  })
})
