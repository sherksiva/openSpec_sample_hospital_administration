# Proposal

## Why

Form controls are repeated across patient, doctor, sign-in, and appointment workflows, so maintaining a consistent and accessible experience requires editing many components. Shared form and field components will centralize that presentation while keeping each workflow's existing behavior intact.

## What Changes

- Add reusable shared form and field components for native inputs, selects, and textareas.
- Migrate every existing native input, select, and textarea in the application to those shared components.
- Preserve each control's current labels, values, events, validation, placeholders, and native semantics; do not change workflow behavior or introduce new validation rules.
- Keep the appointment-booking control group as a non-submit grouping, since booking is performed by its available-slot buttons rather than a form submission.
- Treat this as an implementation-only refactor with no capability requirements changed; set `skip_specs: true`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None.

## Impact

- Shared UI components and control styles in `src/components/` and `src/App.css`.
- All existing form-control call sites in `src/features/` and `src/pages/`, including patient registration, patient lookup and assignment, patient history, doctor entry, demo sign-in, appointment booking, and appointment decline.
- Existing component/workflow tests that exercise those controls and the project-structure entry in `README.md`; no dependencies or external APIs are expected to change.
