# Tasks

## 1. Patient export-history storage

- [x] 1.1 Add the optional per-patient export timestamp field and backward-compatible validation; extend record-store tests to cover older records, valid histories, and malformed timestamps.

## 2. Print export workflow

- [x] 2.1 Add the Patient history export action, shared generated-at timestamp, append-and-persist behavior, print-only snapshot and browser print flow, including the empty-register and failed-save cases; add focused PatientHistory tests for output contents, repeated exports, and print suppression on save failure, and document the workflow in README.md.
- [x] 2.2 Add print media styles that hide application navigation and interactive controls while showing the export document; verify the print view is isolated and printable using focused UI or stylesheet checks.

## 3. Patient export-history details

- [x] 3.1 Display each patient's export timestamps newest first in local time, including the empty state; add PatientRegistry tests for ordering, formatting, and missing/empty history compatibility.

## 4. Integration verification

- [x] 4.1 Run the full test suite and production build, resolving any regressions in the export workflow.
