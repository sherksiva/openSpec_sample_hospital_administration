# Tasks

## 1. Patient Register ID Filtering

- [x] 1.1 Add a separate live patient-ID filter to the register, combine it with name and doctor filters, and preserve exact lookup; add tests for case-insensitive substring matching, combined filters, empty results, and clearing the ID filter, then verify with `npm test -- src/features/patients/PatientRegistry.test.tsx`.
- [x] 1.2 Update the README patient-entry descriptions to explain the live ID filter and retained exact lookup; verify the documented behavior matches the patient register.

## 2. Integration Verification

- [x] 2.1 Run `npm test`, `npm run build`, and `npm run lint`; verify all complete successfully.
