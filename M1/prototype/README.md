# FixMyRoom prototype (Milestone 1)

Clickable prototype of the FixMyRoom maintenance-request system for CampusLiving Berlin.
React + Vite, **no backend**: data lives in the browser's `localStorage` and is pre-filled with sample data
(3 buildings, rooms and shared areas, 6 residents, 3 caretakers, 2 external contractors, 11 requests in different statuses).
Emails and notifications are simulated by the on-screen **Email log** and by toasts.

## Run it

Requires Node.js 18+ (tested with Node 24).

```bash
cd M1/prototype
npm install
npm run dev
```

Open the URL printed by Vite (default http://localhost:5173).
Use **Reset demo data** (under "Demo tools" at the bottom of the page) at any time to restore the seeded data.

## How to use

- **"Viewing as" and "Person"** (top right) replace a real login. Pick a role and a person.
- **Tabs** show the screens for that role. The **Requirements (R01-R15)** tab is available for every role.
- Small purple **R0x** tags next to UI elements show which requirement that element demonstrates (hover for the text).
- **Demo tools** (collapsed section at the bottom of the page): *Simulate email failure*, *Simulate export failure* and *Reset demo data*.
- **Email log** (dark bar at the bottom right) opens by itself when a new email is sent.
- The design idea is described in [DESIGN.md](DESIGN.md): residents see a plan of their building, the head caretaker a key board, management a building log.
- Data is shared between browser tabs (localStorage); the role/user is per tab.

## 5-minute demo script

**1. F1 Reporting (R01-R03) - about 1.5 min**
1. Role *Resident*, user **New resident (first time)**, tab *Report a problem*. The email field appears (R01, first use).
2. Press *Send report* with empty fields: red validation errors, nothing is submitted (R02).
3. Fill: email `new@student.example`, Tiergarten House, Floor 1, Room 103 (no open request there, so no duplicate warning; you can also tap the room on the building plan), a category, a description (10+ characters), optionally a photo. Press *Send report*: "Report sent" with a reference number appears, the room lights up on the plan, and the confirmation email shows in the Email log (R03).
4. Switch user to **Amira Hassan**. Report: Spree House, Floor 2, *Room 204*, Plumbing. A duplicate warning lists the open request FMR-2026-1001; press *Send report anyway* (R02).
5. Tick *Simulate email failure* and submit another report: the report is saved, the resident is told the email failed, the Email log shows a FAILED entry (R03). Untick it again.

**2. F2 Key board: assign and schedule (R04-R06) - about 1 min**
1. Role *Head caretaker*, tab *Key board*. Each request is a key tag hanging under the person who holds it; new requests hang under "Needs a person".
2. For a *New* request set **Priority** (R06), pick **Assign to** a caretaker or an external contractor (R04, the tag moves to that person), then choose a **visit date and time** and press *Save visit* (R05). Status changes to Assigned / Scheduled, emails appear in the log.

**3. F4 Caretaker records the repair (R10) - about 45 s**
1. Role *Caretaker*, user **Jonas Weber** (or the person you assigned). Leave the repair form empty and submit to see the errors, then enter what was repaired, minutes taken and name, and press *Save repair*. The resident is notified in the Email log.

**4. F3 Tracking and F4 confirmation (R07-R09, R11-R12) - about 1.5 min**
1. Role *Resident*, user **Amira Hassan**, tab *My requests*: list with statuses, click a request for the progress timeline (R07).
2. Live update (R08): open a **second browser tab** of the app, set role *Resident* / Amira in tab 1, and use the *Head caretaker* or *Caretaker* role in tab 2 to change Amira's request. Tab 1 shows a toast and "Update shown 0.0x s after the change" (limit 10 s).
3. Privacy (R09): as Amira, type `FMR-2026-1003` (belongs to Mei Tanaka) in *Look up by reference number*: access is refused.
4. Role *Resident*, user **Carlos Ruiz**: request FMR-2026-1004 is *Awaiting confirmation*. Press **Not fixed**: status becomes *Reopened*, stays open (R12). In the Caretaker tab record the repair again, then as Carlos press **Mark as fixed**: status *Closed* (R11, R12).

**5. F5 Reports (R13-R15) - about 1 min**
1. Role *Management*, tab *Building log*. Choose type, period (weekly, monthly or custom), optional building and status. Press *Create report*: Received / Completed / Still open / Average repair time and the per-caretaker/contractor table (R13, R14).
2. Choose a filter combination with no result (for example Weekly + status *Closed*) to see the "No data found" message.
3. Press *Download PDF* or *Download Excel*. Tick *Simulate export failure* and export again: an error message appears and the report stays on screen (R15).

## Traceability: requirements to prototype

Numbering: SRS `REQ-n` = `R0n` / `R1n` in the same order. Types are as classified in `M1/SRS.md`.

| ID | SRS | Feature | Type | Screen (role and tab) | Component / file |
|---|---|---|---|---|---|
| R01 | REQ-1 | F1 | FR | Resident > Report a problem (email field for the first-time resident) | `src/screens/ReportProblem.jsx` |
| R02 | REQ-2 | F1 | FR | Resident > Report a problem (validation errors, duplicate warning) | `ReportProblem.jsx`, `store.js` (`validateReport`, `findDuplicates`) |
| R03 | REQ-3 | F1 | FR | Resident > Report a problem (confirmation, reference), Email log | `ReportProblem.jsx`, `components/EmailLog.jsx`, `store.js` (`createRequest`, `sendEmail`) |
| R04 | REQ-4 | F2 | FR | Head caretaker > Key board, "Assign to" field | `src/screens/AssignSchedule.jsx`, `store.js` (`assignRequest`) |
| R05 | REQ-5 | F2 | FR | Head caretaker > Key board, "Visit date and time" field | `AssignSchedule.jsx`, `store.js` (`scheduleRequest`) |
| R06 | REQ-6 | F2 | FR | Head caretaker > Key board, "Priority" field | `AssignSchedule.jsx`, `store.js` (`setPriority`) |
| R07 | REQ-7 | F3 | FR | Resident > My requests (building plan, list and detail) | `src/screens/MyRequests.jsx` |
| R08 | REQ-8 | F3 | NFR | Resident > My requests (toast and "update shown in" badge, two tabs) | `MyRequests.jsx`, `store.js` (`storage` event listener) |
| R09 | REQ-9 | F3 | NFR | Resident > My requests (only own list, reference lookup refused) | `MyRequests.jsx`, `store.js` (`requestsForResident`, `lookupByRef`) |
| R10 | REQ-10 | F4 | FR | Caretaker / Contractor > My tasks, Record repair form | `src/screens/TaskList.jsx`, `store.js` (`recordRepair`) |
| R11 | REQ-11 | F4 | FR | Resident > My requests (fixed / not fixed buttons) | `MyRequests.jsx` |
| R12 | REQ-12 | F4 | FR | Resident > My requests (Closed / Reopened result) | `store.js` (`confirmRepair`) |
| R13 | REQ-13 | F5 | FR | Management > Reports (type, period, building, status) | `src/screens/Reports.jsx` |
| R14 | REQ-14 | F5 | FR | Management > Reports (summary numbers, per-assignee table) | `Reports.jsx` (`buildReport`) |
| R15 | REQ-15 | F5 | FR | Management > Reports (PDF / Excel export, failure message) | `Reports.jsx` (`exportReport`) |

The same table, with a button that jumps to each screen, is in the app under **Requirements (R01-R15)** (`src/requirements.js`).

## Notes and limitations (prototype only)

- No real login, server, email or database; the role switcher and Email log are simulations.
- Report "weekly" means the last 7 days and "monthly" the last 30 days. "Completed" means status *Closed*; "average repair time" is the mean of the repair times recorded by caretakers for closed requests.
- Photos are limited to 700 KB because they are stored in `localStorage`.
- Look and feel: bundled fonts (Archivo, Atkinson Hyperlegible) so it works offline; all styles are in `src/styles.css`; the building plan is `src/components/BuildingPlan.jsx`.
- Project files: `src/store.js` (data, seed and all actions), `src/config.js` (buildings, categories, statuses), `src/screens/*` (one screen per feature), `src/components/*` (shared UI).
