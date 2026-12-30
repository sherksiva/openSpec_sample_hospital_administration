# Design

## Context

Route components are loaded with `React.lazy`, but the current `Suspense` boundary wraps the route tree, so its plain-text fallback replaces the shared layout while a page chunk is pending. See [proposal.md](./proposal.md) and [specs/route-loading-feedback/spec.md](./specs/route-loading-feedback/spec.md).

## Goals / Non-Goals

**Goals:**
- Keep the shared header, navigation, and footer rendered while a lazy route is pending.
- Show a cohesive loading presentation in the page content area, with an accessible status and motion that can be disabled for reduced-motion users.

**Non-Goals:**
- Add asynchronous loading to browser-local record access, which currently runs synchronously.
- Add a progress percentage or introduce a loading library or dependency.

## Decisions

- Place the route-level `Suspense` boundary around the page outlet inside the shared layout rather than around the entire route tree. This lets users retain navigation context during route chunk loading; keeping the existing outer boundary would continue to replace that context.
- Build the loading presentation from existing app styles and CSS, using a clear status message with lightweight visual placeholders or an indicator. Avoid a numeric progress display because lazy import progress is not available.
- Honor `prefers-reduced-motion` in the loading styles so motion is supplementary rather than required to convey the state. Keep the status readable when animation is disabled.

## Risks / Trade-offs

- [The route chunk may load too quickly for the loading presentation to be noticeable] → Keep the presentation lightweight and do not add an artificial delay.
- [A generic fallback cannot preview the exact destination content] → Use a consistent neutral treatment that signals loading without suggesting inaccurate page content.

## Migration Plan

No migration is required. Reverting the route boundary and styles restores the existing fallback behavior.
