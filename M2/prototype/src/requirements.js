// Mapping of SRS requirements (REQ-n in M2/SRS.md) to Rnn, with the demonstrating screen.
// Descriptions are short summaries; the SRS wording in M2/SRS.md is the source of truth.
export const FEATURES = {
  F1: 'Reporting a problem',
  F2: 'Assigning and scheduling work',
  F3: 'Tracking request status',
  F4: 'Closing requests',
  F6: 'Emergency and urgent maintenance',
};

export const REQUIREMENTS = [
  { id: 'R01', srs: 'REQ-1', feature: 'F1', type: 'FR', text: 'Resident enters email (first use), building, floor, room/shared area, problem description and an optional photo.', role: 'resident', userId: 'r6', view: 'report', screen: 'Report a problem (as the first-time resident)', file: 'screens/ReportProblem.jsx' },
  { id: 'R02', srs: 'REQ-2', feature: 'F1', type: 'FR', text: 'System validates the email and mandatory fields (error, no submission) and shows a duplicate warning the resident can continue past.', role: 'resident', userId: 'r1', view: 'report', screen: 'Report a problem (submit empty; then Room 204 + Plumbing)', file: 'screens/ReportProblem.jsx, store.js (validateReport, findDuplicates)' },
  { id: 'R03', srs: 'REQ-3', feature: 'F1', type: 'FR', text: 'System shows confirmation with a reference number and sends a confirmation email; if the email fails, the resident is told and the report is kept.', role: 'resident', userId: 'r1', view: 'report', screen: 'Report a problem + Email log (toggle "Simulate email failure")', file: 'screens/ReportProblem.jsx, components/EmailLog.jsx, store.js (createRequest)' },
  { id: 'R04', srs: 'REQ-4', feature: 'F2', type: 'FR', text: 'Head caretaker can view requests and assign each to a caretaker or an external contractor.', role: 'head', userId: 'h1', view: 'assign', screen: 'Assign & schedule - "Assignee" column', file: 'screens/AssignSchedule.jsx' },
  { id: 'R05', srs: 'REQ-5', feature: 'F2', type: 'FR', text: 'Head caretaker can schedule the maintenance date and time.', role: 'head', userId: 'h1', view: 'assign', screen: 'Assign & schedule - "Schedule" column', file: 'screens/AssignSchedule.jsx' },
  { id: 'R06', srs: 'REQ-6', feature: 'F2', type: 'FR', text: 'Head caretaker can prioritize requests.', role: 'head', userId: 'h1', view: 'assign', screen: 'Assign & schedule - "Priority" column', file: 'screens/AssignSchedule.jsx' },
  { id: 'R07', srs: 'REQ-7', feature: 'F3', type: 'FR', text: 'Resident can view the current status of their maintenance requests.', role: 'resident', userId: 'r1', view: 'myrequests', screen: 'My requests (list and detail)', file: 'screens/MyRequests.jsx' },
  { id: 'R08', srs: 'REQ-8', feature: 'F3', type: 'NFR', text: 'A status change is shown to the resident within 10 seconds of the change.', role: 'resident', userId: 'r1', view: 'myrequests', screen: 'My requests - live "update shown in" badge (use two tabs)', file: 'screens/MyRequests.jsx, store.js (storage event)' },
  { id: 'R09', srs: 'REQ-9', feature: 'F3', type: 'NFR', text: 'Only the resident who owns a request can access its status.', role: 'resident', userId: 'r1', view: 'myrequests', screen: "My requests - \"Look up by reference\" with another resident's reference", file: 'screens/MyRequests.jsx, store.js (requestsForResident, lookupByRef)' },
  { id: 'R10', srs: 'REQ-10', feature: 'F4', type: 'FR', text: 'Caretaker records what was repaired, how long it took and their name after the repair.', role: 'caretaker', userId: 'c1', view: 'tasks', screen: 'My tasks - "Record repair" form', file: 'screens/TaskList.jsx' },
  { id: 'R11', srs: 'REQ-11', feature: 'F4', type: 'FR', text: 'Resident records whether the repair was made (fixed / not fixed).', role: 'resident', userId: 'r4', view: 'myrequests', screen: 'My requests - confirmation buttons', file: 'screens/MyRequests.jsx' },
  { id: 'R12', srs: 'REQ-12', feature: 'F4', type: 'FR', text: 'Confirmed fix closes the request; not fixed keeps it open.', role: 'resident', userId: 'r4', view: 'myrequests', screen: 'My requests - status after confirmation', file: 'store.js (confirmRepair)' },
  { id: 'R16', srs: 'REQ-16', feature: 'F6', type: 'FR', text: 'Resident chooses whether the request is urgent or not.', role: 'resident', userId: 'r1', view: 'report', screen: 'Report a problem - "Is it urgent?"', file: 'screens/ReportProblem.jsx' },
  { id: 'R17', srs: 'REQ-17', feature: 'F6', type: 'FR', text: 'Head caretaker views urgent requests and confirms their severity and priority.', role: 'head', userId: 'h1', view: 'urgent', screen: 'Urgent desk - "Waiting for review"', file: 'screens/UrgentDesk.jsx, store.js (reviewUrgent)' },
  { id: 'R18', srs: 'REQ-18', feature: 'F6', type: 'NFR', text: 'Urgent requests get different response-time targets based on their severity.', role: 'head', userId: 'h1', view: 'urgent', screen: 'Urgent desk - severity choices and "Reviewed, response target running"', file: 'config.js (SEVERITIES), store.js (respondBy), components/Urgent.jsx' },
  { id: 'R19', srs: 'REQ-19', feature: 'F6', type: 'FR', text: 'If an urgent request is not reviewed within 5 minutes a reminder is sent; if it stays unreviewed it is escalated to housing management.', role: 'management', userId: 'm1', view: 'escalations', screen: 'Escalations (clock on the Urgent desk, use "skip 5 minutes")', file: 'store.js (checkUrgentTimers), screens/Escalations.jsx' },
  { id: 'R20', srs: 'REQ-20', feature: 'F6', type: 'FR', text: 'When a safety hazard is sent, responsible staff get an alert and the resident gets a safety message.', role: 'resident', userId: 'r1', view: 'report', screen: 'Report a problem - "Is there a safety hazard?", then the red alert on the staff screens', file: 'store.js (announceUrgent), components/Urgent.jsx' },
];
