# Design

## Context

See `proposal.md` for motivation. The workspace currently contains OpenSpec scaffolding only; there is no app, package manifest, existing UI pattern, or implementation constraint to extend. The behavior contract is in the `hospital-dashboard`, `doctor-directory`, and `patient-records` specs.

## Goals / Non-Goals

**Goals:**
- Keep the initial application easy to run and understand, with page-level routes and shared UI components.
- Keep patient, doctor, assignment, and history data consistent across the dashboard and record workflows.
- Make the responsive experience usable on phone, tablet, and desktop sizes.

**Non-Goals:**
- Shared or server-backed records, authentication, user roles, audit controls, or cross-device synchronization.
- Clinical decision support, medication recommendations, or a claim that browser storage is appropriate for real patient information.
- A production deployment pipeline or integration with hospital systems.

## Decisions

### React, Vite, TypeScript, and lazy routes

Use the current stable React and Vite React TypeScript starter at implementation time, with React Router for the requested pages. Define route components with `React.lazy` and a shared `Suspense` loading state; keep navigation and common page chrome in a shared layout. TypeScript provides readable contracts for the related doctor, patient, and history records without introducing a separate state framework.

Alternatives considered: a single page with conditional views would not provide clear URLs or route-level lazy loading; a server-rendered or full-stack framework adds infrastructure the request does not need.

Use Vitest with React Testing Library for focused component and workflow tests, keeping test tooling aligned with Vite rather than adding a second test runner.

Suggested route set: `/` dashboard, `/patients/new` registration, `/patients/lookup` patient entry, `/doctors` directory, `/doctors/new` doctor form, and `/patients/history` patient history. Dashboard cards and the navigation bar should link to these routes.

### Feature-oriented, small folder structure

Keep the top-level structure shallow and divide by app shell, pages, and domain components:

- `src/app/`: router and shared layout
- `src/components/`: reusable navigation, form controls, status badges, and feedback
- `src/features/doctors/`: doctor types, seed data, directory and form components
- `src/features/patients/`: patient types, registration, lookup, assignment, and history components
- `src/services/`: local-storage access and shared record operations
- `src/pages/`: lazy-loaded route entry components
- `src/styles/`: global reset, responsive layout, and design tokens
- `README.md`: setup, app behavior, and a short explanation of each important file

Avoid adding an abstraction or dependency unless a real shared use case appears. Use a small, consistent visual system with a clear primary action color, generous spacing, readable typography, and layouts that collapse for narrow screens.

### Browser local storage is the only persistence layer

Store doctors and patients (including assignments and dated history entries) as typed app records behind one storage service. Seed at least five sample doctors only when no doctor data has been saved yet; do not overwrite a user's saved roster on later visits. Generate patient IDs when registration succeeds and check them against existing IDs before saving. Keep each monitoring/history entry attached to its patient and include a date, an observation, and optional recorded medicine name, dose, and instructions.

Alternatives considered: in-memory state loses records on reload; adding a backend, database, or synchronization protocol would exceed the requested simple local app. Use local storage for this prototype and surface read/write failures to the user rather than presenting a save as successful.

### Record medicine information without clinical advice

Treat medicine values as user-entered record details in the patient history; they are not generated, checked, or recommended by the application. Provide basic required-field validation for patient and doctor forms and for a history entry's date and monitoring note. Keep form errors close to the fields and preserve entered values when validation fails.

Alternatives considered: a prescribing workflow would need clinical rules, permissions, and a safety review not included in this request.

## Risks / Trade-offs

- [Browser local storage is device- and browser-specific, can be cleared, and is not suitable for real sensitive patient data] → Label this as a demo/local register in the UI and README; do not claim access control, backup, or clinical suitability.
- [Multiple tabs can overwrite each other's changes, and storage writes can fail] → Keep persistence behind one service, report failures visibly, and document the single-browser prototype limitation.
- [Seed data could replace user data if initialization is careless] → Seed only when the doctor storage key is absent, not when it contains an intentionally empty list.
- [User-entered medicine details could be mistaken for medical advice] → Display them only as recorded history and explicitly avoid recommendations or automated dosage interpretation.

## Migration Plan

No migration is required because the workspace has no existing application or user data. Start the new app with the standard Vite development/build workflow. Rollback consists of removing the newly introduced application files; there is no remote data or service to migrate.
