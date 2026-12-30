# Proposal

## Why

The hospital register currently has no sign-in or appointment workflow, so doctors and patients cannot use role-specific views to coordinate visits. This change adds a browser-local demo workflow that lets patients book available visits and doctors manage their own schedule.

## What Changes

- Add demo-only doctor and patient sign-in using identities already present in the doctor directory and patient register; this does not add real credentials, a backend, or security guarantees.
- Show role-appropriate navigation and restrict appointment actions to the signed-in role.
- Let patients select a doctor and an available 30-minute appointment slot on weekdays between 9:00 AM and 6:00 PM India time.
- Let doctors review their appointments, open a booked appointment, mark it completed, and retain completed appointments in their appointment list.
- Persist sign-in state and appointment data using the app's existing browser-local storage approach.

## Capabilities

### New Capabilities
- `user-auth`: Demo-only role sign-in and role-appropriate application navigation for existing doctor and patient records.
- `appointment-management`: Patient appointment booking and doctor-specific appointment review and completion.

### Modified Capabilities

## Impact

- React routes and shared navigation/layout.
- Existing doctor and patient records and browser-local persistence.
- New appointment data and demo sign-in state in the browser.
- No backend, external service, or dependency changes.
