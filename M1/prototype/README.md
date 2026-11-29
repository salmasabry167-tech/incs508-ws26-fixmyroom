# FixMyRoom prototype (Milestone 1)

Clickable prototype of the FixMyRoom maintenance-request system for CampusLiving Berlin.
React + Vite, **no backend**: data lives in the browser's `localStorage` and is pre-filled with sample data
(3 buildings, rooms and shared areas, 6 residents, 3 caretakers, 2 external contractors, 11 requests in different statuses).
Emails and notifications are simulated by the on-screen **Email log** and by toasts.

The design concept (one building seen from every role), tokens and motion rules are in [DESIGN.md](DESIGN.md).

## Run it

Requires Node.js 18 or newer (tested with Node 24) and a current Chrome, Edge, Firefox or Safari.

```bash
cd M1/prototype
npm install
npm run dev
```

Open the URL printed by Vite (default http://localhost:5173).

To build a static version: `npm run build` (output in `dist/`, can be served by any static host).

If you used an older version of the prototype in the same browser, the sample data reloads automatically (storage key `fixmyroom.data.v2`). Use **Reset demo data** at any time to go back to the sample data.

## How to use

- **"Viewing as" and "Person"** (top right) replace a real login. Changing role moves the page like a lift; the floor sign next to the logo shows where you are (2 residents, G caretakers office, B basement, 3 management).
- **Tabs** show the screens for that role. **Requirements (R01-R15)** is available for every role.
- **Show requirements** switch: shows or hides the small R01-R15 plates on the screens (clean view or traceability view).
- **Basement mode** switch: dark, high-contrast theme with larger text and buttons, for caretakers on a phone in dim rooms.
- **Guided demo** button: a 10-step walkthrough of F1-F5 (see below). Escape closes it.
- **Demo tools** (bottom of the page): *Simulate email failure*, *Simulate export failure*, *Reset demo data*.
- **Email log** (bottom right) opens by itself when an email is sent and folds away after a few seconds. Each email says which action caused it.
- Data is shared between browser tabs; the role and person are per tab. This is how R08 is shown with two tabs.
- The first time the app opens in a browser session, the building draws itself (about 1.3 s; press any key or "Skip"). It is skipped if the system asks for reduced motion.

## Demo-mode script (about 6 minutes)

Press **Guided demo**. The coach panel switches to the right role and screen for each step, puts a yellow frame around the part to look at, and names the requirements. Do the action, then press **Next step**.

| Step | Feature | Requirements | What to do |
|---|---|---|---|
| 1 | F1 | R01 | First-time resident: the form asks for an email. Tap a window on the building to fill in floor and room, write the problem, optional photo. |
| 2 | F1 | R02 | Press *Send report* with empty fields: errors appear under each field. Choose floor 2, Room 204, Plumbing: the duplicate warning slides in and highlights FMR-2026-1001. *Send report anyway* works. |
| 3 | F1 | R03 | The button turns into "Report sent", then the reference number prints like a ticket and the window lamp flickers on. The email appears in the Email log. Tick *Simulate email failure* and send again: the report is kept and the resident is told. |
| 4 | F2 | R04, R05, R06 | Drag a key from "Needs a person" onto a hook (or use *Assign to*; keyboard: focus the key, Space, arrows, Enter). Save a visit date and time. Set the priority; urgent keys with nobody assigned swing. |
| 5 | F4 | R10 | Caretaker: write what was repaired, minutes, name, *Save repair*. Try *Basement mode*. |
| 6 | F3 | R07, R08 | Resident home: the window shows the state; tap it. For R08 open a second tab, change the request there, and watch the window and the "Update shown ... s after the change" note. |
| 7 | F3 | R09 | Type FMR-2026-1003 in *Find a request*: access is refused. Other rooms never show other residents' requests. |
| 8 | F4 | R11, R12 | As Carlos Ruiz open FMR-2026-1004: *Not fixed* keeps it open (window stays lit), *Mark as fixed* closes it (window settles to a calm glow). |
| 9 | F5 | R13, R14 | Building log: choose type, period, building and status, *Create report*. Figures count up, the line draws in, bars glide when you change filters. |
| 10 | F5 | R15 | *Download PDF* / *Download Excel*. With *Simulate export failure* ticked, an error explains what happened and the report stays on screen. |

## Traceability: requirements to prototype

Numbering: SRS `REQ-n` = `R0n` / `R1n` in the same order. Types are as classified in `M1/SRS.md`.

| ID | SRS | Feature | Type | Screen (role and tab) | Component / file |
|---|---|---|---|---|---|
| R01 | REQ-1 | F1 | FR | Resident > Report a problem (email field for the first-time resident, place picker on the building) | `src/screens/ReportProblem.jsx`, `src/components/BuildingFacade.jsx` |
| R02 | REQ-2 | F1 | FR | Resident > Report a problem (field errors, duplicate warning) | `ReportProblem.jsx`, `store.js` (`validateReport`, `findDuplicates`) |
| R03 | REQ-3 | F1 | FR | Resident > Report a problem (ticket with reference number), Email log | `ReportProblem.jsx`, `components/EmailLog.jsx`, `store.js` (`createRequest`, `sendEmail`) |
| R04 | REQ-4 | F2 | FR | Head caretaker > Key board (drag to a hook, or "Assign to") | `src/screens/AssignSchedule.jsx`, `store.js` (`assignRequest`) |
| R05 | REQ-5 | F2 | FR | Head caretaker > Key board ("Visit date and time", "Save visit") | `AssignSchedule.jsx`, `store.js` (`scheduleRequest`) |
| R06 | REQ-6 | F2 | FR | Head caretaker > Key board ("Priority") | `AssignSchedule.jsx`, `store.js` (`setPriority`) |
| R07 | REQ-7 | F3 | FR | Resident > My requests (building facade, list and detail) | `src/screens/MyRequests.jsx`, `BuildingFacade.jsx` |
| R08 | REQ-8 | F3 | NFR | Resident > My requests (live update in a second tab, "update shown in" note) | `MyRequests.jsx`, `store.js` (`storage` event listener) |
| R09 | REQ-9 | F3 | NFR | Resident > My requests (only own list, reference lookup refused, facade shows only own requests) | `MyRequests.jsx`, `store.js` (`requestsForResident`, `lookupByRef`), `BuildingFacade.jsx` |
| R10 | REQ-10 | F4 | FR | Caretaker / Contractor > My tasks / My jobs, "Record the repair" | `src/screens/TaskList.jsx`, `store.js` (`recordRepair`) |
| R11 | REQ-11 | F4 | FR | Resident > My requests ("Mark as fixed" / "Not fixed") | `MyRequests.jsx` |
| R12 | REQ-12 | F4 | FR | Resident > My requests (Closed / Reopened result) | `store.js` (`confirmRepair`) |
| R13 | REQ-13 | F5 | FR | Management > Building log (type, period, building, status) | `src/screens/Reports.jsx` |
| R14 | REQ-14 | F5 | FR | Management > Building log (figures, charts, per-person table) | `Reports.jsx` (`buildReport`), `components/Charts.jsx` |
| R15 | REQ-15 | F5 | FR | Management > Building log (PDF / Excel download, failure message) | `Reports.jsx` (`exportReport`) |

The same table, with a button that jumps to each screen, is in the app under **Requirements (R01-R15)** (`src/requirements.js`). The guided demo steps are in `src/components/DemoCoach.jsx`.

## Project files

- `src/store.js`: data, sample data and all actions (the behavior).
- `src/screens/*`: one screen per feature. `src/components/*`: building facade, charts, icons, empty states, email log, toasts, guided demo, first-load moment.
- `src/styles.css` (tokens and components), `src/motion.css` (motion system), `src/theme.css` (basement mode, switches), `src/demo.css` (guided demo, first load), `src/motion.js` (FLIP and count-up helpers).
- Fonts (Archivo, Atkinson Hyperlegible) are installed with npm, so the app works offline. The PDF and Excel code is only loaded when the building log is opened.

## Notes and limitations (prototype only)

- No real login, server, email or database; the role switcher and Email log are simulations.
- Report "weekly" means the last 7 days and "monthly" the last 30 days. "Completed" means status *Closed*; "average repair time" is the mean of the repair times recorded by caretakers for closed requests.
- Photos are limited to 700 KB because they are stored in `localStorage`.
- Page transitions use the View Transitions API where the browser supports it (Chrome, Edge, Safari 18); other browsers get a CSS animation with the same direction.
