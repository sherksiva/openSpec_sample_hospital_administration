# Spec Delta

## Purpose

Lets staff choose a focused patient-history export or print the full patient register from the Patient history page, while recording the export against only the included patients.

## ADDED Requirements

### Requirement: Patient history export scope follows selection
The system SHALL export the selected patient's history when a patient is selected and the entire patient register when no patient is selected.

#### Scenario: A patient is selected for export
- **WHEN** staff activate export with a patient selected on the Patient history page
- **THEN** the printable document contains only that patient's name, ID, and history, and the action identifies the selected-patient scope

#### Scenario: No patient is selected for export
- **WHEN** staff activate export without a selected patient
- **THEN** the printable document contains every registered patient's name, ID, and history, and the action identifies the whole-register scope

### Requirement: Export timestamps are recorded only for included patients
The system SHALL append the export's shared generated-at timestamp only to the export history of patients included in that export.

#### Scenario: A single patient is exported
- **WHEN** staff successfully export a selected patient's history
- **THEN** the timestamp is appended to that patient's export history and other patients' export histories remain unchanged

#### Scenario: The whole register is exported
- **WHEN** staff successfully export without selecting a patient
- **THEN** the same timestamp is appended to every registered patient's export history and earlier timestamps are retained
