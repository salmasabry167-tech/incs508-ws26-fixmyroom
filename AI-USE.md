# AI Usage Log

**Tool:** Claude Code (Anthropic)

AI was used **only to build the prototype** (`M1/prototype/`). It was **not** used for the SRS (`M1/SRS.md`). All features, requirements and SRS text were written by the team. The AI read the SRS only to know which features to build, and did not change it.

Three team members worked on the prototype with the AI: Mohanad Hany, Yassin Amr (Mashaly) and Mariam Hatem.

---

## Prompt 1: build the first working prototype

- **Date:** 26 November 2026
- **Team member:** Mohanad Hany
- **Prompt (summary):** "Read our SRS, the milestone brief and the FixMyRoom case. Do not change the SRS. Build a prototype in `M1/prototype/` with React and Vite, no real backend, data saved in the browser with sample data. Add a role switcher (resident, head caretaker, caretaker, contractor, management) instead of login. Show emails in an on-screen Email log. Make one screen for each feature F1-F5 that demonstrates all 15 requirements (REQ-1 to REQ-15 as R01-R15). Add a Requirements page and small R01-R15 tags in the screens, and a README with run steps, a demo script and a traceability table."
- **How the AI helped:** It set up the project and wrote the code for every screen: the report form with field errors, the duplicate warning and the reference number (F1); assigning, scheduling and setting priority (F2); "My requests" with status and the rule that residents see only their own requests (F3); recording the repair and confirming fixed or not fixed (F4); and reports with PDF and Excel download (F5). It also added a switch to simulate an email or download failure.
- **Output:** the React + Vite project in `M1/prototype/` (screens, sample data, Email log, Requirements page), `M1/prototype/README.md`, and the folder structure of the repository.
- **How it was verified:** The AI built the app and ran a script that tested the main actions. We then opened the app with `npm run dev` and clicked through F1-F5 ourselves.

## Prompt 2: give the prototype its own visual design

- **Date:** 28 November 2026
- **Team member:** Yassin Amr (Mashaly)
- **Prompt (summary):** "Redesign only the look of the prototype so it has its own identity. Do not change what it does or the R01-R15 traceability. First write a design plan (colours, fonts, layout) in `DESIGN.md`. Use the building as the interface: residents see their building with their room marked, the head caretaker sees a key board, management sees a building log. Use plain, simple words for international students. Make it work on phones, with big buttons and good contrast. Take screenshots and fix problems."
- **How the AI helped:** It wrote the design plan, chose the colours (concrete grey, enamel blue, signal yellow, brick red) and two fonts, and checked colour contrast. It rewrote the styles, added a floor plan of the building and the key board layout, rewrote button and error texts in simple English, and turned the R01-R15 tags into small "plates". It took screenshots on desktop and phone sizes and fixed layout problems.
- **Output:** `M1/prototype/DESIGN.md`, a new `styles.css`, the building plan and key board screens, simpler interface texts, and an updated demo script in the README.
- **How it was verified:** The AI ran a full click-through test of all 15 requirements after the redesign. We checked the new screens in the browser on a laptop and a phone.

## Prompt 3: make the prototype demo-ready

- **Date:** 29 to 30 November 2026
- **Team member:** Mariam Hatem
- **Prompt (summary):** "Raise the design to a polished level for the live demo without changing features or traceability. Work in phases and commit after each one: (1) a detailed drawn building where each request is a lit window, and a key board where you drag keys to assign jobs, with a keyboard alternative; (2) a motion system (page changes, form feedback, a reference number that prints like a ticket, charts that draw in); (3) a light theme and a dark 'basement mode' for caretakers, icons, empty states, and a switch to show or hide the requirement tags; (4) a guided demo mode that walks through F1-F5 and names each requirement. Respect reduced motion and keep it accessible."
- **How the AI helped:** It built the four phases and took screenshots at desktop and phone sizes after each one. It found and fixed two bugs from the first version: the "update shown within 10 seconds" note for REQ-8 never appeared, and three sample residents lived in rooms that do not exist on the building plan. It also helped write the README files and explained how to deploy the prototype on Vercel.
- **Output:** the building facade, drag-and-drop key board, animations, basement mode, icons, the guided demo, the updated `DESIGN.md` and `M1/prototype/README.md`, and the simplified root `README.md`. Each phase was saved as a separate git commit.
- **How it was verified:** After each phase the AI ran automated browser tests for all 15 requirements, drag-and-drop, the two-tab live update (REQ-8), the guided demo and reduced motion. All passed with no errors. We tested the deployed prototype (https://prototype-amber-eta.vercel.app) and the guided demo ourselves.

---

# Milestone 2

AI was used **only to update the prototype** (`M2/prototype/`). It was **not** used to write or edit the SRS (`M2/SRS.md`) or to decide its tags.

## Prompt 4: help us build the Milestone 2 prototype

- **Date:** 7 December 2026
- **Tool:** Claude Code (Anthropic)
- **Team member:** Mohanad Hany
- **Prompt (summary):** "Help me build the Milestone 2 prototype. Our team already changed the SRS: we removed one feature and added a new one. Read our SRS in the `M2` folder on the `Itr2` branch and do not change it. Start from our Milestone 1 prototype, keep the same design, and help me build the changes: take out the removed feature (F5) and add the new one (F6, emergency and urgent maintenance)."
- **How the AI helped us build it:** It wrote the code for these steps, following our SRS:
  1. Copied the Milestone 1 prototype into `M2/prototype/`, so F1 to F4 and the design stayed the same.
  2. Removed F5: the reports, the charts and the PDF and Excel download.
  3. Built the question "Is it urgent?" on the report form (REQ-16).
  4. Built the Urgent desk, where the head caretaker confirms severity and priority (REQ-17), with a different response time for each severity (REQ-18).
  5. Built the 5-minute clock that sends a reminder and then escalates the request to management (REQ-19).
  6. Built the safety message for the resident and the red alert for the staff (REQ-20).
  7. Chose example values where our SRS gives none: response times of 1, 4 and 24 hours, and 5 more minutes before escalation.
- **Output:** the working prototype in `M2/prototype/`, with run instructions, an updated guided demo and a traceability table.
- **How it was verified:** The AI tested all 17 active requirements in a browser at desktop and phone sizes, and all checks passed. It found and fixed one bug: the safety alert did not come back when the resident said the repair was not fixed. Checked by the team: ________

## Prompt 5: help us design the new feature

- **Date:** 8 December 2026
- **Tool:** Claude Code (Anthropic)
- **Team member:** Mohanad Hany
- **Prompt (summary):** "Can you make a new, unique design for the new feature, so that everyone sees the difference? Use your UI and UX design skills."
- **How the AI helped us build it:** It gave F6 its own look, different from the blue design of F1 to F4. When a request is urgent, the whole page turns fire-alarm red. It built a break-glass alarm box for "Is it urgent?", warning signs to choose a safety hazard, an alarm panel that shows where each urgent request is, a countdown dial, and large buttons for the severity. What the feature does did not change.
- **Output:** `src/components/Alarm.jsx`, a new `src/urgent.css`, and updated Urgent desk, Escalations and report screens in `M2/prototype/`.
- **How it was verified:** The AI repeated the browser test of all 17 active requirements and all checks passed. It checked screenshots at desktop and phone sizes in both themes and fixed the layout problems it found. Checked by the team: ________
