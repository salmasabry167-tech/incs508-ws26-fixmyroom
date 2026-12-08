// Static configuration: buildings, floors, shared areas, statuses, categories.
export const BUILDINGS = [
  { id: 'b1', name: 'Spree House', floors: [-1, 0, 1, 2, 3], roomsPerFloor: 6 },
  { id: 'b2', name: 'Havel House', floors: [-1, 0, 1, 2, 3], roomsPerFloor: 6 },
  { id: 'b3', name: 'Tiergarten House', floors: [-1, 0, 1, 2, 3], roomsPerFloor: 6 },
];

export const SHARED_AREAS = [
  { floor: -1, name: 'Basement plant room' },
  { floor: 0, name: 'Laundry room' },
  { floor: 1, name: 'Shared kitchen' },
  { floor: 2, name: 'Shared kitchen' },
  { floor: 3, name: 'Common room' },
];

export function floorLabel(f) {
  return f === -1 ? 'Basement' : f === 0 ? 'Ground floor' : `Floor ${f}`;
}

// Locations selectable for a floor: private rooms + shared areas on that floor.
export function locationsFor(floor) {
  const f = Number(floor);
  const rooms = [];
  if (f >= 1) for (let i = 1; i <= 6; i++) rooms.push(`Room ${f}${String(i).padStart(2, '0')}`);
  const shared = SHARED_AREAS.filter((s) => s.floor === f).map((s) => s.name);
  return [...rooms, ...shared];
}

export const CATEGORIES = ['Plumbing', 'Electrical', 'Heating', 'Furniture', 'Appliance', 'Windows / doors', 'Other'];
export const PRIORITIES = ['Urgent', 'High', 'Normal', 'Low'];
export const STATUSES = ['New', 'Assigned', 'Scheduled', 'Awaiting confirmation', 'Reopened', 'Closed'];
export const isOpen = (r) => r.status !== 'Closed';
export const buildingName = (id) => BUILDINGS.find((b) => b.id === id)?.name ?? id;

// ---------------------------------------------------------------- F6: emergency and urgent maintenance
// R19: minutes the head caretaker has to review an urgent request before the reminder,
// and again after the reminder before it goes to housing management.
export const REVIEW_MINUTES = 5;
export const ESCALATE_MINUTES = 5;

// R18: response-time target per severity, counted from the moment the resident reported it.
// The SRS asks for different targets but does not fix the numbers: change them here.
export const SEVERITIES = [
  { id: 'Critical', hours: 1, help: 'People or the building are at risk now.' },
  { id: 'Serious', hours: 4, help: 'The room cannot be used, or the damage is growing.' },
  { id: 'Minor', hours: 24, help: 'It needs attention soon, but nobody is at risk.' },
];
export const severityById = (id) => SEVERITIES.find((s) => s.id === id);

// R20: safety hazards and what the resident must do.
export const HAZARDS = [
  { id: 'gas', label: 'Smell of gas', steps: ['Do not use switches, lighters or phones inside.', 'Open the windows if you can, then leave the building.', 'Call 112 from outside.'] },
  { id: 'fire', label: 'Fire or smoke', steps: ['Leave the building now. Do not use the lift.', 'Close doors behind you and warn your neighbours.', 'Call 112 from outside.'] },
  { id: 'water', label: 'Flooding or burst pipe', steps: ['Stay away from water near sockets or cables.', 'Leave the room and keep others out.', 'If anyone is in danger, call 112.'] },
  { id: 'electric', label: 'Bare wires or electric shock', steps: ['Do not touch the wires or anything wet near them.', 'Leave the room and keep others out.', 'If anyone is hurt, call 112.'] },
  { id: 'other', label: 'Something else that is dangerous', steps: ['Move away from the danger and keep others out.', 'If anyone is hurt or at risk, call 112.'] },
];
export const hazardById = (id) => HAZARDS.find((h) => h.id === id);
