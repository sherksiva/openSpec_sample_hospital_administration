# Tasks

## 1. Application Foundation

- [x] 1.1 Scaffold the React TypeScript app with Vite, add React Router and Vitest/React Testing Library, and define `dev`, `build`, and `test` scripts; verify a clean dependency install and that `npm run build` and `npm test` succeed.
- [x] 1.2 Create the shared hospital layout, logo/name navigation, responsive design tokens, lazy-loaded route entries, and route loading/not-found states; verify route rendering and navigation with focused tests.
- [x] 1.3 Create `README.md` with setup commands, app scope, and an initial file-by-file project map; verify that documented setup commands work from a clean install.

## 2. Doctor Directory and Dashboard

- [x] 2.1 Define doctor and shared record types plus the local-storage service, seed at least five doctors only on first initialization, and surface storage errors; verify seed count, persistence, and error handling with unit tests.
- [x] 2.2 Implement the doctor directory, add-doctor form, required-field validation, and availability updates; verify valid/invalid submissions and saved availability changes with component tests.
- [x] 2.3 Implement the dashboard patient count, doctor availability roster and totals, and links to the requested workflows; verify dashboard values and navigation with component tests.
- [x] 2.4 Update `README.md` with doctor/dashboard behavior and descriptions of the new files; verify every documented route and key file matches the implementation.

## 3. Patient Registry and History

- [x] 3.1 Implement patient registration with generated unique IDs and validation, ID lookup with a registration route for misses, patient-name search, doctor assignment, and doctor-name filtering; verify each behavior and validation case with focused tests.
- [x] 3.2 Implement dated patient monitoring/history entries with optional recorded medicine details and a patient history view; verify populated and empty histories plus persistence after reload with focused tests.
- [x] 3.3 Update `README.md` with patient workflows, history fields, routes, and local-only data limitations; verify the documented fields and behaviors match the patient forms and history view.

## 4. Integration Verification

- [x] 4.1 Verify the end-to-end workflow across routes: register and find a patient, assign a doctor, add a dated history entry, and confirm the dashboard and history reflect saved data after reload.
- [x] 4.2 Verify the complete test suite and production build with `npm test` and `npm run build`, and check the dashboard, directory, forms, and history layout at phone, tablet, and desktop viewport widths.
