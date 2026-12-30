# Spec Delta

## Purpose

Lets staff print all registered patients' histories as a PDF and track export requests on the corresponding patient records.

## ADDED Requirements

### Requirement: Staff can print all registered patient histories
The system SHALL prepare all registered patients' histories for printing and open the browser print dialog so staff can save the output as a PDF.

#### Scenario: Staff export the patient register
- **WHEN** staff activate the export action on the Patient history page
- **THEN** the printable output includes every patient's name and ID and each dated history entry's date, Event time when available, monitoring note, and optional medicine details

#### Scenario: Export output shows when it was generated
- **WHEN** the printable patient histories are prepared
- **THEN** the output displays the generated-at date and time in local time

#### Scenario: Patient register is empty
- **WHEN** staff activate export and no patients are registered
- **THEN** the print output shows the generated-at date and time and indicates that no patient records are available

#### Scenario: Print view omits interactive controls
- **WHEN** staff print or save the prepared output as a PDF
- **THEN** application navigation, patient entry forms, and record management controls are omitted from the printed pages

### Requirement: Each export is appended to every patient record
The system SHALL append one shared export timestamp to the export history of each patient record on every successful export-button click.

#### Scenario: First export is recorded
- **WHEN** staff activate export while patient records are registered and the records can be saved
- **THEN** the system appends the same generated timestamp to each patient's export history and retains the timestamp in browser storage

#### Scenario: Repeated exports retain prior timestamps
- **WHEN** staff activate export again
- **THEN** the system appends a new timestamp to each patient's export history without replacing earlier timestamps

#### Scenario: Export log cannot be saved
- **WHEN** the system cannot persist the export timestamp
- **THEN** it reports the storage error and does not open the print dialog

#### Scenario: Existing patient has no export history
- **WHEN** the system loads a patient record created before export history was introduced
- **THEN** it continues to load the patient record and treats its export history as empty

### Requirement: Staff can review a patient's export history
The system SHALL display a patient's stored export timestamps in that patient's details on the Patient entry page, newest first and formatted in local time.

#### Scenario: Patient has export timestamps
- **WHEN** staff view a patient whose record contains export timestamps
- **THEN** the Patient details panel displays every timestamp from newest to oldest

#### Scenario: Patient has no export timestamps
- **WHEN** staff view a patient with no recorded exports
- **THEN** the Patient details panel indicates that the patient has no export history
