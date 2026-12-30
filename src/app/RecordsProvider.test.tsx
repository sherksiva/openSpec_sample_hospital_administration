import { cleanup, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import AppLayout from '../components/AppLayout'
import { RecordsProvider } from './RecordsProvider'
import type { StorageLike } from '../services/recordStore'

afterEach(cleanup)

describe('RecordsProvider', () => {
  it('shows a visible error when browser storage cannot be read', async () => {
    const unavailableStorage: StorageLike = {
      getItem: () => { throw new Error('blocked') },
      setItem: () => undefined,
    }

    render(
      <MemoryRouter>
        <RecordsProvider storage={unavailableStorage}>
          <AppLayout />
        </RecordsProvider>
      </MemoryRouter>,
    )

    expect(await screen.findByRole('alert')).toHaveTextContent('could not be read')
  })
})
