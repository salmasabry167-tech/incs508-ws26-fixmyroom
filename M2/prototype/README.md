# FixMyRoom prototype (Milestone 2, Itr2)
n**Live prototype:** https://fixmyroom-m2.vercel.app

Clickable prototype of the FixMyRoom maintenance-request system for CampusLiving Berlin.
React + Vite, **no backend**: data lives in the browser's `localStorage` and is pre-filled with sample data
(3 buildings, rooms and shared areas, 6 residents, 3 caretakers, 2 external contractors, 14 requests in different statuses).
Emails and notifications are simulated by the on-screen **Email log** and by toasts.

The design concept (one building seen from every role), tokens and motion rules are in [DESIGN.md](DESIGN.md).

## What changed since Milestone 1

| Change                                                                 | In the prototype                                                                                                                                                          |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Removed** F5 Management reports (REQ-13 to REQ-15)             | The building log, its charts and the PDF / Excel export are gone, with the code and packages behind them.                                                                 |
| **Added** F6 Emergency and urgent maintenance (REQ-16 to REQ-20) | "Is it urgent?" and safety hazards on the report form, the head caretaker's **Urgent desk**, red safety alerts for staff, and **Escalations** for management. |

F1 to F4 work as before and keep the calm blue design. F6 has its own design, so the new feature is easy to see: the whole page turns fire-alarm red.

## Run it

Requires Node.js 18 or newer (tested with Node 24) and a current Chrome, Edge, Firefox or Safari.

```bash
cd M2/prototype
npm install
npm run dev
```

