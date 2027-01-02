# Sample Hospital Activities

A clean, responsive React application for a small hospital register. It provides doctor availability, patient registration and lookup, doctor assignment, and dated patient history.

> **Demo limitation:** This application stores data in the current browser only. Sign-in is a local identity picker, not credential verification; there is no server, backup, or cross-device sync. Do not use it to protect or store real patient information.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Run locally

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. To run checks or create a production build:

```sh
npm test
npm run build
```

## Application walkthrough

The screenshots below show the main hospital workflows in the browser. Use the linked routes to open the corresponding page while the app is running locally.

### Hospital dashboard

<img src="src/assets/Hospital_home.png" width="900" alt="Hospital dashboard with patient totals, doctor availability, care-team roster, and quick actions">

**Route:** `/`

The dashboard provides a summary of the register and care-team availability, plus quick links to patient and history workflows.

### Demo sign-in

**Route:** `/login`

Select Doctor or Patient, then choose an existing doctor-directory entry or registered patient. This local identity picker does not verify credentials. Patients without a record can register one using the existing patient registration workflow. Signed-in doctors see Appointments and Calendar; signed-in patients see Book appointments. Sign out returns to the sign-in page.

### Book an appointment

<img src="src/assets/Book_appoinments.png" width="900" alt="Patient appointment booking screen with doctor selection, date, and available time slots">

**Route:** `/appointments/book`

After signing in as a registered patient, choose a doctor and date to see open 30-minute slots on weekdays from 9:00 AM through 5:30 PM (ending at 6:00 PM) India Standard Time. Doctors marked unavailable, weekends, and slots already booked or completed are not bookable. Patients may include an optional note that the doctor sees with the appointment.

### My appointments

<img src="src/assets/Appointment_timings.png" width="900" alt="Patient appointment updates with declined appointments and acknowledgement actions">

**Route:** `/appointments/mine`

Signed-in patients can review their own booked, completed, or declined appointments here. Declined appointments and doctor messages remain in this history after acknowledgement. Unacknowledged declines also appear as in-app alerts with an acknowledgement action, and the My appointments navigation item shows their count. Alerts and acknowledgement state persist in this browser-local demo; no email, SMS, or push notification is sent.

### Doctor appointments

<img src="src/assets/Appoinments.png" width="900" alt="Doctor appointments screen showing a booked patient visit and appointment actions">

<img src="src/assets/Appoinment_Reply.png" width="900" alt="Doctor appointment decline form with an optional message for the patient">

<img src="src/assets/Appoinment_Messages.png" width="900" alt="Doctor appointments screen showing declined appointments and saved patient and doctor messages">

**Route:** `/appointments`

After signing in as a doctor, review appointments assigned to that doctor, ordered by date and start time. Each item shows the patient's name, appointment time in IST, status, and any booking note. Mark a booked appointment completed or decline it with an optional message for the patient; declined times remain unavailable for booking.

### Doctor calendar

**Route:** `/appointments/calendar`

After signing in as a doctor, browse month by month in either direction and select any date to see that doctor's booked, completed, and declined appointments. Calendar dates show the appointment count; selected-day records include patient, time in IST, status, and any saved message. The calendar is read-only and uses the appointments saved in this browser.

### Doctor directory

<img src="src/assets/Doctor_directory.png" width="900" alt="Doctor directory showing available and unavailable doctors">

**Route:** `/doctors`

The directory lists the care team and lets staff change each doctor's availability.

<img src="src/assets/Add_Doctor.png" width="900" alt="Add doctor form for name, type, and availability">

**Route:** `/doctors/new`

The add-doctor form collects the doctor's name, specialty or type, and availability.

### Patient entry and lookup

<img src="src/assets/Patient_Entry.png" width="900" alt="Patient entry page with patient ID lookup and patient register">

**Route:** `/patients/lookup`

Patient entry supports exact lookup by ID, live register filtering by partial ID or name, doctor filtering, and doctor assignment. Active register filters are combined.

<img src="src/assets/Patient_Lookup.png" width="900" alt="Patient lookup showing selected patient details and export history">

**Route:** `/patients/lookup`

Selecting a patient reveals their details, assigned doctor, export history, and assignment controls.

### Patient history

<img src="src/assets/Patient_history_add_edit.png" width="900" alt="Patient history page with monitoring entry form and dated history records">

