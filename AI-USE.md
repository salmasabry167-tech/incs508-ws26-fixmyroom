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

## Entry 9 - Redesign phase 1: signature building facade and key board

- **Date:** 2026-11-29
- **Tool:** Claude Code
- **Team member:** TEAM MEMBER: ____
- **Purpose:** Make the building the hero: SVG facade with window states for the resident, hover/tap panels, and a drag-and-drop key board for the head caretaker with a keyboard alternative. Updated design plan.
- **Output produced:** `M1/prototype/DESIGN.md` (rewritten), `src/components/BuildingFacade.jsx` (replaces `BuildingPlan.jsx`), `src/components/Icon.jsx`, `src/components/Empty.jsx`, `src/motion.js`, `src/screens/AssignSchedule.jsx`, `src/screens/MyRequests.jsx`, `src/styles.css`.
- **How verified / tested / modified:** The AI took screenshots at 1440 px and 390 px and fixed the problems it saw (a status badge overlapping the reference plate, pipes hidden behind the plant room, tabs wrapping on phones). A headless-Chrome script passed for: mouse drag onto a hook assigns the request, keyboard pick-up and Enter assigns it, focus stays on the moved key, an urgent unassigned key swings, the window panel shows only the resident's own requests (R09). Manual check by a team member: ____


## Entry 10 - Redesign phase 2: motion system

- **Date:** 2026-11-29
- **Tool:** Claude Code
- **Team member:** TEAM MEMBER: ____
- **Purpose:** One set of motion tokens used everywhere: lift-style page transitions between roles (View Transitions API with a CSS fallback), floor indicator, field and error micro-interactions, send button that turns into the confirmation, reference number that prints like a ticket, duplicate warning that slides in and highlights the match, FLIP list reordering, toasts and email entries that name their source, count-up figures and drawn charts in the building log. Reports code is now lazy-loaded.
- **Output produced:** `src/motion.css`, `src/motion.js` (useFlip, useCountUp), `src/components/Charts.jsx`, `src/components/Lift.jsx`, changes in `src/store.js` (transitions, message sources), `Toasts.jsx`, `EmailLog.jsx`, `ReportProblem.jsx`, `MyRequests.jsx`, `TaskList.jsx`, `Reports.jsx`, `App.jsx`.
- **Bugs found and fixed while testing:** (1) The R08 "update shown in X s" badge never appeared, because a reset effect cleared the list of seen statuses right after mount. This bug was in the first version. (2) Three sample residents lived in rooms that do not exist on the plan (112, 210, 218). They now live in rooms 105, 205 and 203. The storage key changed to `fixmyroom.data.v2` so browsers load the corrected sample data.
- **How verified / tested / modified:** The AI ran headless-Chrome scripts. All R01-R15 checks passed, including R08 with two tabs (update shown 0.02 s after the change), the send-button confirmation and the empty report. There were no console errors or warnings. Screenshots were reviewed; the auto-opening email log now folds away after 6 s so it does not cover the building, and the trend line became a running total. Manual check by a team member: ____


## Entry 11 - Redesign phase 3: visual polish and basement mode

- **Date:** 2026-11-29
- **Tool:** Claude Code
- **Team member:** TEAM MEMBER: ____
- **Purpose:** Full token system with a light theme and a high-contrast dark "basement mode" (18px base text, 56px touch targets, night view of the building). A "Show requirements" switch hides or shows the R01-R15 plates. Category icons in lists and details, display headlines on the home screens, illustrated empty and error states.
- **Output produced:** `src/theme.css`, `src/components/HeaderTools.jsx`, changes in `App.jsx`, `MyRequests.jsx`, `TaskList.jsx`, `ReportProblem.jsx`, `Reports.jsx`, `main.jsx`.
- **How verified / tested / modified:** The AI computed WCAG contrast for every text pair in both themes. All pass AA: the lowest is 4.9:1 in light and 6.8:1 in basement mode. Screenshots at 1440 px and 390 px, including basement mode, led to fixes: area labels invisible on dark glass, a heavy white roof, header switches wrapping on phones. The R01-R15 click-through and drag tests passed again with no console errors. Manual check by a team member: ____


## Entry 12 - Redesign phase 4: guided demo and first-load moment

- **Date:** 2026-11-29
- **Tool:** Claude Code
- **Team member:** TEAM MEMBER: ____
- **Purpose:** "Guided demo" button: a 10-step walkthrough of F1-F5 in the real app. Each step switches role and screen, puts a spotlight on the relevant part and names the requirements (R01-R15) it shows. "Reset demo data" is reachable from the walkthrough and from Demo tools. A one-time first-load moment (building draws itself, about 1.3 s, skippable, off for reduced motion). No sound.
- **Output produced:** `src/components/DemoCoach.jsx`, `src/components/Intro.jsx`, `src/demo.css`, coach targets in `ReportProblem.jsx`, `MyRequests.jsx`, `TaskList.jsx`, `AssignSchedule.jsx`, `App.jsx`.
- **How verified / tested / modified:** The headless-Chrome checks passed: all 10 steps open the right screen with the spotlight on and together name R01-R15; Escape closes the walkthrough; the intro is gone about 1.4 s after page load and shows once per session. With prefers-reduced-motion there is no intro, no delay and no pulsing. The R01-R15 click-through passed with no console errors. A class-name clash (the overlay used the existing `.intro` class) was found and fixed. Manual check by a team member: ____


## Entry 13 - Redesign final pass: quality check, docs, final cut

- **Date:** 2026-11-29
- **Tool:** Claude Code
- **Team member:** TEAM MEMBER: ____
- **Purpose:** Final screenshot review at 1440, 390 and 360 px in both themes, the "Chanel check" (removed the key ring drawn above each key tag), a fix for the phone header, and final documentation.
- **Output produced:** `M1/prototype/DESIGN.md` (final tokens, contrast table, what was cut and why, review log), `M1/prototype/README.md` (run instructions, guided-demo script, R01-R15 table), small changes in `AssignSchedule.jsx`, `styles.css`, `demo.css`, `Icon.jsx`.
- **How verified / tested / modified:** The AI reran every headless-Chrome check (R01-R15 click-through, drag and keyboard move, two-tab R08, guided demo, first-load moment, reduced motion) with no failures and no console errors or warnings. It checked that no page scrolls sideways at 360 px, and that a fresh clone installs and builds. Manual check by a team member: ____
