# Spec Delta

## Purpose

Enables staff to add and review dated monitoring and medicine entries for an existing patient, and to maintain those entries when details need correction or removal.

## ADDED Requirements

### Requirement: Staff can add a dated history entry to an existing patient
The system SHALL let staff add a monitoring entry to a selected patient's history with a date and note, optional recorded medicine details, and an automatically captured current time labeled as the event time.

#### Scenario: New entry defaults to the current date
- **WHEN** staff select a patient to add a history entry
- **THEN** the entry date defaults to the current local date and staff can choose another date

#### Scenario: Patient history entry is saved
- **WHEN** staff submit a selected patient's entry with a date and monitoring note
- **THEN** the system adds the entry to that patient's history and includes any provided medicine details

#### Scenario: Entry time is captured automatically
- **WHEN** staff save a valid history entry
- **THEN** the system records the current time automatically and displays it in local time as **Event time**, without offering a manual time field or a separate saved-at value

#### Scenario: Multiple entries share a date
- **WHEN** staff save another entry for the same patient on a date that already has an entry
- **THEN** the system saves it as a separate entry without replacing the existing entry

#### Scenario: Entry submission is incomplete
- **WHEN** staff submit an entry without a date or monitoring note, or provide dose or instructions without a medicine name
- **THEN** the system explains the validation error and does not save the entry

### Requirement: Staff can review a patient's dated history
The system SHALL show each selected patient's history entry with its date, automatically recorded event time when available, monitoring note, and any recorded medicine details.

#### Scenario: Patient has saved history
- **WHEN** staff view a selected patient's history
- **THEN** the system displays that patient's entries with the newest dates first and shows the local recorded time labeled **Event time** when available

#### Scenario: Patient has no saved history
- **WHEN** staff view a selected patient with no history entries
- **THEN** the system indicates that no history entries are available

#### Scenario: Existing entry has no recorded time
- **WHEN** staff view a history entry saved before automatic time capture was introduced
- **THEN** the system continues to show the entry's date and details without inventing a time

### Requirement: Staff can manage an individual history entry
The system SHALL let staff edit or delete a saved history entry without changing other entries or the patient's core record.

#### Scenario: Staff edit an entry
- **WHEN** staff choose to edit a saved history entry and save valid changes
- **THEN** the system updates that entry's date, monitoring note, and medicine details while leaving its automatically recorded time and other entries unchanged

#### Scenario: Edited entry is invalid
- **WHEN** staff try to save an edit without a date or monitoring note, or provide dose or instructions without a medicine name
- **THEN** the system explains the validation error and keeps the saved entry unchanged

#### Scenario: Staff cancel an edit
- **WHEN** staff cancel editing a saved history entry
- **THEN** the system discards unsaved changes and retains the saved entry

#### Scenario: Staff delete an entry
- **WHEN** staff confirm deletion of a saved history entry
- **THEN** the system removes only that entry from the selected patient's history

### Requirement: Patient history changes persist in the browser
The system SHALL retain added, edited, and deleted history entries in browser local storage.

#### Scenario: History changes remain after reload
- **WHEN** staff reload the application after saving history changes
- **THEN** the selected patient's history reflects the saved additions, automatically recorded times, edits, and deletions
