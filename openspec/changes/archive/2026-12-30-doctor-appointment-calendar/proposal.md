# Proposal

## Why

Doctors can review their appointments in date order, but must scan the list to find visits on a particular date. A calendar view will make it easier to navigate to any date and see the signed-in doctor's schedule, including past outcomes.

## What Changes

- Add a doctor-only Calendar navigation item and calendar page alongside the existing appointments list.
- Show a month grid with appointment markers/counts and allow navigation to previous and future months without limiting the date range.
- Select a date to view that doctor's appointments for that day, including patient, time in IST, status, and any appointment messages.
- Include booked, completed, and declined appointments. Keep the existing appointments list and its completion/decline actions unchanged.
- Start the calendar on the current IST date and month.

## Capabilities

### New Capabilities
- `doctor-appointment-calendar`: Doctor-only month navigation, date selection, and a patient-specific appointment schedule for the selected date.

### Modified Capabilities

None. The calendar adds a separate way to view the existing doctor schedule; it does not change existing booking or appointment-action behavior.

## Impact

- Doctor navigation and role-protected routing.
- A new calendar view using the existing browser-local appointment records.
- Calendar workflow tests, responsive styling, and README documentation.
- No record migration, backend, external service, or dependency changes.
