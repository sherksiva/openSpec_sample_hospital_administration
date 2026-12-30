# Proposal

## Why

Staff can add and review dated monitoring and medicine entries for a patient, but cannot correct or remove an entry after saving it. Adding per-entry management will let staff maintain an accurate history while keeping each new entry attached to the selected existing patient.

## What Changes

- Preserve the history form's date field, default it to the current local date, and allow staff to choose another date.
- Automatically capture and display the local time when a new history entry is saved, label it **Event time**, and do not provide a manual time field or a second saved-at value.
- Allow multiple dated entries, including entries on the same date, to be added to a selected patient's history.
- Add a Manage action for saved history entries so staff can edit or delete an individual entry and its monitoring and optional medicine details.
- Keep existing patient selection, history display, and browser-local persistence behavior, including compatibility with entries saved before timestamps are introduced.

## Capabilities

### New Capabilities

- `patient-history`: Add, review, edit, and delete dated monitoring and medicine entries for an existing patient.

### Modified Capabilities

None. The project has no canonical specs in `openspec/specs`; the earlier patient-records definition is only present in the initial architecture change.

## Impact

- `src/features/patients/PatientHistory.tsx`, `src/features/patients/types.ts`, and `src/services/recordStore.ts`, with tests for timestamp capture, its Event time label, and entry management.
- Existing browser local-storage records remain readable; no new external service or dependency is expected.
- README documentation for the patient-history workflow.
