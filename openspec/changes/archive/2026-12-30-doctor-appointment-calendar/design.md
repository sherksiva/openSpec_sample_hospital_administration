# Design

## Context

The doctor appointments route is protected by the doctor role and reads appointments from the browser-local register. It already filters records by the signed-in doctor's ID, displays booked/completed/declined status and messages, and supports completion or decline actions. The shared navigation currently exposes only the appointment list to doctors. See [proposal.md](./proposal.md) and [the capability spec](./specs/doctor-appointment-calendar/spec.md) for the new date-oriented behavior.

## Goals / Non-Goals

**Goals:**
- Keep the calendar read-only and use the same validated appointment records as the existing list.
- Keep month, selected date, and appointment counts derived from the signed-in doctor's records.
- Keep day selection and month navigation usable with keyboard and assistive technology.

**Non-Goals:**
- Add, edit, complete, or decline appointments from the calendar.
- Persist calendar selection between visits or add a server, synchronization, or external calendar integration.
- Change appointment ownership, status, time-zone interpretation, or the existing appointments list.

## Decisions

1. **Add a separate doctor-only route and navigation item.** Add a Calendar link beside Appointments and protect its route with the existing doctor-role guard. Keep the existing list as the action-oriented view so adding date navigation does not change current workflows.
   - **Alternative considered:** Replace the appointment list with a calendar. Rejected because doctors currently complete or decline bookings there and the request adds a calendar rather than removing those actions.

2. **Derive calendar data from existing records.** Filter appointments to the active doctor's ID once for the view; derive month markers/counts and the selected-date list from that filtered set. Do not store redundant counts or create a new persisted data shape.
   - **Alternative considered:** Persist calendar events separately. Rejected because the existing appointment record already owns date, time, status, patient, and messages.

3. **Use local component state for the displayed month and selected date.** Initialize both from the current date in `Asia/Kolkata`; selecting a day changes the date list, and previous/next controls move one month without clamping to appointment dates. Use date-only UTC arithmetic for month grids and weekday offsets so browser locale/time zone cannot shift appointment dates. Use a Monday-first week layout.
   - **Alternative considered:** Use browser-local date constructors or a date-picker dependency. Rejected because browser time zones can shift the app's date-only IST records, and the project has no date UI dependency.

4. **Show appointment count markers and read-only day details.** Each date cell with appointments displays its count; selecting it shows patient, appointment time, status, and saved messages in time order. Include all existing appointment statuses in both counts and results. Calendar cells and controls must expose accessible names and selection state.
   - **Alternative considered:** Show dots without counts or only the selected day's records. Rejected because a count helps identify dates with multiple visits before selecting a day.

5. **Keep the calendar browser-local.** It reflects the register loaded in the current browser and does not claim cross-device or real-time synchronization. Messages continue to render as text, not markup.

## Risks / Trade-offs

- [Browser time-zone behavior could shift the selected date or weekday alignment] → Build date-only values with UTC calendar arithmetic and derive "today" in `Asia/Kolkata`.
- [A calendar cell may be crowded when dates have many appointments] → Show a compact numeric count in the grid and expose the full patient/time details in the selected-day list.
- [The current register is browser-local] → Document the local-demo limitation; no cross-device synchronization is implied.

## Migration Plan

No persisted data migration is needed. Deploy the new route and view using the existing appointment register; rollback consists of removing the Calendar route and navigation entry without changing stored appointment records.
