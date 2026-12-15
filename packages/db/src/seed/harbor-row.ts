/**
 * "Harbor Row": the sample building used across development, tests and demos.
 *
 * SAMPLE DATA. The address, prices and fees are invented. The organization is flagged `isSample`
 * so every screen that shows it carries a "Sample data" label.
 *
 * The data is generated deterministically from `anchor` (today by default) so that available dates
 * and the price matrix always look current, while a fixed anchor gives byte-identical output for tests.
 */
import type { ConcessionRule, FeeInput, UnitStatus } from "@twinlease/schema";
import type { Address, Ring } from "../schema";

export const HARBOR_ROW_ORG_SLUG = "harbor-row-demo";
export const HARBOR_ROW_PROPERTY_SLUG = "harbor-row";

/** Building footprint: 48 m × 18 m, double-loaded corridor running east–west. */
export const BUILDING = { width: 48, depth: 18, corridor: 3, floorHeight: 3.2, groundHeight: 4.5 } as const;
export const RESIDENTIAL_LEVELS = [2, 3, 4, 5, 6] as const;

export const unitTypes = [
  {
    code: "S1",
    name: "Studio",
    beds: 0,
    baths: 1,
    sqftMin: 480,
    sqftMax: 520,
    finishes: ["quartz counters", "LVP floors"],
    baseRent: 1795_00,
  },
  {
    code: "A1",
    name: "One bedroom",
    beds: 1,
    baths: 1,
    sqftMin: 640,
    sqftMax: 700,
    finishes: ["quartz counters", "LVP floors", "walk-in closet"],
    baseRent: 2195_00,
  },
  {
    code: "A2",
    name: "One bedroom + den",
    beds: 1,
    baths: 1,
    sqftMin: 760,
    sqftMax: 810,
    finishes: ["quartz counters", "LVP floors", "den"],
    baseRent: 2495_00,
  },
  {
    code: "B1",
    name: "Two bedroom",
    beds: 2,
    baths: 2,
    sqftMin: 980,
    sqftMax: 1050,
    finishes: ["quartz counters", "LVP floors", "in-unit laundry"],
    baseRent: 3195_00,
  },
  {
    code: "C1",
    name: "Three bedroom",
    beds: 3,
    baths: 2,
    sqftMin: 1250,
    sqftMax: 1290,
    finishes: ["quartz counters", "LVP floors", "in-unit laundry", "corner windows"],
    baseRent: 4150_00,
  },
] as const;

/**
 * Stack: 8 units per floor, 4 on each side of the corridor (polygons are schematic until M1). Position 1–4 face south (the water),
 * 5–8 face north. Corner stacks are larger.
 */
const STACK: {
  pos: number;
  type: (typeof unitTypes)[number]["code"];
  x0: number;
  x1: number;
  side: "south" | "north";
}[] = [
  { pos: 1, type: "C1", x0: 0, x1: 14, side: "south" },
  { pos: 2, type: "A1", x0: 14, x1: 24, side: "south" },
  { pos: 3, type: "A2", x0: 24, x1: 34, side: "south" },
  { pos: 4, type: "B1", x0: 34, x1: 48, side: "south" },
  { pos: 5, type: "B1", x0: 34, x1: 48, side: "north" },
  { pos: 6, type: "S1", x0: 26, x1: 34, side: "north" },
  // x 22–26 on the north side is the stair and elevator core.
  { pos: 7, type: "A1", x0: 10, x1: 22, side: "north" },
  { pos: 8, type: "S1", x0: 0, x1: 10, side: "north" },
];

export const fees: FeeInput[] = [
  {
    kind: "application",
    label: "Application fee",
    amountCents: 50_00,
    cadence: "one_time",
    basis: "adult",
    required: true,
    refundable: false,
  },
  {
    kind: "admin",
    label: "Administration fee",
    amountCents: 250_00,
    cadence: "one_time",
    basis: "unit",
    required: true,
    refundable: false,
  },
  {
    kind: "deposit",
    label: "Security deposit",
    amountCents: 500_00,
    cadence: "one_time",
    basis: "unit",
    required: true,
    refundable: true,
  },
  {
    kind: "trash",
    label: "Trash and recycling",
    amountCents: 25_00,
    cadence: "monthly",
    basis: "unit",
    required: true,
    refundable: false,
  },
  {
    kind: "technology",
    label: "Building Wi-Fi",
    amountCents: 65_00,
    cadence: "monthly",
    basis: "unit",
    required: true,
    refundable: false,
  },
  {
    kind: "utility",
    label: "Water and sewer",
    amountCents: 45_00,
    cadence: "monthly",
    basis: "adult",
    required: true,
    refundable: false,
  },
  {
    kind: "pet_fee",
    label: "Pet fee",
    amountCents: 300_00,
    cadence: "one_time",
    basis: "pet",
    required: false,
    refundable: false,
  },
  {
    kind: "pet_rent",
    label: "Pet rent",
    amountCents: 50_00,
    cadence: "monthly",
    basis: "pet",
    required: false,
    refundable: false,
  },
  {
    kind: "parking",
    label: "Garage parking",
    amountCents: 175_00,
    cadence: "monthly",
    basis: "vehicle",
    required: false,
    refundable: false,
  },
  {
    kind: "storage",
    label: "Storage locker",
    amountCents: 40_00,
    cadence: "monthly",
    basis: "unit",
    required: false,
    refundable: false,
  },
];

export const concessions: { label: string; rule: ConcessionRule }[] = [
  {
    label: "One month free on leases of 13 months or more",
    rule: { type: "months_free", months: 1, minTermMonths: 13 },
  },
];