Open the URL printed by Vite (default http://localhost:5173).

To build a static version: `npm run build` (output in `dist/`, can be served by any static host).

This version keeps its own data, so it does not mix with the Milestone 1 prototype in the same browser. Use **Reset demo data** at any time to go back to the sample data.

## How to use

- **"Viewing as" and "Person"** (top right) replace a real login. Changing role moves the page like a lift; the floor sign next to the logo shows where you are (2 residents, G caretakers office, B basement, 3 management).
- **Tabs** show the screens for that role. **Requirements** is available for every role.
- **Show requirements** switch: shows or hides the small requirement plates on the screens (clean view or traceability view).
- **Basement mode** switch: dark, high-contrast theme with larger text and buttons, for caretakers on a phone in dim rooms.
- **Guided demo** button: an 11-step walkthrough of F1-F4 and F6 (see below). Escape closes it.
- **Demo tools** (bottom of the page): *Simulate email failure*, *Skip 5 minutes (urgent reviews)*, *Reset demo data*.
- **Email log** (bottom right) opens by itself when an email is sent and folds away after a few seconds. Each email says which action caused it.
- Data is shared between browser tabs; the role and person are per tab. This is how R08 is shown with two tabs.
- The first time the app opens in a browser session, the building draws itself (about 1.3 s; press any key or "Skip"). It is skipped if the system asks for reduced motion.

## Demo-mode script (about 6 minutes)

Press **Guided demo**. The coach panel switches to the right role and screen for each step, puts a yellow frame around the part to look at, and names the requirements. Do the action, then press **Next step**.

| Step | Feature | Requirements  | What to do                                                                                                                                                                                                                                            |
| ---- | ------- | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | F1      | R01           | First-time resident: the form asks for an email. Tap a window on the building to fill in floor and room, write the problem, optional photo.                                                                                                           |
| 2    | F1      | R02           | Press *Send report* with empty fields: errors appear under each field. Choose floor 2, Room 204, Plumbing: the duplicate warning slides in and highlights FMR-2026-1001. *Send report anyway* works.                                              |
| 3    | F1      | R03           | The button turns into "Report sent", then the reference number prints like a ticket and the window lamp flickers on. The email appears in the Email log. Tick *Simulate email failure* and send again: the report is kept and the resident is told. |
| 4    | F2      | R04, R05, R06 | Drag a key from "Needs a person" onto a hook (or use *Assign to*; keyboard: focus the key, Space, arrows, Enter). Save a visit date and time. Set the priority; urgent keys with nobody assigned swing.                                             |
| 5    | F4      | R10           | Caretaker: write what was repaired, minutes, name, *Save repair*. Try *Basement mode*.                                                                                                                                                            |
| 6    | F3      | R07, R08      | Resident home: the window shows the state; tap it. For R08 open a second tab, change the request there, and watch the window and the "Update shown ... s after the change" note.                                                                      |
| 7    | F3      | R09           | Type FMR-2026-1003 in *Find a request*: access is refused. Other rooms never show other residents' requests.                                                                                                                                        |
| 8    | F4      | R11, R12      | As Carlos Ruiz open FMR-2026-1004: *Not fixed* keeps it open (window stays lit), *Mark as fixed* closes it (window settles to a calm glow).                                                                                                       |
| 9    | F6      | R16, R20      | As a resident press the red alarm box: the glass breaks and the page turns red. Choose a warning sign: safety steps appear at once. Send it: the staff are alerted, see the Email log.                                                                |
| 10   | F6      | R17, R18      | Urgent desk: choose the severity (each has its own response target) and confirm the priority. The black panel shows where each alarm is, and the striped bar at the top is the safety alert.                                                          |
| 11   | F6      | R19           | Leave one request unreviewed. *Skip 5 minutes* once: the head caretaker gets a reminder. Press it again: the request goes to management, under Escalations. (Without the button this takes 5 + 5 real minutes.)                                     |

## Traceability: requirements to prototype

Numbering: SRS `REQ-n` = `Rnn`. Types are as classified in `M2/SRS.md`. R13 to R15 belonged to the removed feature F5 and are no longer in the prototype.

| ID  | SRS    | Feature | Type | Screen (role and tab)                                                                                     | Component / file                                                                                    |
| --- | ------ | ------- | ---- | --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| R01 | REQ-1  | F1      | FR   | Resident > Report a problem (email field for the first-time resident, place picker on the building)       | `src/screens/ReportProblem.jsx`, `src/components/BuildingFacade.jsx`                            |
| R02 | REQ-2  | F1      | FR   | Resident > Report a problem (field errors, duplicate warning)                                             | `ReportProblem.jsx`, `store.js` (`validateReport`, `findDuplicates`)                        |
| R03 | REQ-3  | F1      | FR   | Resident > Report a problem (ticket with reference number), Email log                                     | `ReportProblem.jsx`, `components/EmailLog.jsx`, `store.js` (`createRequest`, `sendEmail`) |
| R04 | REQ-4  | F2      | FR   | Head caretaker > Key board (drag to a hook, or "Assign to")                                               | `src/screens/AssignSchedule.jsx`, `store.js` (`assignRequest`)                                |
| R05 | REQ-5  | F2      | FR   | Head caretaker > Key board ("Visit date and time", "Save visit")                                          | `AssignSchedule.jsx`, `store.js` (`scheduleRequest`)                                          |
| R06 | REQ-6  | F2      | FR   | Head caretaker > Key board ("Priority")                                                                   | `AssignSchedule.jsx`, `store.js` (`setPriority`)                                              |
| R07 | REQ-7  | F3      | FR   | Resident > My requests (building facade, list and detail)                                                 | `src/screens/MyRequests.jsx`, `BuildingFacade.jsx`                                              |
| R08 | REQ-8  | F3      | NFR  | Resident > My requests (live update in a second tab, "update shown in" note)                              | `MyRequests.jsx`, `store.js` (`storage` event listener)                                       |
| R09 | REQ-9  | F3      | NFR  | Resident > My requests (only own list, reference lookup refused, facade shows only own requests)          | `MyRequests.jsx`, `store.js` (`requestsForResident`, `lookupByRef`), `BuildingFacade.jsx` |
| R10 | REQ-10 | F4      | FR   | Caretaker / Contractor > My tasks / My jobs, "Record the repair"                                          | `src/screens/TaskList.jsx`, `store.js` (`recordRepair`)                                       |
| R11 | REQ-11 | F4      | FR   | Resident > My requests ("Mark as fixed" / "Not fixed")                                                    | `MyRequests.jsx`                                                                                  |
| R12 | REQ-12 | F4      | FR   | Resident > My requests (Closed / Reopened result)                                                         | `store.js` (`confirmRepair`)                                                                    |
| R16 | REQ-16 | F6      | FR   | Resident > Report a problem ("Is it urgent?")                                                             | `src/screens/ReportProblem.jsx`, `store.js` (`createRequest`)                                 |
| R17 | REQ-17 | F6      | FR   | Head caretaker > Urgent desk ("Waiting for review")                                                       | `src/screens/UrgentDesk.jsx`, `store.js` (`reviewUrgent`)                                     |
| R18 | REQ-18 | F6      | NFR  | Head caretaker > Urgent desk (severity choices, "Respond by"); also on My tasks and My requests           | `src/config.js` (`SEVERITIES`), `store.js` (`respondBy`), `src/components/Urgent.jsx`     |
| R19 | REQ-19 | F6      | FR   | Head caretaker > Urgent desk (clock), Management > Escalations                                            | `store.js` (`checkUrgentTimers`), `src/screens/Escalations.jsx`                               |
| R20 | REQ-20 | F6      | FR   | Resident > Report a problem (safety message), head caretaker and caretaker screens (red alert), Email log | `store.js` (`announceUrgent`), `src/components/Urgent.jsx`                                    |

The same table, with a button that jumps to each screen, is in the app under **Requirements** (`src/requirements.js`). The guided demo steps are in `src/components/DemoCoach.jsx`.

## Project files

- `src/store.js`: data, sample data and all actions (the behavior).
- `src/screens/*`: one screen per feature. `src/components/*`: building facade, urgent and safety parts, icons, empty states, email log, toasts, guided demo, first-load moment.
- `src/styles.css` (tokens and components), `src/motion.css` (motion system), `src/theme.css` (basement mode, switches), `src/demo.css` (guided demo, first load), `src/urgent.css` and `src/components/Alarm.jsx` (the red alarm design of F6), `src/motion.js` (FLIP helper).
- Fonts (Archivo, Atkinson Hyperlegible) are installed with npm, so the app works offline.

## Notes and limitations (prototype only)

- No real login, server, email or database; the role switcher and Email log are simulations.
- Response targets are Critical 1 hour, Serious 4 hours, Minor 24 hours, counted from the report until the repair is recorded. The SRS asks for different targets but gives no numbers, so these are example values (`SEVERITIES` in `src/config.js`).
- The reminder comes after 5 minutes (REQ-19). The SRS does not say how long after that to escalate; the prototype waits another 5 minutes (`ESCALATE_MINUTES` in `src/config.js`).
- The clock runs in the browser, so the app must be open for a reminder to go out on time.
- A safety alert goes to the head caretaker and all caretakers, and stays on their screens until the repair is recorded.
- Photos are limited to 700 KB because they are stored in `localStorage`.
- Page transitions use the View Transitions API where the browser supports it (Chrome, Edge, Safari 18); other browsers get a CSS animation with the same direction.
