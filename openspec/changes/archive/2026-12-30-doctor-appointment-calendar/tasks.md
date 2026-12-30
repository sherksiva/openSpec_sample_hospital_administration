# Tasks

## 1. Add the doctor calendar route and month grid

- [x] 1.1 Add a doctor-only Calendar navigation item and protected calendar route with an accessible Monday-first month grid, current IST month/date defaults, and unrestricted previous/next navigation; verify doctor access, patient/signed-out denial, and month navigation in calendar workflow tests.
- [x] 1.2 Document the Calendar route, date navigation, and browser-local limitation in the README; verify the walkthrough accurately describes the new doctor view.

## 2. Show appointments for selected dates

- [x] 2.1 Derive appointment counts and selected-date results from the signed-in doctor's appointments, showing patient, time in IST, status, and saved messages for booked/completed/declined records; verify workflow tests cover marked counts, time ordering, other-doctor exclusion, and an empty date.

## 3. Verify integration

- [x] 3.1 Run the full test suite, lint, and production build; verify all checks pass with calendar coverage included.
