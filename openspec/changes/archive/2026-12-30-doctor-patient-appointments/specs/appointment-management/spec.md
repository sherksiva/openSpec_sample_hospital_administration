# Spec Delta

## Purpose

Enables registered patients to book an available visit with a listed doctor and enables each doctor to review and complete that doctor's booked appointments in the browser-local hospital register.

## ADDED Requirements

### Requirement: Patients can find bookable doctor appointment slots
The system SHALL let a signed-in patient select a doctor and appointment date and show only open 30-minute slots for doctors marked available, between 9:00 AM and 6:00 PM India Standard Time on weekdays.

#### Scenario: Available doctor has open slots
- **GIVEN** a doctor is marked available and the patient selects a weekday date
- **WHEN** the patient views that doctor's appointment availability
- **THEN** the system SHALL show open slots starting at 9:00 AM and ending no later than 6:00 PM India Standard Time

#### Scenario: Doctor is unavailable or date is a weekend
- **GIVEN** a doctor is marked unavailable or the selected date is Saturday or Sunday
- **WHEN** the patient views appointment availability
- **THEN** the system SHALL show no bookable slots for that selection

#### Scenario: A slot is already booked
- **GIVEN** an appointment already occupies a doctor and date-time slot
- **WHEN** the patient views that doctor's availability for that date
- **THEN** the occupied slot SHALL NOT be offered for booking

### Requirement: Patients can book an open appointment slot
The system SHALL allow a signed-in patient to book one open slot for a selected doctor and SHALL associate the appointment with that patient and doctor.

#### Scenario: Patient books an open slot
- **GIVEN** a patient has selected an available doctor and an open slot
- **WHEN** the patient confirms the booking
- **THEN** the system SHALL create a booked appointment for that patient, doctor, date, and start time

#### Scenario: Slot is no longer open at confirmation
- **GIVEN** a patient has selected a slot that is no longer open
- **WHEN** the patient confirms the booking
- **THEN** the system SHALL reject the booking and SHALL NOT create a duplicate appointment for that slot

#### Scenario: No open slots are available
- **GIVEN** the selected doctor and date have no open slots
- **WHEN** the patient views availability
- **THEN** the system SHALL explain that no appointments are available for that selection

### Requirement: Doctors can review their own appointments
The system SHALL show a signed-in doctor that doctor's booked and completed appointments, ordered by date and start time, with patient identity, appointment date, start time, and status.

#### Scenario: Doctor views appointments
- **GIVEN** appointments exist for the signed-in doctor
- **WHEN** the doctor opens the appointments view
- **THEN** the system SHALL show only appointments assigned to that doctor, including their booked or completed status

#### Scenario: Patient booking appears for the doctor
- **GIVEN** a patient books an appointment with a doctor
- **WHEN** that doctor opens the appointments view
- **THEN** the new booking SHALL appear with the patient identity, date, time, and booked status

#### Scenario: Doctor has no appointments
- **GIVEN** no appointments are assigned to the signed-in doctor
- **WHEN** the doctor opens the appointments view
- **THEN** the system SHALL show an empty state indicating that there are no appointments

### Requirement: Doctors can mark their appointments completed
The system SHALL allow a signed-in doctor to mark one of that doctor's booked appointments completed and SHALL retain the completed appointment in the doctor's list.

#### Scenario: Doctor completes a booked appointment
- **GIVEN** a booked appointment belongs to the signed-in doctor
- **WHEN** the doctor marks it completed
- **THEN** the appointment SHALL show completed status in the doctor's appointments list

#### Scenario: Doctor attempts to complete another doctor's appointment
- **GIVEN** an appointment belongs to a different doctor
- **WHEN** the signed-in doctor attempts to mark it completed
- **THEN** the system SHALL leave the appointment unchanged

### Requirement: Appointment dates and times use India Standard Time
The system SHALL display and interpret appointment dates and times in India Standard Time (UTC+05:30), with appointment slots lasting 30 minutes and fitting within the stated daily hours.

#### Scenario: Slot boundaries are displayed in India time
- **GIVEN** a bookable weekday is selected
- **WHEN** appointment times are displayed
- **THEN** slots SHALL begin at 9:00 AM, advance in 30-minute increments, and end by 6:00 PM India Standard Time
