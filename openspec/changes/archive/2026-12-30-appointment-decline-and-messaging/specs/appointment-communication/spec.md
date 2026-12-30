# Spec Delta

## Purpose

Lets patients and doctors exchange appointment-specific context and lets patients see the outcome of their bookings in the local hospital app. Messages remain browser-local and are not delivered through email or SMS.

## ADDED Requirements

### Requirement: Patients can include an optional note when booking
The system SHALL allow a patient to include an optional message with a booking and SHALL show that message to the assigned doctor on the appointment.

#### Scenario: Patient books with a note
- **GIVEN** a patient enters a message while booking an open slot
- **WHEN** the appointment is saved
- **THEN** the system SHALL retain the message and show it to the assigned doctor with the appointment

#### Scenario: Patient books without a note
- **GIVEN** a patient leaves the optional message blank
- **WHEN** the appointment is saved
- **THEN** the system SHALL save the appointment without a booking message

### Requirement: Doctors can decline a booked appointment with an optional message
The system SHALL let the assigned doctor decline a booked appointment and optionally provide a message for its patient.

#### Scenario: Assigned doctor declines with a message
- **GIVEN** a booked appointment belongs to the signed-in doctor
- **WHEN** the doctor declines it with a message
- **THEN** the system SHALL mark the appointment declined and retain the message for that patient

#### Scenario: Assigned doctor declines without a message
- **GIVEN** a booked appointment belongs to the signed-in doctor
- **WHEN** the doctor declines it without entering a message
- **THEN** the system SHALL mark the appointment declined without a decline message

#### Scenario: Doctor attempts to decline another doctor's appointment
- **GIVEN** a booked appointment belongs to a different doctor
- **WHEN** the signed-in doctor attempts to decline it
- **THEN** the system SHALL leave the appointment unchanged

### Requirement: Declined appointment slots remain unavailable
The system SHALL keep a declined appointment's doctor, date, and start-time slot unavailable to all patients.

#### Scenario: Patient checks a declined slot
- **GIVEN** a doctor has declined an appointment for a date and start time
- **WHEN** any patient views that doctor's availability for that date
- **THEN** the declined start-time slot SHALL NOT be offered for booking

### Requirement: Patients can view their appointment outcomes and decline messages
The system SHALL provide each signed-in patient an in-app view of only that patient's appointments, including their status and any message from the doctor when an appointment is declined.

#### Scenario: Patient views a declined appointment
- **GIVEN** the signed-in patient's appointment has been declined
- **WHEN** the patient opens their appointments view
- **THEN** the system SHALL show the declined status and any saved decline message

#### Scenario: Patient cannot view another patient's appointment
- **GIVEN** an appointment belongs to a different patient
- **WHEN** the signed-in patient opens their appointments view
- **THEN** that appointment and its messages SHALL NOT be shown
