# Design

## Context

The app stores version-3 appointments and demo identity in one browser-local register. The patient navigation links to Book appointments and My appointments; the latter already displays appointment date/time, status, and any decline message. See [proposal.md](./proposal.md) and [the capability spec](./specs/patient-appointment-notifications/spec.md) for the new attention and acknowledgement behavior.

## Goals / Non-Goals

**Goals:**
- Persist whether each declined appointment has been acknowledged by its patient.
- Present unacknowledged declines in the shared patient experience and count them in patient navigation.
- Keep acknowledgement and display scoped to the appointment's patient.
- Preserve existing appointment data when migrating the local register.

**Non-Goals:**
- Notifications outside the app, delivery guarantees across browsers/devices, or service-worker push.
- Removing declined appointments or messages from the patient's existing appointment list after acknowledgement.
- Doctor-facing notification counts or acknowledgement workflow.

## Decisions

1. **Store acknowledgement on the appointment.** Add an optional acknowledgement timestamp to a declined appointment. Missing timestamp means unacknowledged; acknowledging it records the time. This avoids separate notification records that could drift from the declined appointment.
   - **Alternative considered:** Maintain a separate notification collection. Rejected because each declined appointment has exactly one patient-scoped notice and no independent delivery lifecycle.

2. **Use a version-4 record migration.** Migrate version-3 appointments to version 4 without changing booking or decline data. Existing v1/v2 migration paths must also produce version 4 and preserve their previous behavior. Declines already present without an acknowledgement timestamp count as unacknowledged.
   - **Alternative considered:** Keep acknowledgement data in another local-storage key. Rejected because appointment status and its acknowledgement must persist together.

3. **Render persistent alerts in the shared layout for a signed-in patient.** Show each unacknowledged decline with doctor, original appointment date/time, status, optional decline message, and an acknowledge action. The patient can see it after signing in or reloading, regardless of which patient route they open.
   - **Alternative considered:** Show alerts only on My appointments. Rejected because the request is to make the decline harder to miss when the patient returns to the app.

4. **Derive the navigation badge from the active patient's records.** Count only that patient's declined appointments without an acknowledgement timestamp. Acknowledge one alert at a time; update shared records so the alert disappears and the badge decrements, while the existing appointment card remains unchanged.
   - **Alternative considered:** Store a separate badge count. Rejected because a derived count cannot drift from the appointment records.

5. **Treat notification text as plain text and keep delivery local.** Use React text rendering for any doctor-provided decline message and retain the existing local-demo disclaimer. No external service or additional dependency is needed.

## Risks / Trade-offs

- [An older build will not understand version-4 records] → Preserve current v1/v2/v3 migration behavior and avoid downgrading persisted data.
- [A patient may acknowledge an alert accidentally] → Keep the declined status and message permanently visible on My appointments after acknowledgement.
- [Local storage cannot notify another browser or device] → Explain that alerts and badges are in-app and browser-local, not email/SMS/push delivery.
- [Malformed acknowledgement data could invalidate the register] → Validate timestamps and reject malformed record state using existing visible storage-error behavior.

## Migration Plan

1. Extend record validation to accept version 4 and validate acknowledgement timestamps only on declined appointments.
2. Migrate version-3 records to v4 without changing appointments or session state; initialize existing declines as unacknowledged.
3. Update v1/v2 migration outputs to produce v4 while preserving doctors, patients, appointments, and sessions as currently supported.
4. Persist the upgraded register after validation; surface storage write failures instead of reporting a successful migration.
5. Do not attempt to downgrade v4 data for older app builds.
