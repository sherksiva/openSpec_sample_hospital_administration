# Spec Delta

## Purpose

Gives hospital staff a concise starting view of the patient register and doctors' current availability, with direct navigation to common record workflows.

## ADDED Requirements

### Requirement: Dashboard summarizes patients
The system SHALL show the number of registered patients on the home dashboard and update the count when a patient record is added.

#### Scenario: Dashboard reflects registered patients
- **WHEN** a user opens the dashboard with patient records saved
- **THEN** the dashboard shows the current number of registered patients

### Requirement: Dashboard summarizes doctor availability
The system SHALL show the doctor roster with each doctor's current availability and a distinct summary of doctors marked available and unavailable.

#### Scenario: Dashboard shows availability status
- **WHEN** a user opens the dashboard
- **THEN** the roster and summary show the saved availability state for each doctor

### Requirement: Dashboard links to record workflows
The system SHALL provide navigation from the dashboard to patient registration, patient lookup, the doctor directory, and patient history.

#### Scenario: User opens a workflow from the dashboard
- **WHEN** a user selects a dashboard navigation action
- **THEN** the corresponding workflow is displayed
