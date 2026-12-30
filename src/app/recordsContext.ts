import { createContext } from 'react'
import type { RecordsState } from '../services/recordStore'

export type RecordsContextValue = {
  records: RecordsState | null
  storageError: string | null
  updateRecords: (update: (current: RecordsState) => RecordsState) => boolean
}

export const RecordsContext = createContext<RecordsContextValue | null>(null)
