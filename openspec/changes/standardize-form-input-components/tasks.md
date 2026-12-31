# Tasks

## 1. Shared Components

- [x] 1.1 Add typed shared `Form`, `Field`, `Input`, `Select`, and `Textarea` components that preserve native semantics and props; add focused tests for labels, roles, form submission, and forwarded attributes, and verify with `npm test -- src/components/FormControls.test.tsx`.
- [x] 1.2 Document the shared form-control components in the README project structure and verify the listed paths exist.

## 2. Feature Form Migration

- [x] 2.1 Migrate patient registration, patient lookup/assignment, patient history, and doctor entry controls to the shared components without changing labels, state handlers, validation, or layout; verify with `npm test -- src/features/patients/PatientRegistry.test.tsx src/features/patients/PatientHistory.test.tsx src/features/doctors/DoctorFeatures.test.tsx`.

## 3. Page Form Migration

- [x] 3.1 Migrate sign-in, patient appointment booking, and doctor appointment decline controls; preserve booking's non-submit grouping and existing behavior, and verify with `npm test -- src/app/AuthWorkflow.test.tsx src/app/PatientAppointmentWorkflow.test.tsx src/app/DoctorAppointmentWorkflow.test.tsx`.
- [x] 3.2 Confirm all 23 current native input/select/textarea call sites now use the shared components and native elements are rendered only by those shared components; verify by searching `src/` for `<input`, `<select`, and `<textarea`.

## 4. Integration Verification

- [x] 4.1 Run `npm test`, `npm run build`, and `npm run lint`; verify all complete successfully after the migration.
