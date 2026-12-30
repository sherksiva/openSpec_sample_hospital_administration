# Spec Delta

## Purpose

Gives each signed-in doctor a date-oriented view of that doctor's appointment schedule, making appointments on any past, current, or future date easy to find without replacing the existing appointment list.

## ADDED Requirements

### Requirement: The calendar is available only to signed-in doctors
The system SHALL provide the calendar navigation and view to signed-in doctors and SHALL prevent patients and signed-out users from accessing the doctor calendar.

#### Scenario: Signed-in doctor opens the calendar
- **GIVEN** a doctor is signed in
- **WHEN** the doctor opens the Calendar navigation item
- **THEN** the system SHALL display the doctor calendar

#### Scenario: Patient or signed-out user opens the calendar
- **GIVEN** a patient or signed-out user attempts to open the doctor calendar
- **WHEN** the calendar route is requested
- **THEN** the system SHALL NOT display doctor appointment records

### Requirement: Doctors can navigate to any calendar month
The system SHALL open the calendar on the current India Standard Time month and allow doctors to navigate to previous or future months without a date-range limit.

#### Scenario: Doctor opens the calendar
- **GIVEN** a doctor is signed in
- **WHEN** the doctor opens the calendar
- **THEN** the system SHALL show the current month in India Standard Time

#### Scenario: Doctor navigates to another month
- **GIVEN** the calendar is displaying a month
- **WHEN** the doctor selects the previous-month or next-month control
- **THEN** the system SHALL display the adjacent month, including months before or after dates that contain appointments

### Requirement: Doctors can find and review appointments by date
The system SHALL mark calendar dates that have the signed-in doctor's appointments and SHALL show that doctor's appointments for a selected date, including booked, completed, and declined records.

#### Scenario: Calendar month contains appointments
- **GIVEN** the signed-in doctor has appointments during the displayed month
- **WHEN** the calendar month is shown
- **THEN** each date with appointments SHALL be visibly marked with its appointment count

#### Scenario: Doctor selects a date with appointments
- **GIVEN** the signed-in doctor has appointments on a date in the displayed month
- **WHEN** the doctor selects that date
- **THEN** the system SHALL show each appointment's patient, date, time in India Standard Time, status, and any patient or decline message

#### Scenario: Doctor selects a date without appointments
- **GIVEN** the signed-in doctor has no appointments on a date in the displayed month
- **WHEN** the doctor selects that date
- **THEN** the system SHALL show an empty state for that date

### Requirement: Calendar records are scoped to the signed-in doctor
The system SHALL show only appointments assigned to the signed-in doctor in calendar markers and selected-date results.

#### Scenario: Another doctor has an appointment on the same date
- **GIVEN** another doctor has an appointment on a date displayed in the signed-in doctor's calendar
- **WHEN** the signed-in doctor views that date
- **THEN** the other doctor's appointment SHALL NOT appear in the date's count or appointment results
