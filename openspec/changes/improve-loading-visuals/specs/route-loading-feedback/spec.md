# Spec Delta

## Purpose

Provides clear, accessible feedback while hospital activity pages are being loaded, helping staff understand that navigation is in progress without losing their shared app context.

## ADDED Requirements

### Requirement: Route loading preserves app context
The system SHALL show a distinct loading presentation while a destination page is loading and keep the shared hospital navigation available.

#### Scenario: User navigates to a page that is still loading
- **WHEN** a destination page has not finished loading after navigation
- **THEN** the user sees a loading presentation within the shared app layout and can still access the shared navigation

### Requirement: Route loading is accessible and considerate of motion preferences
The system SHALL expose route-loading feedback to assistive technology and SHALL respect the user's reduced-motion preference.

#### Scenario: Assistive technology encounters route loading
- **WHEN** a destination page is loading
- **THEN** assistive technology can identify that loading is in progress through a concise status announcement

#### Scenario: User prefers reduced motion
- **WHEN** a destination page is loading and the user has requested reduced motion
- **THEN** the loading presentation does not rely on motion to communicate its state
