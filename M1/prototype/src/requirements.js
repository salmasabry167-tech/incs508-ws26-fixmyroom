// Mapping of SRS requirements (REQ-1..REQ-15 in M1/SRS.md) to R01..R15, with the demonstrating screen.
// Descriptions are short summaries; the SRS wording in M1/SRS.md is the source of truth.
export const FEATURES = {
  F1: 'Reporting a problem',
  F2: 'Assigning and scheduling work',
  F3: 'Tracking request status',
  F4: 'Closing requests',
  F5: 'Management reports',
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
  { id: 'R13', srs: 'REQ-13', feature: 'F5', type: 'FR', text: 'Management creates a report by report type, time period and optional filters (building, status).', role: 'management', userId: 'm1', view: 'reports', screen: 'Reports - filter bar', file: 'screens/Reports.jsx' },
  { id: 'R14', srs: 'REQ-14', feature: 'F5', type: 'FR', text: 'Report shows requests received, completed, still open, average repair time and requests per caretaker/contractor.', role: 'management', userId: 'm1', view: 'reports', screen: 'Reports - summary numbers and workload table', file: 'screens/Reports.jsx' },
  { id: 'R15', srs: 'REQ-15', feature: 'F5', type: 'FR', text: 'Management exports the report as PDF or Excel; on failure the user is told and the report stays on screen.', role: 'management', userId: 'm1', view: 'reports', screen: 'Reports - Export buttons (toggle "Simulate export failure")', file: 'screens/Reports.jsx' },
];
