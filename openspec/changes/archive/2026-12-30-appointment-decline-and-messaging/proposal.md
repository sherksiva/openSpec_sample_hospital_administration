# Proposal

## Why

Patients and doctors currently have no way to exchange context through an appointment, and a doctor cannot communicate a declined booking back to the patient. This change adds browser-local appointment messages and a patient-facing view of booking outcomes without introducing external messaging services.

## What Changes

- Let patients attach an optional message when booking, visible to the assigned doctor.
- Let doctors decline a booked appointment with an optional message for the patient.
- Keep declined appointments in the doctor's list and keep their date/time unavailable for all patients.
- Add an in-app patient appointments view showing the patient's bookings, statuses, and any decline message.
- Keep messages and appointment outcomes in the existing browser-local register; do not add email, SMS, or backend delivery.

## Capabilities

### New Capabilities
- `appointment-communication`: Patient booking notes, doctor decline messages, and in-app patient visibility of appointment outcomes.

### Modified Capabilities

## Impact

- Appointment data types, validation, booking and decline actions.
- Patient booking and doctor appointment screens, plus a patient appointments view and role navigation.
- Browser-local record migration and README documentation.
- No external messaging service or dependency changes.
