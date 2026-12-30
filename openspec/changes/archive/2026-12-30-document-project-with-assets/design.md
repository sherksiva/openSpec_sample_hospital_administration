# Design

## Context

See `proposal.md` for motivation. The README already documents setup, features, routes, project structure, and demo limitations, while the repository contains seven PNG screenshots under `src/assets/`.

This is a documentation-only change. The assets are plain files consumed by GitHub-style Markdown relative links; no application import or bundler configuration is required.

## Goals / Non-Goals

**Goals:**
- Present the existing app screens in the README in a clear workflow order.
- Use stable relative Markdown paths so the screenshots render in repository views.
- Add concise route and feature context without duplicating the full feature documentation.

**Non-Goals:**
- Changing application behavior or adding new screens.
- Generating or editing screenshots.
- Moving assets outside `src/assets/` or introducing a documentation framework.

## Decisions

- **Place the walkthrough after the local-run instructions and before the current-feature list.** This gives readers a quick visual overview before detailed behavior.
- **Embed images with descriptive alt text and short captions.** Alternative text keeps the documentation usable when images cannot render, and captions identify the route or workflow.
- **Group screenshots by workflow rather than listing assets alphabetically.** Proposed order: dashboard, doctor directory, add doctor, patient entry and lookup, patient history and editing, and print/export.
- **Use relative paths such as `src/assets/Hospital_home.png`.** Relative paths are simple and avoid environment-specific absolute paths.

## Risks / Trade-offs

- [Screenshots can become outdated] -> Retain brief feature text and provide a focused README verification task for future UI changes.
- [Large Markdown image dimensions may make the README difficult to scan] -> Use Markdown image links with fixed display width where supported, or place one workflow section at a time with concise captions.
- [Duplicate feature documentation] -> Keep the walkthrough concise and reuse the existing detailed feature list as the source of workflow behavior.

## Migration Plan

Update `README.md` only. No build, migration, or rollback behavior is required. Reverting the README change restores the previous documentation.
