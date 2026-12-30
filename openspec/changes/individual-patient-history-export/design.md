# Design

## Context

See [proposal.md](./proposal.md) for motivation and [patient-record-export spec](./specs/patient-record-export/spec.md) for requirements. `PatientHistory.tsx` already resolves a selected patient from the patient selector or `patientId` route parameter. The current export snapshots every patient and appends its timestamp to every patient record through `updateRecords`; the browser print view and per-patient export history are already implemented.

## Goals / Non-Goals

**Goals:**
- Use the same resolved selection for printable content and export-history persistence.
- Make the selected-patient versus whole-register scope clear before staff activate export.

**Non-Goals:**
- Add separate export buttons, new storage fields, a PDF dependency, or changes to the Patient details export-history display.
- Change print layout, history-entry content, or storage-error handling.

## Decisions

### Derive a single export target from the current selection

At activation, build the export snapshot from `[selectedPatient]` when a patient is selected, otherwise from all patients. Use those snapshot IDs to scope the `updateRecords` append operation, so only included patients receive the shared generated-at timestamp. This keeps printed content and its audit log aligned. Separate individual and bulk buttons were considered, but the user specified that the whole register should be exported when no patient is selected; one action with conditional scope matches that workflow without duplicate controls.

### Label the export action by its current scope

Show a selected-patient export label when a patient is selected and a whole-register label otherwise. Selection continues to mean the resolved patient in the existing dropdown or route parameter, not a name-search query alone. Clear labels make the fallback to all records visible before printing.

### Reuse the existing print and persistence flow

Keep the current generated-at timestamp, print-only snapshot, browser print dialog, storage update, and failure behavior. No data migration is needed because each patient already has an optional export-history array.

## Risks / Trade-offs

- [A staff member may not realize that searching by name alone does not select a patient] → Keep the export label tied to the actual selected patient, and make the all-register label explicit when no patient is selected.
- [The selected patient could be missing from the current records] → Derive the target from the existing resolved selection; if no current patient matches, use the whole-register scope and display its label.
- [Persistence failure could otherwise produce an unlogged export] → Preserve the existing behavior that only sets the print snapshot after `updateRecords` succeeds.

## Migration Plan

No data migration is required. Existing export timestamps remain unchanged. Rollback restores the current whole-register export behavior without changing stored records.
