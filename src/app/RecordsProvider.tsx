import { useCallback, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { loadRecords, saveRecords, type RecordsState, type StorageLike } from '../services/recordStore'
import { RecordsContext } from './recordsContext'

type RecordsProviderProps = {
  children: ReactNode
  storage?: StorageLike
}

type RecordsProviderState = {
  records: RecordsState | null
  storageError: string | null
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Hospital records could not be loaded.'
}

function loadInitialState(storage?: StorageLike): RecordsProviderState {
  try {
    return { records: loadRecords(storage), storageError: null }
  } catch (error) {
    return { records: null, storageError: errorMessage(error) }
  }
}

export function RecordsProvider({ children, storage }: RecordsProviderProps) {
  const [state, setState] = useState<RecordsProviderState>(() => loadInitialState(storage))
  const { records, storageError } = state

  const updateRecords = useCallback((update: (current: RecordsState) => RecordsState) => {
    if (!records) {
      throw new Error('Hospital records are not ready to be updated.')
    }

    const updatedRecords = update(records)
    try {
      saveRecords(updatedRecords, storage)
      setState({ records: updatedRecords, storageError: null })
      return true
    } catch (error) {
      setState((current) => ({ ...current, storageError: errorMessage(error) }))
      return false
    }
  }, [records, storage])

  const value = useMemo(
    () => ({ records, storageError, updateRecords }),
    [records, storageError, updateRecords],
  )

  return <RecordsContext.Provider value={value}>{children}</RecordsContext.Provider>
}
