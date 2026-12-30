# Tasks

## 1. Records and appointment domain

- [x] 1.1 Add appointment and demo-session types and migrate stored v1 doctor/patient records without data loss; verify with focused record-store migration and invalid-data tests.
- [x] 1.2 Implement IST weekday slot generation, availability filtering, booking conflict validation, and doctor-owned completion updates; verify slot boundaries, weekend/unavailable doctors, occupied slots, and ownership with focused domain tests.

## 2. Demo sign-in and role access

- [x] 2.1 Add role-and-identity sign-in, session restoration and revalidation, sign-out, and protected role-specific routes; verify doctor and patient sign-in, invalid identities, reload, and signed-out route access with focused workflow tests.
- [x] 2.2 Add role-appropriate navigation and a visible demo-only sign-in disclaimer; verify the correct links and disclaimer render for signed-out, doctor, and patient states, and document the local-demo sign-in limitation in README.md.

## 3. Patient booking and doctor appointments

- [x] 3.1 Add patient doctor/date selection and open-slot booking with clear empty and stale-slot feedback; verify a patient booking is persisted and removes that slot, and document the booking flow and IST schedule in README.md.
- [x] 3.2 Add the doctor's date/time-ordered appointment list and completion action while retaining completed items; verify only the signed-in doctor's appointments are shown and completed items remain visible with focused workflow tests.

## 4. Integration verification

- [x] 4.1 Run the full test suite and production build; verify both pass with the integrated sign-in, migration, booking, and doctor-completion workflows.
