import { useContext } from 'react'
import { RecordsContext } from './recordsContext'

export function useRecords() {
  const context = useContext(RecordsContext)
  if (!context) {
    throw new Error('useRecords must be used inside a RecordsProvider.')
  }
  return context
}
