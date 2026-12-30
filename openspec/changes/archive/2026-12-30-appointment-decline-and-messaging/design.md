# Design

## Context

The appointment feature stores booked/completed appointments and active demo identity in a versioned browser-local record. Booking is patient-only, doctor actions are scoped to assigned appointments, and no patient-facing appointment list or external messaging service exists. See [proposal.md](./proposal.md) and [the capability spec](./specs/appointment-communication/spec.md) for the desired behavior.

## Goals / Non-Goals

**Goals:**
- Keep booking notes and decline messages attached to the appointment they describe.
- Preserve existing appointment, doctor, patient, and session data during schema migration.
- Make declined appointments visible to the affected patient and keep their slot unavailable.
- Keep authorization and message visibility scoped to the signed-in patient's or doctor's own appointments.

**Non-Goals:**
- Email, SMS, push notifications, a remote API, or cross-device delivery.
- A patient reply thread, arbitrary doctor messages, appointment cancellation, or reopening a declined slot.
- Production-grade privacy or security beyond the existing local demo limitations.

## Decisions

1. **Extend the existing appointment record.** Add optional patient booking text and optional doctor decline text, and add `declined` to the appointment status set. Keeping both messages on the appointment makes the patient-to-doctor note and doctor-to-patient response available wherever the appointment is rendered.
   - **Alternative considered:** Store messages in a separate conversation collection. Rejected because the feature only needs two optional appointment-specific notes, not a threaded conversation.

2. **Treat decline as a terminal status that continues to occupy its slot.** Only a booked appointment can be declined, and only its assigned doctor can do so. Existing slot availability already excludes any appointment using the doctor/date/start-time tuple, so declined records remain unavailable without a separate blocked-time model.
   - **Alternative considered:** Reopen a declined slot for other patients. Rejected because the user explicitly requested that the declined time no longer appear in patient booking availability.

3. **Show patient updates in a new patient-scoped in-app appointments view.** Add a route and patient navigation entry that lists only the signed-in patient's appointments and displays decline status and any saved doctor message. This provides a durable place for the patient to see the response without implying external delivery.
   - **Alternative considered:** Use email or SMS. Rejected because the app has no backend, delivery provider, or consent/configuration flow.

4. **Upgrade the records schema from version 2 to version 3.** Preserve version-2 appointments and sessions while allowing the new optional message fields and declined status. Continue migrating version-1 records through the existing compatibility path, initializing appointments and session as before; do not discard existing appointment records when reading version 2.
   - **Alternative considered:** Store messages in a separate local-storage key. Rejected because it would split appointment state and complicate validation and migration.

5. **Keep messages as plain text and optional.** Render text as text rather than markup, and allow decline without a message as requested. Booking messages are also optional; an empty note is stored as absent rather than as an empty message.
   - **Alternative considered:** Require a decline reason. Rejected because the user specified that the message is optional.

## Risks / Trade-offs

- [Local-browser updates are not delivered to another device or browser] → Label patient updates as in-app/local and do not claim email, SMS, or push delivery.
- [A schema migration could invalidate existing saved appointments] → Test v1 and v2 migration paths, preserving appointments and active-session identity while adding only the new optional fields.
- [Decline text can contain sensitive information] → Keep it browser-local, render as plain text, and retain the existing warning that the demo is unsuitable for real patient data.
- [A patient may not revisit the app after a doctor declines] → Show the outcome in the patient's dedicated appointments view; external notification is intentionally out of scope.

## Migration Plan

1. Accept valid version-2 records and migrate them to version 3 while preserving all appointments and the active demo session.
2. Continue accepting version-1 records through the existing migration path, then initialize the version-3 appointment/session fields without losing doctors or patients.
3. Validate optional messages and the expanded status set; keep booked/completed appointments unchanged.
4. Persist the migrated version only after validation; surface storage failures using the existing visible error behavior.
5. Older app versions may not accept version-3 records; do not attempt an automatic downgrade.
