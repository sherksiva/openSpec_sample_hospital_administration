# Proposal

## Why

Staff need to print one patient's history without including unrelated patient records, while still retaining a way to print the full register. Making export scope follow patient selection supports both workflows from the Patient history page.

## What Changes

- Make the Patient history export action selection-aware: print only the selected patient's history when a patient is selected; print all patient histories when no patient is selected.
- Keep the existing browser print dialog, generated-at timestamp, and printable history details for either scope.
- Append the export timestamp only to patients included in that export, preserving prior timestamps and storage-error behavior.

## Capabilities

### New Capabilities

- `patient-record-export`: Extend the export behavior with selected-patient and whole-register scopes. The repository has no canonical specs under `openspec/specs`; the completed export change introduced this capability in its change-local spec.

### Modified Capabilities

None. There is no canonical capability spec to modify under `openspec/specs`.

## Impact

- `src/features/patients/PatientHistory.tsx` and `PatientHistory.test.tsx` for selection-aware export scope, print contents, and timestamp persistence.
- `README.md` for the updated export behavior.
- No storage schema change, new dependency, backend, or changes to Patient details; the existing per-patient export history supports recording only included patients.
