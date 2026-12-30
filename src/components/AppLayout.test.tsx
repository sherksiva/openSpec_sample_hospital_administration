import { act, cleanup, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { lazy, type ComponentType } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { RecordsProvider } from '../app/RecordsProvider'
import AppLayout from './AppLayout'

afterEach(cleanup)

function LoadedRoute() {
  return <h1>Loaded route</h1>
}

describe('AppLayout', () => {
  it('keeps shared navigation visible while a route is loading', async () => {
    let resolveRoute: (module: { default: ComponentType }) => void = () => {}
    const DeferredRoute = lazy(
      () => new Promise<{ default: ComponentType }>((resolve) => {
        resolveRoute = resolve
      }),
    )

    render(
      <MemoryRouter>
        <RecordsProvider>
          <Routes>
            <Route element={<AppLayout />}>
              <Route index element={<DeferredRoute />} />
            </Route>
          </Routes>
        </RecordsProvider>
      </MemoryRouter>,
    )

    expect(await screen.findByRole('status')).toHaveTextContent('Loading page...')
    expect(screen.getByRole('navigation', { name: 'Main navigation' })).toBeInTheDocument()

    await act(async () => {
      resolveRoute({ default: LoadedRoute })
    })

    expect(await screen.findByRole('heading', { name: 'Loaded route' })).toBeInTheDocument()
  })
})
