# Tasks

## 1. History Entry Management

- [x] 1.1 Add optional ISO submission timestamps to new history entries, display their time in the user's local time zone, and keep existing timestamp-free records valid; verify automatic capture, persistence after reload, and legacy-record loading with focused tests.
- [x] 1.2 Add edit mode to the patient history form, prefill the selected entry, validate and save changes by entry ID, preserve its original timestamp, and support canceling without persistence; verify successful edit, invalid edit, timestamp preservation, and cancel with tests.
- [x] 1.3 Add per-entry Manage controls with inline delete confirmation and cancellation; verify that deletion removes only the selected entry and remains removed after reloading.
- [x] 1.4 Verify a new entry defaults to today's local date, staff can select another date, and multiple entries on the same date remain distinct; update `README.md` to document automatic time capture and entry editing/deletion, then verify the described workflow matches the UI.
- [x] 1.5 Label the existing automatically captured timestamp as **Event time** in the history list and document the label in `README.md`; verify the history displays the label with the existing timestamp and no duplicate saved-at value.

## 2. Integration Verification

- [x] 2.1 Run `npm test` and `npm run build`; verify all tests pass and the production build/type-check succeeds after the Event time label change.
