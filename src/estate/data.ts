export type Status = "available" | "reserved" | "sold";
export type LayoutId = "2bhk" | "3bhk";
export type UnitCode = "A" | "B" | "C" | "D";
export type RoomType =
  | "living"
  | "kitchen"
  | "dining"
  | "bedroom"
  | "master"
  | "bath"
  | "foyer"
  | "study";

export interface Room {
  id: string;
  name: string;
  type: RoomType;
  x: number;
  z: number;
  w: number;
  d: number;
}

export interface Layout {
  id: LayoutId;
  label: string;
  rooms: Room[];
}

export interface Flat {
  id: string;
  floor: number;
  unit: UnitCode;
  layoutId: LayoutId;
  status: Status;
  carpetSqft: number;
  price: number;
  facing: string;
  origin: [number, number];
}

export interface Filter {
  layout: "all" | LayoutId;
  availableOnly: boolean;
}

export const PROJECT = {
  name: "Aranya Heights",
  location: "Baner, Pune",
  possession: "Dec 2028",
  salesEmail: "sales@example.com",
};

export const FLOORS = 12;
export const FLOOR_H = 3.2;
export const PODIUM_H = 4.5;
export const FLAT_W = 12;
export const FLAT_D = 8;
export const BUILDING_W = FLAT_W * 2;
export const BUILDING_D = FLAT_D * 2;
export const WALL_H = 2.7;
const SQM_TO_SQFT = 10.764;

export const floorBaseY = (floor: number) => PODIUM_H + (floor - 1) * FLOOR_H;

export const SCENE_COLORS = {
  background: "#EEEDE8",
  ground: "#D8D6CE",
  concrete: "#CBC7BD",
  glass: "#8FA6A2",
  podium: "#3F4846",
  ink: "#1A1E1D",
  wall: "#F4F2EC",
  foliage: "#7C9177",
  trunk: "#6B5B4B",
};

export const STATUS_META: Record<Status, { label: string; color: string }> = {
  available: { label: "Available", color: "#255F55" },
  reserved: { label: "Reserved", color: "#E0A63A" },
  sold: { label: "Sold", color: "#B4B7B2" },
};

export const LAYOUTS: Record<LayoutId, Layout> = {
  "3bhk": {
    id: "3bhk",
    label: "3 BHK",
    rooms: [
      { id: "living", name: "Living Room", type: "living", x: 0, z: 0, w: 5, d: 5 },
      { id: "kitchen", name: "Kitchen", type: "kitchen", x: 5, z: 0, w: 3, d: 3 },
      { id: "dining", name: "Dining", type: "dining", x: 5, z: 3, w: 3, d: 2 },
      { id: "master", name: "Master Bedroom", type: "master", x: 8, z: 0, w: 4, d: 5 },
      { id: "bed2", name: "Bedroom 2", type: "bedroom", x: 0, z: 5, w: 4, d: 3 },
      { id: "bath1", name: "Common Bath", type: "bath", x: 4, z: 5, w: 2, d: 3 },
      { id: "foyer", name: "Foyer", type: "foyer", x: 6, z: 5, w: 2, d: 3 },
      { id: "bed3", name: "Bedroom 3", type: "bedroom", x: 8, z: 5, w: 2.5, d: 3 },
      { id: "mbath", name: "Master Bath", type: "bath", x: 10.5, z: 5, w: 1.5, d: 3 },
    ],
  },
  "2bhk": {
    id: "2bhk",
    label: "2 BHK + Study",
    rooms: [
      { id: "living", name: "Living Room", type: "living", x: 0, z: 0, w: 6, d: 5 },
      { id: "kitchen", name: "Kitchen", type: "kitchen", x: 6, z: 0, w: 3, d: 3 },
      { id: "dining", name: "Dining", type: "dining", x: 6, z: 3, w: 3, d: 2 },
      { id: "master", name: "Bedroom 1", type: "master", x: 9, z: 0, w: 3, d: 5 },
      { id: "bed2", name: "Bedroom 2", type: "bedroom", x: 0, z: 5, w: 4, d: 3 },
      { id: "bath1", name: "Bathroom", type: "bath", x: 4, z: 5, w: 2, d: 3 },
      { id: "foyer", name: "Foyer", type: "foyer", x: 6, z: 5, w: 3, d: 3 },
      { id: "study", name: "Study", type: "study", x: 9, z: 5, w: 3, d: 3 },
    ],
  },
};

const UNITS: { code: UnitCode; layoutId: LayoutId; facing: string; origin: [number, number] }[] = [
  { code: "A", layoutId: "3bhk", facing: "Garden-facing", origin: [-FLAT_W, 0] },
  { code: "B", layoutId: "3bhk", facing: "Garden-facing", origin: [0, 0] },
  { code: "C", layoutId: "2bhk", facing: "Skyline-facing", origin: [-FLAT_W, -FLAT_D] },
  { code: "D", layoutId: "2bhk", facing: "Skyline-facing", origin: [0, -FLAT_D] },
];

const RATE_PER_SQFT: Record<LayoutId, number> = { "3bhk": 10400, "2bhk": 9800 };

export const roomAreaSqft = (room: Room) => Math.round(room.w * room.d * SQM_TO_SQFT);

const layoutCarpetSqft = (layout: Layout) =>
  layout.rooms.reduce((sum, room) => sum + roomAreaSqft(room), 0);

function statusFor(floor: number, unitIndex: number): Status {
  const bucket = (floor * 37 + unitIndex * 101 + 17) % 10;
  if (bucket < 5) return "available";
  if (bucket < 7) return "reserved";
  return "sold";
}

export const FLATS: Flat[] = Array.from({ length: FLOORS }, (_, i) => i + 1).flatMap((floor) =>
  UNITS.map((unit, unitIndex) => {
    const carpetSqft = layoutCarpetSqft(LAYOUTS[unit.layoutId]);
    const floorPremium = 1 + floor * 0.008;
    return {
      id: `${floor}${unit.code}`,
      floor,
      unit: unit.code,
      layoutId: unit.layoutId,
      status: statusFor(floor, unitIndex),
      carpetSqft,
      price: Math.round((carpetSqft * RATE_PER_SQFT[unit.layoutId] * floorPremium) / 10000) * 10000,
      facing: unit.facing,
      origin: unit.origin,
    };
  }),
);

export const matchesFilter = (flat: Flat, filter: Filter) =>
  (filter.layout === "all" || flat.layoutId === filter.layout) &&
  (!filter.availableOnly || flat.status === "available");

export function formatINR(value: number) {
  if (value >= 1e7) return `₹${(value / 1e7).toFixed(2)} Cr`;
  return `₹${(value / 1e5).toFixed(1)} L`;
}
