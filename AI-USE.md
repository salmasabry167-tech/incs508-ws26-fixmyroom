# AI Usage Log

AI was used **only for the prototype** (`M1/prototype/`), never for `M1/SRS.md`, which was written by the team.
Fields marked `____` must be completed by the team after testing.

## Entry 1 - Repository setup and prototype scaffold

- **Date:** 2026-11-29
- **Tool:** Claude Code
- **Team member:** TEAM MEMBER: ____
- **Purpose:** Create the README placeholders and the React + Vite project scaffold (`package.json`, `vite.config.js`, `index.html`, static config, seed data and localStorage store).
- **Output produced:** `README.md`, `M1/prototype/package.json`, `vite.config.js`, `index.html`, `src/config.js`, `src/util.js`, `src/store.js`, `src/requirements.js`.
- **How verified / tested / modified:** ____

## Entry 2 - F1 Reporting a problem (R01-R03)

- **Date:** 2026-11-29
- **Tool:** Claude Code
- **Team member:** TEAM MEMBER: ____
- **Purpose:** Report form with validation, duplicate warning, reference number, simulated confirmation email and email-failure handling.
- **Output produced:** `src/screens/ReportProblem.jsx`, `src/components/EmailLog.jsx`, `Toasts.jsx`, `ReqTag.jsx`, `StatusBadge.jsx`.
- **How verified / tested / modified:** ____

## Entry 3 - F2 Assigning and scheduling (R04-R06)

- **Date:** 2026-11-29
- **Tool:** Claude Code
- **Team member:** TEAM MEMBER: ____
- **Purpose:** Head caretaker view with priority, assignee (caretaker or contractor) and date/time scheduling.
- **Output produced:** `src/screens/AssignSchedule.jsx`.
- **How verified / tested / modified:** ____

## Entry 4 - F3 Tracking status and F4 Closing requests (R07-R12)

- **Date:** 2026-11-29
- **Tool:** Claude Code
- **Team member:** TEAM MEMBER: ____
- **Purpose:** Resident "My requests" list/detail with live update indicator and ownership check; caretaker repair record; resident fixed / not fixed confirmation.
- **Output produced:** `src/screens/MyRequests.jsx`, `src/screens/TaskList.jsx`.
- **How verified / tested / modified:** ____

## Entry 5 - F5 Management reports (R13-R15)

- **Date:** 2026-11-29
- **Tool:** Claude Code
- **Team member:** TEAM MEMBER: ____
- **Purpose:** Report builder (type, period, filters), summary numbers, empty-data message, PDF/Excel export with failure message.
- **Output produced:** `src/screens/Reports.jsx`.
- **How verified / tested / modified:** ____

## Entry 6 - App shell, Requirements page, styling, documentation

- **Date:** 2026-11-29
- **Tool:** Claude Code
- **Team member:** TEAM MEMBER: ____
- **Purpose:** Role switcher, navigation, demo controls, Requirements traceability page, CSS, prototype README with demo script and traceability table, this log.
- **Output produced:** `src/App.jsx`, `src/screens/Requirements.jsx`, `src/styles.css`, `src/main.jsx`, `M1/prototype/README.md`, `AI-USE.md`.
- **How verified / tested / modified:** The AI ran `npm install` and `npm run build` (succeeded) and a Node script exercising the store logic (validation, duplicate detection, create, email failure, assign/schedule/priority, repair, confirm fixed/not fixed, access denied). Browser click-through by a team member: ____

## Entry 7 - Visual redesign: design plan (DESIGN.md)

- **Date:** 2026-11-29
- **Tool:** Claude Code
- **Team member:** TEAM MEMBER: ____
- **Purpose:** Write a design plan (palette, type, layout wireframes, alignment, principles) and review it against generic design defaults before building.
- **Output produced:** `M1/prototype/DESIGN.md`. Contrast ratios in it were computed with a small script, not estimated.
- **How verified / tested / modified:** ____

## Entry 8 - Visual redesign: styles, building plan, key board, copy

- **Date:** 2026-11-29
- **Tool:** Claude Code
- **Team member:** TEAM MEMBER: ____
- **Purpose:** Restyle the prototype without changing behavior: new CSS, bundled fonts (Archivo, Atkinson Hyperlegible via npm), building elevation component, key-board layout for the head caretaker, building-log layout for reports, requirement tags as plates, rewritten interface text and error messages.
- **Output produced:** `src/styles.css`, `src/main.jsx`, `src/components/BuildingPlan.jsx`, `StatusBadge.jsx`, `ReqTag.jsx`, `EmailLog.jsx`, all files in `src/screens/`, `src/App.jsx`, text changes in `src/store.js`, `index.html`, `package.json` (two font packages).
- **How verified / tested / modified:** The AI built the app, took screenshots of every role at 1280 px and 360 px width with headless Chrome, fixed the problems it found (card controls overflowing, list text running together, form spacing, toast covering the header), and ran a scripted click-through of F1-F5 (validation, duplicate warning, email failure, assign, schedule, repair, fixed / not fixed, access refused, report, empty report, export failure): all passed. The scripted PDF and Excel downloads were not opened. Manual check by a team member: ____
