# Tasks

## 1. Appointment data and decline rules

- [x] 1.1 Extend appointment records with optional patient and doctor messages plus a declined status, and migrate valid v1/v2 data to v3 without losing appointments or sessions; verify with focused migration and validation tests.
- [x] 1.2 Add doctor-owned decline behavior and preserve declined slot occupancy; verify booked-only transitions, wrong-doctor rejection, and unavailable declined slots with focused domain tests.

## 2. Booking notes and doctor decline

- [x] 2.1 Add an optional patient booking message and show it on the assigned doctor's appointment; verify with a patient-to-doctor workflow test and document the note in README.md.
- [x] 2.2 Let the assigned doctor decline a booked visit with an optional message while retaining it in the doctor list; verify both message/no-message flows and document the decline action in README.md.

## 3. Patient appointment updates

- [x] 3.1 Add a role-protected patient appointments view and navigation showing only that patient's statuses and decline messages; verify ownership, declined feedback, and booking visibility with workflow tests, and document the view in README.md.

## 4. Integration verification

- [x] 4.1 Run the full test suite, production build, and lint; verify all checks pass with v1/v2 migrations, booking notes, doctor declines, and patient updates integrated.
