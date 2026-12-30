# Spec Delta

## Purpose

Provides a demo-only way for existing doctors and registered patients to enter the hospital app under the correct role. It identifies users from records already stored in the browser and does not provide production authentication.

## ADDED Requirements

### Requirement: Existing doctors and patients can sign in
The system SHALL allow a user to sign in by selecting a role and an identity that exists in the corresponding doctor directory or patient register.

#### Scenario: Doctor signs in using a directory identity
- **GIVEN** the doctor directory contains one or more doctors
- **WHEN** a user selects the doctor role, selects a listed doctor, and submits sign-in
- **THEN** the system SHALL establish a doctor session for that doctor

#### Scenario: Patient signs in using a registered identity
- **GIVEN** the patient register contains one or more patients
- **WHEN** a user selects the patient role, selects a listed patient, and submits sign-in
- **THEN** the system SHALL establish a patient session for that patient

#### Scenario: Selected identity is no longer available
- **GIVEN** a selected identity is not present in the current records
- **WHEN** the user submits sign-in
- **THEN** the system SHALL reject the sign-in and SHALL NOT establish a session

### Requirement: Navigation and protected views follow the signed-in role
The system SHALL expose appointment navigation and views only to the matching signed-in role.

#### Scenario: Doctor session navigation
- **GIVEN** a doctor is signed in
- **WHEN** the shared application navigation is displayed
- **THEN** it SHALL include the doctor's appointments view and SHALL NOT include patient appointment booking

#### Scenario: Patient session navigation
- **GIVEN** a patient is signed in
- **WHEN** the shared application navigation is displayed
- **THEN** it SHALL include appointment booking and SHALL NOT include the doctor's appointments view

#### Scenario: Signed-out user requests a protected appointment view
- **GIVEN** no user is signed in
- **WHEN** the user requests an appointment view
- **THEN** the system SHALL direct the user to sign in before showing that view

### Requirement: Users can end a demo session
The system SHALL let the signed-in user end the current demo session and return to the signed-out state.

#### Scenario: User signs out
- **GIVEN** a doctor or patient is signed in
- **WHEN** the user activates sign-out
- **THEN** the system SHALL clear the active identity and show the signed-out experience

### Requirement: Demo sign-in does not claim production security
The system SHALL identify this browser-local role selection as demo-only and SHALL NOT represent it as credential-verified or suitable for protecting real patient information.

#### Scenario: User views the sign-in experience
- **WHEN** the sign-in experience is displayed
- **THEN** it SHALL communicate that sign-in is a local demo and does not verify credentials
