# Design

## Context

See [proposal.md](./proposal.md) for motivation and [patient-record-export spec](./specs/patient-record-export/spec.md) for behavior. Patient and history records are typed in `src/features/patients/types.ts`, validated and stored together as version 1 browser records by `src/services/recordStore.ts`, and updated through `RecordsProvider.updateRecords`. The history page currently renders only the selected patient's entries; the patient details panel is in `PatientLookup.tsx`. Application navigation and page layout are shared, so printing the current page directly would include interactive UI without print-specific treatment.

## Goals / Non-Goals

**Goals:**
- Keep the export local to the application and compatible with existing browser-stored patient records.
- Ensure the printed content reflects the same patient snapshot whose export timestamp was persisted.
- Separate print-only content from on-screen workflow controls.

**Non-Goals:**
- Add server-side storage, a PDF-generation library, or automatic file downloads.
- Change the existing history-entry model or timestamp behavior.

## Decisions

### Store export timestamps on each patient record

Add an optional array of ISO timestamp strings to `Patient`. Validate the field when present while continuing to accept older patient objects where it is absent; treat absent history as empty when displaying or appending. This avoids a records-version migration and keeps the export audit trail with each patient's existing record. Alternatives were a separate global export log (which would require patient-to-export joins) or a storage-version migration (unnecessary for this additive optional field).

### Persist first, then render and print a captured snapshot

The export action captures one ISO timestamp and the current patient data, then uses `updateRecords` to append that timestamp to every patient and persist the updated records. If the update reports failure, keep the existing visible storage-error behavior and do not enter print mode. On success, hold the timestamp and patient snapshot in component state; render that snapshot in a dedicated print-only section, then call `window.print()` from an effect after the section has rendered. Clear the print snapshot after the browser's `afterprint` event so the ordinary screen remains unchanged. For an empty register, use the same flow with an empty snapshot and show the specified empty-register message; there are no patient records to update.

This ordering ensures the print view uses one consistent generated-at time and prevents opening the dialog before persistence succeeds. A separate popup or new route was considered, but the print-only section avoids popup-blocker behavior and reuses the browser print dialog.

### Use print media styles to isolate the printable document

Mark the regular application shell as non-print content and the dedicated export section as print content. In `@media print`, hide the shell, show the export, remove screen-only sizing/background constraints, and keep each patient's heading and history entries together where practical. The export section will include patient name and ID, each history date, optional Event time, monitoring note, and optional medicine details, along with the captured generated-at local date and time. It will not include entry management controls. Do not rely on interactive-page visibility or selected-patient state to build the export.

### Show export history in Patient details

Render each patient's export timestamps in `PatientLookup` newest first, formatted using the browser's local date and time conventions; show an explicit empty state when there are none. Keep this display read-only. Export timestamps are not added to the print document because the spec asks for the current export's generated-at time, while the accumulated log is for the Patient details panel.

## Risks / Trade-offs

- [The print dialog can be blocked or unavailable in an unusual browser context] → Trigger it from the user-initiated export flow after the print view has rendered, and keep the print view available on screen if printing cannot proceed.
- [Browser print rendering varies by browser and paper settings] → Use simple semantic markup and print media rules, and verify the output structure and print styles with focused tests.
- [Export histories grow with repeated use] → Store only ISO timestamps, append without replacing earlier entries, and accept the small per-patient storage increase as required for the audit trail.
- [Persisted records may contain malformed export timestamps] → Validate every timestamp when loading records using the same finite-date parsing guard used for history timestamps.

## Migration Plan

No explicit migration is needed. Existing version 1 patient records remain valid because the new field is optional. On first successful export, each current patient receives an export-history array with the shared timestamp. Rollback can remove the export UI and ignore the optional field; existing patient records and history entries remain readable.
