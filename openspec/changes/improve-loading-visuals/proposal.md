# Proposal

## Why

When a lazily loaded route is pending, the app currently replaces its content with a plain “Loading page...” line. A more intentional loading state will reassure staff during navigation and make the wait experience consistent with the hospital app's visual style.

## What Changes

- Replace the plain route fallback with a polished, responsive loading presentation that fits the app's visual language.
- Provide clear loading semantics for assistive technology and avoid unnecessary motion for users who prefer reduced motion.

## Capabilities

### New Capabilities
- `route-loading-feedback`: Communicates route-loading progress clearly and accessibly while lazy-loaded pages are pending.

### Modified Capabilities
- None.

## Impact

- Affects the shared route fallback in `src/app/AppRoutes.tsx` and loading styles in `src/App.css` and potentially `src/index.css`.
- No data, API, or dependency changes. Browser-local record loading remains synchronous and unchanged.
