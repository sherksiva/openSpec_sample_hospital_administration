# Patient ID Filtering Specification

## Purpose

Lets staff narrow the patient register by a partial patient ID while continuing to use the existing exact-ID lookup separately.

## Requirements

### Requirement: Patient register can be filtered by patient ID
The system SHALL provide a live patient-ID filter that matches the entered text against any part of patient IDs without regard to letter case.

#### Scenario: Patient list matches a partial ID
- **WHEN** a user enters part of a patient ID in the patient register filter
- **THEN** the register shows patients whose IDs contain that text

#### Scenario: Patient ID filter is combined with other filters
- **WHEN** a user applies an ID filter along with a name search or doctor filter
- **THEN** the register shows only patients matching every active filter

#### Scenario: No patient ID matches the filter
- **WHEN** no patient ID contains the entered filter text
- **THEN** the patient register shows its existing no-matching-patients state

#### Scenario: Patient ID filter is cleared
- **WHEN** a user clears the patient ID filter while other filters remain active
- **THEN** the register shows patients matching the remaining filters

### Requirement: Exact patient ID lookup remains separate
The system SHALL retain the existing submit-based exact-ID lookup independently of the live patient register filter.

#### Scenario: Existing patient is found by exact ID lookup
- **WHEN** a user submits a registered patient's exact ID through the lookup action
- **THEN** the matching patient's details are displayed

#### Scenario: Unknown patient ID is submitted for exact lookup
- **WHEN** a user submits an ID that is not registered through the lookup action
- **THEN** the system reports that no patient was found and offers patient registration
