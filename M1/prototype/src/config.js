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