**Route:** `/patients/history`

The history page supports dated monitoring notes, optional medicine details, editing, and deletion.

### Print patient histories

<img src="src/assets/Print_patient_history.png" width="900" alt="Browser print dialog for saving the patient history export as a PDF">

**Route:** `/patients/history`

The print workflow opens the browser print dialog for PDF or printer output and records successful exports in patient details.

## Current features

- **Dashboard (`/`)** shows registered patient count, available/unavailable doctor totals, the doctor roster, and quick links to common workflows.
- **Doctor directory (`/doctors`)** begins with five sample doctors, shows specialty and availability, and lets staff mark doctors available or unavailable.
- **Add doctor (`/doctors/new`)** collects the doctor's name, type, and availability with basic required-field validation.
- **Register a patient (`/patients/new`)** collects name, date of birth, and contact number, then creates and displays a unique patient ID.
- **Patient entry (`/patients/lookup`)** finds a patient by exact ID and offers registration when there is no match. The patient register can be filtered live by partial ID, name, and assigned doctor; active filters are combined.
- **Patient history (`/patients/history`)** searches patients by name, then displays dated monitoring notes and recorded medicine details. New entries default to today's date (which staff can change) and automatically capture and display the local time as **Event time** when saved. The time is not manually editable. Each saved entry can be edited or deleted using its Manage controls; older entries without a recorded time remain readable. Entries may share a date and remain separate. Notes may include optional medicine name, dose, and instructions. Staff can print all patient histories and use the browser print dialog to save them as a PDF; each successful export is timestamped and added to every patient's export history.
- **Patient export history** is available in the Patient details panel, newest first. Export history timestamps are stored with each patient in this browser.
- **Demo sign-in (`/login`)** selects an existing doctor or registered patient record; it is not credential-based authentication. Appointment routes require the matching demo role.
- **Patient appointment booking (`/appointments/book`)** lets a signed-in patient book an open slot with a listed available doctor and optionally include a note for the doctor. Slots are 30 minutes on weekdays, 9 AM–6 PM IST; occupied slots are removed from availability.
- **My appointments (`/appointments/mine`)** shows only the signed-in patient's appointments and any doctor message attached to a declined booking. Unacknowledged declines appear in patient alerts and the navigation badge; acknowledging an alert clears it and the badge count but keeps the declined appointment and message in history. This is browser-local and does not send external notifications.
- **Doctor appointments (`/appointments`)** shows only the signed-in doctor's visits in date/time order. Doctors can mark booked visits completed or decline them with an optional patient message; declined visits remain visible and their time stays unavailable.
- **Doctor calendar (`/appointments/calendar`)** shows a month grid and date counts for the signed-in doctor's appointments. Selecting a date shows all of that doctor's booked, completed, and declined records, with details in IST. It is read-only and browser-local.

Medicine information is displayed as user-entered history only; the app does not recommend or interpret treatment.

## App Video


https://github.com/user-attachments/assets/caed7446-ffdb-42e2-94b7-777ca902b864



## Project structure

