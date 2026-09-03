// Shared constants/types used by BOTH apps/api and apps/mobile.
// Anything that must agree on both sides of the network belongs here.

// The name is a placeholder joke — keep it swappable from this one constant.
export const APP_NAME = "OnlyFins";

// Regions the Fishdex supports. Michigan-only for v1; the array exists so
// adding a state later is a data change, not a schema change.
export const REGIONS = ["michigan"] as const;
export type Region = (typeof REGIONS)[number];

// Gear categories for the Backpack. Mirrors the GearType enum in schema.prisma —
// if you change one, change the other.
export const GEAR_TYPES = ["ROD", "REEL", "LINE", "LURE"] as const;
export type GearType = (typeof GEAR_TYPES)[number];
