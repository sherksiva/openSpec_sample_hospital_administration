# Spec Delta

## Purpose

Draws attention to newly declined appointments with persistent, patient-scoped in-app alerts and a navigation badge. It complements the existing appointments list and does not provide external notification delivery.

## ADDED Requirements

### Requirement: Patients see persistent alerts for unacknowledged declined appointments
The system SHALL show a signed-in patient an in-app alert for each of that patient's declined appointments that has not been acknowledged.

#### Scenario: Patient returns after an appointment is declined
- **GIVEN** a doctor's decline is saved for the patient and has not been acknowledged
- **WHEN** the patient next signs in or opens the app with a valid patient session
- **THEN** the system SHALL show an alert containing the doctor, original appointment date and time, declined status, and any decline message

#### Scenario: Alert remains after reload
- **GIVEN** the patient has not acknowledged a decline alert
- **WHEN** the app is reloaded
- **THEN** the alert SHALL remain visible to that patient

### Requirement: Patient navigation counts unacknowledged declines
The system SHALL show the signed-in patient a navigation badge whose count equals that patient's unacknowledged declined appointments.

#### Scenario: One or more declined appointments are unacknowledged
- **GIVEN** the patient has one or more unacknowledged declined appointments
- **WHEN** patient navigation is displayed
- **THEN** the badge SHALL show the number of those appointments

#### Scenario: No declined appointments are unacknowledged
- **GIVEN** the patient has no unacknowledged declined appointments
- **WHEN** patient navigation is displayed
- **THEN** the navigation SHALL show no decline badge

### Requirement: Patients can acknowledge decline alerts
The system SHALL let a patient acknowledge each of that patient's decline alerts and SHALL retain the declined appointment and message in the appointments list after acknowledgement.

#### Scenario: Patient acknowledges a decline
- **GIVEN** the patient has an unacknowledged decline alert
- **WHEN** the patient acknowledges that alert
- **THEN** the alert SHALL no longer be shown and the badge count SHALL decrease by one

#### Scenario: Acknowledgement persists
- **GIVEN** the patient has acknowledged a decline alert
- **WHEN** the app is reloaded
- **THEN** that alert SHALL remain acknowledged while the declined appointment and any message remain in My appointments

### Requirement: Decline alerts are private to the affected patient
The system SHALL show each decline alert and its acknowledgement state only to the patient associated with the declined appointment.

#### Scenario: Another patient signs in
- **GIVEN** a decline alert belongs to a different patient
- **WHEN** another patient signs in and views patient navigation or the app
- **THEN** the other patient SHALL NOT see the alert or its badge count
