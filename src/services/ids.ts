export function createRecordId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

export function createPatientId(existingIds: ReadonlySet<string>): string {
  const timestamp = Date.now().toString(36).toUpperCase()
  let attempt = 0

  while (true) {
    const randomPart = Math.random().toString(36).slice(2, 8).toUpperCase()
    const suffix = attempt === 0 ? '' : `-${attempt}`
    const id = `CGH-${timestamp}-${randomPart}${suffix}`
    if (!existingIds.has(id)) return id
    attempt += 1
  }
}
