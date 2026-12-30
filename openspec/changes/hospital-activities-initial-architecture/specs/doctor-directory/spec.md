# Spec Delta

## Purpose

Provides a straightforward doctor roster that staff can consult and maintain while seeing which doctors are available for patient assignment.

## ADDED Requirements

### Requirement: Doctor directory starts with sample doctors
The system SHALL provide a doctor directory containing at least five sample doctors, each with a name, doctor type, and availability state.

#### Scenario: Initial roster is available
- **WHEN** a user opens the doctor directory for the first time
- **THEN** at least five sample doctors and their details are displayed

### Requirement: User can add a doctor
The system SHALL let a user add a doctor with a name, doctor type, and availability state, and SHALL reject submissions missing required details.

#### Scenario: Doctor is added with valid details
- **WHEN** a user submits a doctor form with all required details
- **THEN** the new doctor appears in the directory

#### Scenario: Doctor form is incomplete
- **WHEN** a user submits a doctor form with a missing required detail
- **THEN** the system identifies the missing detail and does not add the doctor

### Requirement: Directory shows doctor availability
The system SHALL display each doctor's availability state in the directory so staff can distinguish available from unavailable doctors.

#### Scenario: User reviews doctor availability
- **WHEN** a user views the doctor directory
- **THEN** each listed doctor has a visible availability state

### Requirement: User can update doctor availability
The system SHALL let a user change a doctor's availability state and reflect the saved state in both the directory and dashboard.

#### Scenario: Doctor availability is changed
- **WHEN** a user changes a doctor's availability state
- **THEN** the new state is shown in the directory and dashboard
