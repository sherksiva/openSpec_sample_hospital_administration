# Proposal

## Why

Patients can already find declined appointments and their messages in the My appointments list, but nothing draws attention to a new decline or indicates that it has not yet been seen. A persistent in-app alert and navigation badge will make declined status, the original appointment time, and any doctor message harder to miss.

## What Changes

- Show a patient an in-app alert for each unacknowledged declined appointment, including its doctor, original date/time, and any decline message.
- Add a patient navigation badge counting unacknowledged declines.
- Let patients acknowledge each decline; acknowledgement dismisses its alert and removes it from the badge count while keeping the appointment and message in My appointments.
- Persist acknowledgement state in the browser-local register across reloads; do not add email, SMS, or push notifications.

## Capabilities

### New Capabilities
- `patient-appointment-notifications`: Persistent, patient-scoped in-app alerts and unread counts for declined appointments.

### Modified Capabilities

## Impact

- Appointment notification/acknowledgement state and browser-local record migration.
- Patient navigation and My appointments presentation.
- Patient notification workflow tests and README documentation.
- No external messaging service or dependency changes.