| File or folder | Purpose |
| --- | --- |
| `index.html` | Browser document title, viewport, and React mount element. |
| `package.json` | App dependencies and the `dev`, `test`, and `build` commands. |
| `package-lock.json` | Reproducible npm dependency versions for `npm ci`. |
| `vite.config.ts` | Vite React plugin and Vitest browser-like test environment. |
| `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json` | TypeScript settings for the app and Vite configuration. |
| `src/main.tsx` | Mounts the React application and global stylesheet. |
| `src/App.tsx` | Browser router entry for the app. |
| `src/app/AppRoutes.tsx` | Lazy-loaded page routes and the route loading/not-found states. |
| `src/app/AuthWorkflow.test.tsx` | Verifies demo sign-in, session restoration, sign-out, and protected routes. |
| `src/app/PatientAppointmentWorkflow.test.tsx` | Verifies patient appointment booking and slot availability feedback. |
| `src/app/PatientAppointmentsWorkflow.test.tsx` | Verifies patient-scoped appointment outcomes and decline messages. |
| `src/app/DoctorAppointmentWorkflow.test.tsx` | Verifies doctor appointment visibility, ordering, and completion. |
| `src/app/RecordsProvider.tsx` | Loads and updates shared app records and exposes visible storage failures. |
| `src/app/recordsContext.ts` | Shared type and React context for loaded records and update actions. |
| `src/app/useRecords.ts` | Guarded hook for reading and updating the record context. |
| `src/app/RecordsProvider.test.tsx` | Verifies browser-storage read failures are shown to the user. |
| `src/app/HospitalWorkflow.test.tsx` | Verifies registration, doctor assignment, history, dashboard updates, and persistence across reload. |
| `src/components/AppLayout.tsx` | Shared Cedar Grove branding, navigation, page outlet, and demo disclaimer. |
| `src/components/FormControls.tsx` | Shared native form, labeled field, input, select, and textarea components. |
| `src/components/FormControls.test.tsx` | Verifies shared form-control labels, native semantics, and prop forwarding. |
| `src/components/PageHeading.tsx` | Shared heading layout for route pages. |
| `src/pages/HomePage.tsx` | Lazy route entry for the dashboard. |
| `src/pages/SignInPage.tsx` | Local demo identity picker for doctors and registered patients. |
| `src/pages/PatientAppointmentBookingPage.tsx` | Doctor/date selection and appointment slot booking for patients. |
| `src/pages/PatientAppointmentsPage.tsx` | Patient-scoped appointment status and decline messages. |
| `src/pages/DoctorAppointmentsPage.tsx` | Doctor-specific appointment list and completion action. |
| `src/pages/DoctorDirectoryPage.tsx`, `src/pages/DoctorAddPage.tsx` | Lazy route entries for the doctor directory and add form. |
| `src/pages/PatientRegisterPage.tsx`, `src/pages/PatientLookupPage.tsx`, `src/pages/PatientHistoryPage.tsx` | Lazy route entries for patient workflows. |
| `src/features/dashboard/HospitalDashboard.tsx` | Dashboard summary cards, doctor status list, and quick actions. |
| `src/features/dashboard/HospitalDashboard.test.tsx` | Tests dashboard totals, roster, and navigation. |
| `src/features/doctors/DoctorDirectory.tsx` | Doctor cards and availability controls. |
| `src/features/doctors/DoctorForm.tsx` | Validated form for adding a doctor. |
| `src/features/doctors/types.ts` | Doctor and availability types. |
| `src/features/appointments/types.ts` | Appointment status and record types. |
| `src/features/auth/types.ts` | Local demo session type. |
| `src/features/doctors/seedDoctors.ts` | Five sample doctors used for first-run initialization. |
| `src/features/doctors/DoctorFeatures.test.tsx` | Tests seeded directory data, availability updates, and doctor validation. |
| `src/features/patients/PatientRegistrationForm.tsx` | Validated patient registration and generated-ID confirmation. |
| `src/features/patients/PatientLookup.tsx` | Patient ID/name lookup, doctor filter, and assignment workflow. |
| `src/features/patients/PatientHistory.tsx` | Dated monitoring and recorded medicine entry form and history display. |
| `src/features/patients/types.ts` | Patient and dated history record types. |
| `src/features/patients/PatientRegistry.test.tsx` | Tests registration, ID lookup, assignment, and patient filtering. |
| `src/features/patients/PatientHistory.test.tsx` | Tests empty/populated history, validation, and reload persistence. |
| `src/services/recordStore.ts` | Versioned local-storage read/write and first-run doctor seeding. |
| `src/services/demoSession.ts` | Validates and updates the active local demo identity. |
| `src/services/recordStore.test.ts` | Tests record seeding, persistence, invalid data, and storage errors. |
| `src/services/appointments.ts` | Weekday IST slots, booking validation, and completion operations. |
| `src/services/appointments.test.ts` | Tests appointment slots, booking conflicts, and completion ownership. |
| `src/services/ids.ts` | Shared ID generator for app records. |
| `src/App.css` | Shared app shell, navigation, heading, and responsive layout styles. |
| `src/index.css` | Global reset, typography, color tokens, and focus styles. |
| `src/App.test.tsx` | Route rendering, navigation, and not-found tests. |
| `public/` | Static files served as-is by Vite. |

Route-level page files are intentionally small entry points; domain behavior lives in `src/features/`, while shared navigation and browser persistence live in `src/components/` and `src/services/`.
