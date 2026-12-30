# Spec Delta

## Purpose

Lets staff maintain a local patient register, find a patient, associate a doctor, and review dated monitoring and medicine information for that patient.

## ADDED Requirements

### Requirement: User can register a patient
The system SHALL collect a patient's name and basic details, validate required fields, and generate a unique patient ID when a valid registration is saved.

#### Scenario: Patient is registered
- **WHEN** a user submits a registration with all required details
- **THEN** the patient is saved with a generated ID that is shown to the user

#### Scenario: Patient registration is incomplete
- **WHEN** a user submits a registration with a missing required detail
- **THEN** the system identifies the missing detail and does not create the patient

### Requirement: User can find a patient
The system SHALL let a user find a registered patient by ID or search by patient name, and SHALL offer a route to registration when an ID lookup has no match.

#### Scenario: Patient is found by ID
- **WHEN** a user submits an existing patient ID
- **THEN** the matching patient's details are displayed

#### Scenario: Patient ID has no match
- **WHEN** a user submits an ID that is not registered
- **THEN** the system reports that no patient was found and offers patient registration

#### Scenario: Patient is searched by name
- **WHEN** a user enters a patient name in the search
- **THEN** matching patient records are displayed

### Requirement: Patient list can be filtered by assigned doctor
The system SHALL let a user filter the patient list by the name of the doctor assigned to each patient.

#### Scenario: Patient list is filtered by doctor
- **WHEN** a user selects a doctor filter
- **THEN** the list shows patients assigned to that doctor

### Requirement: Patient can be associated with a doctor
The system SHALL let a user associate a patient record with a doctor from the doctor directory and show that assignment on the patient record.

#### Scenario: Doctor is assigned to a patient
- **WHEN** a user selects a doctor for a patient and saves the assignment
- **THEN** the patient record displays the assigned doctor's name

### Requirement: Patient history shows dated entries
The system SHALL let a user select a patient and review that patient's monitoring notes and medicine details as dated entries.

#### Scenario: Selected patient has history
- **WHEN** a user opens history for a patient with saved entries
- **THEN** the patient's history displays each entry with its date, monitoring information, and any recorded medicine details

#### Scenario: Selected patient has no history
- **WHEN** a user opens history for a patient without saved entries
- **THEN** the system shows that no history entries are available

### Requirement: Patient records persist in the browser
The system SHALL retain patient records, doctor assignments, and dated history entries in browser local storage so they remain available after the page is reloaded in that browser.

#### Scenario: User reloads the application
- **WHEN** a user reloads the application in the same browser after saving records
- **THEN** the saved patients, assignments, and history entries remain available
