# Proposal

## Why

The project README explains setup and code structure, but it does not visually demonstrate the hospital workflows or use the existing screenshots in `src/assets/`. Adding an asset-backed README section will make the app easier to evaluate, install, and navigate for developers and product stakeholders.

## What Changes

- Add a README "Screenshots" or "Application walkthrough" section that embeds the existing images from `src/assets/`.
- Organize screenshots by the main workflows: dashboard, doctor directory and registration, patient lookup and registration, patient history and editing, and print/export.
- Add concise captions that describe the route and what each screenshot demonstrates.
- Clarify screenshot asset paths and preserve the existing demo limitation and setup documentation.

## Capabilities

### New Capabilities

- None. This is documentation-only and does not add or change application behavior.

### Modified Capabilities

- None.

## Impact

- Affected file: `README.md`
- Existing assets used: `src/assets/Hospital_home.png`, `src/assets/Doctor_directory.png`, `src/assets/Add_Doctor.png`, `src/assets/Patient_Entry.png`, `src/assets/Patient_Lookup.png`, `src/assets/Patient_history_add_edit.png`, and `src/assets/Print_patient_history.png`
- No source code, routes, dependencies, APIs, or runtime behavior will change.
