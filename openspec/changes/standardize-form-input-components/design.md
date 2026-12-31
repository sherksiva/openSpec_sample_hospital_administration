# Design

## Context

See `proposal.md` for motivation and scope. The app is a React 19/TypeScript/Vite project with form and field layout already styled in `src/App.css`. Native controls currently sit inside `.field` labels, and existing tests interact with them by accessible label and role. The appointment-booking selectors are grouped in a styled `div`; slot buttons, not form submission, trigger booking.

## Goals / Non-Goals

**Goals:**

- Provide shared React components for native forms, labeled fields, inputs, selects, and textareas.
- Keep native attributes and event handlers available to each control and preserve accessible label associations.
- Replace all 23 existing input/select/textarea instances without changing workflow markup responsibilities or business logic.

**Non-Goals:**

- Add validation behavior, new field types, design variants, or a form-state library.
- Change the appointment booking interaction into a submit form.
- Restyle non-form page layout or change existing workflow copy and labels.

## Decisions

- **Use small typed wrappers around native elements.** `Form` will render a native `<form>` and accept standard form props; field/control components will render the native label and native input/select/textarea elements and accept their corresponding React props. This keeps browser behavior, keyboard interaction, and form events intact. A bespoke form state abstraction or replacing native elements with a UI library would add complexity and risk breaking current behavior.
- **Keep control labels in a shared `Field` wrapper.** The wrapper will render label text and its control as a single label, preserving the current implicit label association and allowing existing control props such as `aria-required`, `autoComplete`, `placeholder`, `value`, and `onChange` to pass through unchanged. Explicit IDs and `htmlFor` can remain available if a future use case needs non-nested labels.
- **Keep layout ownership at current call sites.** The shared native `Form` accepts existing `className` and form attributes, while field components use the existing shared `.field` presentation. The appointment booking group remains a `div` with its current record-form layout because its actions are slot-selection buttons rather than form submission.
- **Keep the implementation dependency-free.** Existing React types and CSS are sufficient; introducing a form library or component framework is unnecessary for this refactor.

## Risks / Trade-offs

- [Wrapper props or labels are accidentally dropped during migration] → Type wrappers against native React element props, preserve the current rendered labels/attributes, and retain the existing accessible-label workflow tests.
- [A shared component changes selectors or layout in a corner workflow] → Preserve `.field` and existing form layout classes, and validate all workflow tests plus the production build.

## Migration Plan

1. Add the shared form and field/control components, using the existing class conventions, and document them in the README project structure.
2. Migrate the seven current control-owning files, keeping current layout, labels, handlers, and validation unchanged.
3. Run the focused workflow/component tests covering forms, then the full test suite and production build.
4. Rollback is limited to reverting the shared-component migration; no data or dependency migration is involved.
