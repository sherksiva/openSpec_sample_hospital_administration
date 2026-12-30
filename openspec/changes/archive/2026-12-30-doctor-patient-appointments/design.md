# Design

## Context

The app is a React SPA whose shared `RecordsProvider` loads a version-1 doctor/patient register from browser local storage. Doctors are already identified by stable IDs and seeded in the directory; patients receive stable IDs when registered. There is no server or authentication service. See [proposal.md](./proposal.md) for motivation and the capability specs for observable behavior.

## Goals / Non-Goals

**Goals:**
- Keep the requested workflows within the existing browser-local demo architecture.
- Preserve existing doctor and patient data while adding appointment records.
- Keep identity and appointment ownership checks consistent across navigation and state updates.
- Represent slot dates and times predictably as India-local appointment values.

**Non-Goals:**
- Production-grade authentication, authorization against a hostile client, or protection of real patient data.
- Remote synchronization, multi-device access, or simultaneous cross-browser booking coordination.
- Custom doctor working hours, cancellation, rescheduling, or patient appointment-history views.

## Decisions

1. **Use a demo identity picker, not invented credentials.** The sign-in view selects a role and an existing doctor or patient record. Doctor accounts derive from the current doctor directory; patient identities derive from registered patients. This matches the available data and avoids implying password verification where none exists. Provide a path to patient registration when no patient identity is available. A separately stored active identity may survive reload, but it must be revalidated against current records before use.
   - **Alternative considered:** Add passwords to doctor and patient records. Rejected because the app has no credential lifecycle, secure server, or password storage; client-side passwords would falsely suggest security.

2. **Extend the existing versioned records with appointments and an explicit v1 migration.** Appointment records should reference doctor and patient IDs, store a civil date and start time, and track `booked` or `completed`. Upgrade current v1 records by retaining their doctors/patients and initializing an empty appointment collection. Keep the existing provider's visible storage-error behavior when reads or writes fail.
   - **Alternative considered:** Store appointments in a separate unversioned key. Rejected because it splits related durable records and complicates consistency and slot-conflict validation.

3. **Enforce slot availability in shared domain operations.** Generate slots in 30-minute increments for weekdays from 09:00 through the final 17:30 start, ending at 18:00 IST. Only doctors currently marked available offer slots. At booking time, validate the selected doctor and patient still exist, doctor availability remains available, and no appointment already uses the doctor/date/start-time tuple. Any appointment status reserves its historical slot.
   - **Alternative considered:** Treat availability as a free-form schedule. Rejected because no working-hours editor or variable slot duration was requested.

4. **Store appointment date and start time as India-local civil values.** Use a date (`YYYY-MM-DD`) plus a 24-hour start time (`HH:mm`) interpreted and displayed as IST, rather than relying on the browser's local timezone conversion. This avoids shifting appointment times for users whose devices use another timezone.
   - **Alternative considered:** Store browser-local timestamps. Rejected because the same booking could display at different times on devices configured for different timezones.

5. **Scope every action to the active role and identity.** Route access, appointment queries, and completion actions must use the active session identity; doctors see and update only records assigned to their own doctor ID, while patients may book only for their own patient ID.
   - **Alternative considered:** Hide links but leave routes/actions unscoped. Rejected because direct route access would still expose role-inappropriate behavior, even in a demo app.

## Risks / Trade-offs

- [Browser-local identity selection is not secure authentication] → Prominently label the flow as a demo, avoid claims that it protects patient data, and do not add real credentials.
- [Existing v1 data may be lost if the new version is not migrated] → Preserve doctors and patients during an explicit version upgrade and test loading/saving existing v1 records.
- [Local storage cannot coordinate bookings across separate browsers or devices] → Treat this as a single-browser demo workflow; a real multi-user deployment requires a backend and atomic booking validation.
- [Browser timezone settings can shift appointment values if timestamps are used carelessly] → Keep date and time as IST civil values and test rendering independently of the device timezone.

## Migration Plan

1. On loading a v1 register, migrate it in memory by preserving doctor and patient records and adding an empty appointment collection.
2. Persist the upgraded register using the new supported version only after successful validation; retain surfaced storage errors rather than reporting a successful migration when persistence fails.
3. Validate any stored demo identity against the migrated records before restoring the session.
4. Rollback is not a data downgrade: an older app version may reject the newer record version. For this browser-local demo, document that users should continue on the upgraded app rather than switch between incompatible versions.
