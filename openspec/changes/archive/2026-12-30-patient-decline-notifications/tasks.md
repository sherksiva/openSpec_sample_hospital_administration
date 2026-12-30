# Tasks

## 1. Persist decline acknowledgement state

- [x] 1.1 Extend the appointment record model and validation with an optional acknowledgement timestamp for declined appointments; verify invalid timestamps and acknowledgement on non-declined appointments are rejected by record-store tests.
- [x] 1.2 Migrate v1, v2, and v3 browser-local registers to v4 while preserving existing records and sessions; verify prior migration tests and a v3 decline migration case pass.
- [x] 1.3 Add and test a patient-scoped acknowledgement operation that persists the timestamp without changing the declined appointment or message; verify storage-service tests cover repeated acknowledgement and unrelated appointments.

## 2. Show and acknowledge patient decline alerts

- [x] 2.1 Show each active patient's unacknowledged decline as an in-app alert in the shared patient experience, including doctor, original date/time, status, optional message, and an acknowledge action; verify patient workflow tests cover display, reload persistence, and patient isolation.
- [x] 2.2 Add a patient navigation badge derived from that patient's unacknowledged declines and refresh it after acknowledgement; verify workflow tests cover the correct count, zero-count absence, and count decrement.
- [x] 2.3 Keep acknowledged declines and messages visible in My appointments and document the browser-local in-app alert behavior in the README; verify appointment history workflow tests and documentation accurately describe the behavior and limits.

## 3. Verify integration

- [x] 3.1 Run the complete test suite, lint, and production build; verify all commands pass with the new notification and migration coverage included.
