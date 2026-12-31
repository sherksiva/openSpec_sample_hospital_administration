# Proposal

## Why

The patient register can currently be filtered by name and assigned doctor, while patient-ID lookup is an exact-match action separate from the list. Adding an ID filter to the register will let staff narrow the visible patient list by all or part of an ID without losing the existing exact lookup workflow.

## What Changes

- Add a separate live patient-ID filter to the patient register.
- Match entered text case-insensitively against any part of a patient's ID, consistent with the existing name search.
- Combine the ID filter with the existing name and doctor filters so records must satisfy every active filter.
- Keep the exact patient-ID lookup and its submit, details, and not-found behavior unchanged.

## Capabilities

### New Capabilities

- `patient-id-filtering`: Filter the patient register by a partial patient ID while retaining exact ID lookup.

### Modified Capabilities

None. The related archived `patient-records` capability is not present in the active spec inventory.

## Impact

- Patient register filter state and rendering in `src/features/patients/PatientLookup.tsx`.
- Patient registry workflow tests in `src/features/patients/PatientRegistry.test.tsx`.
- Patient lookup descriptions in `README.md`.
- No data model, dependency, or external API changes.
