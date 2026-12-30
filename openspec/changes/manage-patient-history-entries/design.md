# Design

## Context

See `proposal.md` for motivation and `specs/patient-history/spec.md` for the behavior contract. The history page already selects a patient, adds date-selectable entries defaulted to the current local date, displays entries newest first, and persists the patient's history through the shared records provider. Each entry has a stable ID, date, monitoring note, and optional medicine fields; existing stored entries have no recorded-time field.

## Goals / Non-Goals

**Goals:**
- Reuse the existing patient history form and record update path for entry edits.
- Keep changes limited to one selected patient's entry at a time and remain compatible with existing local-storage records.
- Capture the submission time automatically without requiring staff to enter or edit it.
- Make delete confirmation and cancellation explicit without adding a UI dependency.

**Non-Goals:**
- Editing patient demographics or doctor assignments from the history page.
- Adding backend persistence, audit history, or a new history-entry data model.

## Decisions

### Manage entries in the history list and reuse the form

Add a per-entry Manage control that exposes Edit and Delete actions. Editing loads that entry into the existing form and switches its submit action to save changes; Cancel returns to the add-entry form without writing. A single active entry ID in component state identifies the edit target. Clear edit state when the selected patient changes so an edit cannot be applied to a different patient.

Alternatives considered: a separate edit route or dialog would duplicate the existing form and introduce more navigation/state for a small workflow; immediate inline editing inside every entry would make the history list harder to scan.

### Capture a timestamp when a new entry is saved

Store an optional ISO timestamp on each newly created history entry, captured when a valid submission is saved. Display its time in the user's local time zone with the label **Event time**. Reuse this timestamp rather than storing a duplicate event-time or saved-at value, and do not add a time input. Keep the field optional so existing entries without it continue to load; editing an entry preserves its original timestamp.

Alternatives considered: storing a second event-time value would duplicate the same automatically captured instant, storing only an `HH:mm` string loses the unambiguous instant, and a manual time field contradicts the requested automatic capture.

### Update by stable entry ID through the shared records provider

Keep the existing entry ID and update or remove only the matching entry under the selected patient using the existing `updateRecords` callback, which handles browser persistence and visible storage errors. A canceled or invalid edit does not call the update path.

Alternatives considered: adding a separate storage service is unnecessary because the current model and persistence layer already support entry-level updates.

### Confirm deletion in the entry controls

After Delete is chosen, show an inline confirmation for that entry with confirm and cancel actions. This avoids removing a record on a single accidental click and keeps confirmation consistent with the page rather than relying on a browser-native dialog.

Alternatives considered: immediate deletion is too easy to trigger accidentally; a modal or browser-native confirmation adds more interruption or less controllable UI than a local inline state.

## Risks / Trade-offs

- [Changing patient selection during an edit could target the wrong record] → Cancel/reset the active edit whenever the selected patient changes and resolve the target by patient ID plus entry ID at save time.
- [Staff may confuse two entries recorded on the same date] → Preserve each entry as a distinct ID-backed item and display each separately in the date-sorted history.
- [Older stored entries do not contain a recorded timestamp] → Treat the timestamp as optional for persisted records and omit the time display for those entries rather than fabricating one.
- [Browser storage writes can fail] → Use the existing shared update path so its established storage error handling remains visible; do not report a successful save when the update fails.

## Migration Plan

No migration or storage version bump is needed. The timestamp is optional for legacy entries, while new entries include it. Rollback consists of removing the management controls and timestamp display/capture; existing records remain readable.