export const property = {
  name: "Harbor Row",
  slug: HARBOR_ROW_PROPERTY_SLUG,
  address: {
    line1: "100 Harbor Row",
    city: "Seattle",
    region: "WA",
    postalCode: "98121",
    country: "US",
  } satisfies Address,
  // Waterfront location chosen for sun studies; the building itself is fictional.
  lat: 47.6097,
  lng: -122.3465,
  timezone: "America/Los_Angeles",
  jurisdiction: "US-WA:seattle",
} as const;

export const TERMS = [6, 9, 12, 13, 15] as const;

/** Small deterministic PRNG (mulberry32) so seeds are reproducible. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function isoDay(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function addDays(d: Date, days: number): Date {
  const r = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  r.setUTCDate(r.getUTCDate() + days);
  return r;
}

function rect(x0: number, y0: number, x1: number, y1: number): Ring {
  return [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
  ];
}

export type PlannedUnit = {
  number: string;
  level: number;
  typeCode: string;
  polygon: Ring;
  sqft: number;
  status: UnitStatus;
  availableOn: string | null;
  features: string[];
  accessible: boolean;
  prices: { moveInDate: string; termMonths: number; rentCents: number }[];
};

export type PlannedFloor = {
  level: number;
  name: string;
  elevationM: number;
  heightM: number;
  spaces: {
    type: "amenity" | "corridor" | "core" | "unit";
    name: string;
    polygon: Ring;
    unitNumber?: string;
  }[];
};

export function planHarborRow(anchor: Date = new Date()) {
  const rand = rng(20261215);
  const { width, depth, corridor } = BUILDING;
  const corridorY0 = (depth - corridor) / 2;
  const corridorY1 = corridorY0 + corridor;

  const floors: PlannedFloor[] = [
    {
      level: 1,
      name: "Ground floor",
      elevationM: 0,
      heightM: BUILDING.groundHeight,
      spaces: [
        { type: "amenity", name: "Lobby and leasing office", polygon: rect(14, 0, 30, depth) },
        { type: "amenity", name: "Fitness studio", polygon: rect(30, 0, 48, corridorY0) },
        { type: "amenity", name: "Package room", polygon: rect(30, corridorY1, 38, depth) },
        { type: "amenity", name: "Bike storage", polygon: rect(38, corridorY1, 48, depth) },
        { type: "amenity", name: "Resident lounge", polygon: rect(0, 0, 14, depth) },
        { type: "corridor", name: "Ground corridor", polygon: rect(30, corridorY0, 48, corridorY1) },
      ],
    },
  ];
  const units: PlannedUnit[] = [];

  for (const level of RESIDENTIAL_LEVELS) {
    const elevationM = BUILDING.groundHeight + (level - 2) * BUILDING.floorHeight;
    const floor: PlannedFloor = {
      level,
      name: `Floor ${level}`,
      elevationM,
      heightM: BUILDING.floorHeight,
      spaces: [
        {
          type: "corridor",
          name: `Floor ${level} corridor`,
          polygon: rect(0, corridorY0, width, corridorY1),
        },
        { type: "core", name: `Floor ${level} stair and elevator`, polygon: rect(22, corridorY1, 26, depth) },
      ],
    };
    for (const s of STACK) {
      const type = unitTypes.find((t) => t.code === s.type)!;
      const number = `${level}${String(s.pos).padStart(2, "0")}`;
      const polygon =
        s.side === "south" ? rect(s.x0, 0, s.x1, corridorY0) : rect(s.x0, corridorY1, s.x1, depth);
      floor.spaces.push({ type: "unit", name: `Unit ${number}`, polygon, unitNumber: number });

      const sqft = Math.round(type.sqftMin + rand() * (type.sqftMax - type.sqftMin));
      const roll = rand();
      const status: UnitStatus =
        roll < 0.3 ? "available" : roll < 0.4 ? "notice" : level === 2 && s.pos === 3 ? "model" : "occupied";
      const availableOn =
        status === "available"
          ? isoDay(addDays(anchor, Math.floor(rand() * 21)))
          : status === "notice"
            ? isoDay(addDays(anchor, 30 + Math.floor(rand() * 45)))
            : null;

      const features = [
        s.side === "south" ? "Water view" : "City view",
        ...(level >= 5 ? ["Upper floor"] : []),
        ...(s.pos === 1 || s.pos === 4 || s.pos === 5 || s.pos === 8 ? ["Corner unit"] : []),
        ...(rand() < 0.3 ? ["Balcony"] : []),
      ];

      // Premiums: +$25/mo per floor above 2, +$150 water view.
      const monthly = type.baseRent + (level - 2) * 25_00 + (s.side === "south" ? 150_00 : 0);
      const prices: PlannedUnit["prices"] = [];
      if (status === "available" || status === "notice") {
        const first = new Date(`${availableOn}T00:00:00Z`);
        for (let w = 0; w < 4; w++) {
          const moveIn = isoDay(addDays(first, w * 7));
          for (const term of TERMS) {
            // Short terms cost more; later move-ins drift up slightly. Rounded to whole dollars.
            const termAdj =
              term === 6 ? 1.12 : term === 9 ? 1.05 : term === 12 ? 1 : term === 13 ? 0.99 : 0.98;
            const rent = Math.round((monthly * termAdj * (1 + w * 0.004)) / 100) * 100;
            prices.push({ moveInDate: moveIn, termMonths: term, rentCents: rent });
          }
        }
      }

      units.push({
        number,
        level,
        typeCode: type.code,
        polygon,
        sqft,
        status,
        availableOn,
        features,
        accessible: level === 2 && (s.pos === 2 || s.pos === 7),
        prices,
      });
    }
    floors.push(floor);
  }
  return { floors, units, footprint: rect(0, 0, width, depth) };
}
