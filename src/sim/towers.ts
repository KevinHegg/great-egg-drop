import { BALE_H, FLOOR, G, STOREY, WIND_TOWER, box, breach, lowered, slab, type Block, type LevelDef } from "./kitchen";

/**
 * Towers other than the Queen's kitchen. A tower is the same egg and the same straw under
 * another law: here, how hard things fall. Its rooms are made of the kitchen's own parts and
 * nothing else, and each was passed by the referee (`referee.ts`) before anyone played it.
 *
 * The first is the Windy Tower: things fall slowly in it, so that a fan is stronger than a
 * fall, and a wind tower that blows up can hold him in the air. It is in the kitchen's own look.
 */
export interface Tower {
  key: string;
  name: string;
  /** Its law, as the player is told it; and the few lines on its front card that say how it is played. */
  law: string;
  how: string;
  levels: LevelDef[];
  /** Its Great Egg Run: how many eggs there are to get down it, and the straw on the cart at the top. */
  run: { eggs: number; stock: number };
}

/** How hard things fall in the trial tower: a third as hard as in the kitchen, and a little over. */
export const LOW = 0.35;
const g = G * LOW;

/** A throw that gets from one place to another in so many seconds, where things fall this hard. */
function lob(from: { x: number; y: number }, to: { x: number; y: number }, time: number): { x: number; y: number } {
  return { x: (to.x - from.x) / time, y: (to.y - from.y + 0.5 * g * time * time) / time };
}

const WALLS: Block[] = [box(-4.8, 12.6, -4, 31.4, "wall"), box(4, 12.6, 4.8, 31.4, "wall"), box(-4, 13.4, 4, FLOOR, "stone")];

type Parts = Pick<LevelDef, "key" | "name" | "start" | "shove" | "blocks" | "nest" | "bales" | "spare" | "words"> & Partial<LevelDef>;

/** A room of the trial tower, written as if it stood at the top of the house: its walls and floor, and nothing in it that it does not name. */
function room(parts: Parts): LevelDef {
  return {
    ends: "roost",
    hatch: true,
    left: -4,
    right: 4,
    top: 31,
    bottom: 13,
    seesaws: [],
    wheels: [],
    doors: [],
    flaps: [],
    tanks: [],
    lifts: [],
    barrels: [],
    mats: [],
    mines: [],
    hearths: [],
    kettles: [],
    jellies: [],
    pies: [],
    gloves: [],
    traps: [],
    cats: [],
    switches: [],
    fans: [],
    toasters: [],
    cannons: [],
    crates: [],
    treacles: [],
    kegs: [],
    pails: [],
    skies: [],
    pits: [],
    cages: [],
    sockets: [],
    gravity: LOW,
    ...parts,
    blocks: [...WALLS, ...parts.blocks],
  };
}

/** A roost in a bottom corner: its straw, its kerb, and the straw banked up the wall behind it. */
function roost(side: 1 | -1, wide = 2.1): { blocks: Block[]; nest: LevelDef["nest"] } {
  const wall = side * 4;
  const kerb = wall - side * wide;
  return {
    blocks: [
      box(Math.min(wall, kerb), FLOOR, Math.max(wall, kerb), FLOOR + 0.5, "nest", true),
      box(Math.min(kerb, kerb - side * 0.3), FLOOR, Math.max(kerb, kerb - side * 0.3), FLOOR + 1, "nest", true),
      box(Math.min(wall, wall - side * 0.3), FLOOR, Math.max(wall, wall - side * 0.3), FLOOR + 3.8, "nest", true),
    ],
    nest: { x0: Math.min(kerb, wall - side * 0.3), x1: Math.max(kerb, wall - side * 0.3), y0: FLOOR + 0.4, y1: FLOOR + 1.9 },
  };
}

// ---------------------------------------------------------------- 1. The Long Fall

/** The shelf under the hatch, which falls to the right and stops short over the middle of the room. */
const ledgeAt = (x: number): number => 29.7 - 0.5 * (x + 4);
const LEDGE_END = -1.2;
/** The floor he comes down on, a long way below, against the far wall: it falls back to the left, and stops. */
const landAt = (x: number): number => 22 - 0.5 * (4 - x);
const LAND_END = 1;
/** The floor under that, which falls to the right, with the gap in it over the hung pan. */
const underAt = (x: number): number => 19.6 - 0.5 * (x + 4);
const UNDER_GAP = breach(underAt, -0.5, 0.6);
const UNDER_END = 1.8;
const FALL_ROOST = roost(1);

/**
 * The first room: what the law is. He rolls off a shelf at the top and falls most of the
 * height of the room, which in the kitchen would be the end of him. Here it is two seconds of
 * drifting across to the far side, and a crack at the bottom unless there is straw where he
 * comes down. After that, a gap over a pan, as in the Larder.
 */
const LONG_FALL = room({
  key: "low-fall",
  name: "The Long Fall",
  start: { x: -3.3, y: 30.2 },
  shove: -3,
  bales: 3,
  spare: 1,
  blocks: [
    slab(-4, ledgeAt(-4), LEDGE_END, ledgeAt(LEDGE_END), 0.3, "wood"),
    slab(LAND_END, landAt(LAND_END), 4, landAt(4), 0.4, "stone"),
    slab(-4, underAt(-4), UNDER_GAP.high, underAt(UNDER_GAP.high), 0.4, "wood"),
    ...UNDER_GAP.blocks,
    slab(UNDER_GAP.low, underAt(UNDER_GAP.low), UNDER_END, underAt(UNDER_END), 0.4, "wood"),
    ...FALL_ROOST.blocks,
  ],
  pits: [UNDER_GAP.pit],
  sockets: [UNDER_GAP.socket],
  nest: FALL_ROOST.nest,
  words: {
    opening: "Everything falls slowly here. Watch where he drifts to, and have straw there",
    map: "A very long drop",
    sign: "fall",
    fried: "Into the gap in the lower floor, and the pan under it. A bale in the gap is his bridge: there is plenty of time.",
    broken: "He fell the height of the room. It is slow, but it is still a long way: straw where he comes down.",
    caught: "He stopped, and the hook came down for him. It falls slowly too, but it gets there.",
  },
});

// ---------------------------------------------------------------- 2. The Crosswind

/** The fan at the top, on the right wall, which never stops: its mouth, and the bracket a bale stands on in front of it. */
const GALE = { x: 3.85, y: 27.2, bracket: 26.75, wide: 1.75 };
/** The shelf under the hatch in this room: not so steep, so that there is time to see the fan before he is off it. */
const sillAt = (x: number): number => 29.7 - 0.3 * (x + 4);
const SILL_END = -1.2;
/** Where he comes down if nothing blows him: straw against the right wall, which falls back to the left and stops. */
const bedAt = (x: number): number => 22 - 0.4 * (4 - x);
const BED_END = 1.2;
/** The clockwork fan under that, with its gold pan on top of it. */
const PUFF = { x: 3.85, y: 18.2, pan: { x: 3.1, y: 19.15, w: 1.2 } };
/** The jam pan the top fan blows him into, down the left wall; and the one across the floor, short of the roost. */
const JAM_LEFT = { x: -2.7, y: 22.6, w: 2.4, pan: 21.2 };
const JAM_FLOOR = { x: -0.3, y: 16.2, w: 2.6, pan: 15 };
const WIND_ROOST = roost(-1);

/**
 * The second room: wind. Where things fall this slowly a fan is stronger than the fall, and he
 * goes where it blows. There are two. The one at the top never stops, and blows him back
 * against the wall and down into a pan: a bale stood in its mouth stops it. The one at the
 * bottom is clockwork and stands still: a bale on its gold pan is two and a half seconds of
 * wind, and with that behind him as he comes off the straw he sails over the second pan to the
 * roost. Without it he comes down in the pan.
 */
const CROSSWIND = room({
  key: "low-wind",
  name: "The Crosswind",
  start: { x: -3.3, y: 30.2 },
  shove: -1.5,
  bales: 3,
  spare: 1,
  blocks: [
    slab(-4, sillAt(-4), SILL_END, sillAt(SILL_END), 0.3, "wood"),
    box(GALE.x - GALE.wide, GALE.bracket - 0.16, 4, GALE.bracket, "iron"),
    slab(BED_END, bedAt(BED_END), 4, bedAt(4), 0.4, "bed", true),
    ...WIND_ROOST.blocks,
  ],
  mats: [{ x0: 4, y0: bedAt(4), x1: BED_END, y1: bedAt(BED_END), crawl: 0.6 }],
  fans: [
    { x: GALE.x, y: GALE.y, side: -1, reach: 8, tall: 1.6 },
    { x: PUFF.x, y: PUFF.y, side: -1, reach: 8, tall: 2.5, pan: PUFF.pan },
  ],
  pits: [
    { x: JAM_LEFT.x, y: JAM_LEFT.y, w: JAM_LEFT.w, pan: JAM_LEFT.pan, hung: true },
    { x: JAM_FLOOR.x, y: JAM_FLOOR.y, w: JAM_FLOOR.w, pan: JAM_FLOOR.pan, hung: true },
  ],
  sockets: [
    { x: GALE.x - GALE.wide / 2, y0: GALE.bracket - 0.7, y1: GALE.y + 1.3, reach: 1, seat: { y: GALE.bracket + BALE_H / 2 + 0.03, turn: 0 } },
    { x: PUFF.pan.x, y0: PUFF.y - 0.9, y1: PUFF.pan.y + 1.4, reach: 1, seat: { y: PUFF.pan.y + BALE_H / 2 + 0.03, turn: 0 } },
  ],
  nest: WIND_ROOST.nest,
  words: {
    opening: "The top fan blows him into a pan. A bale stood in its mouth stops it",
    map: "A wind against him, and a wind for him",
    sign: "wind",
    fried: "A fan is stronger than a fall here. The top one wants a bale in its mouth before he is off the shelf; the bottom one wants a bale on its gold pan as he comes off the straw.",
    broken: "He came down hard. Where the wind takes him matters more here than where he started.",
    caught: "He stopped, and the hook came down for him.",
  },
});

// ---------------------------------------------------------------- 3. The Toast Rack

/** The toaster, on the floor: a bale lies in its slot a little below the rim. */
const RACK = { x: 0.4, w: 1.72, floor: 14.8, rim: 15.75 };
const RACK_L = RACK.x - RACK.w / 2 - 0.2;
const RACK_R = RACK.x + RACK.w / 2 + 0.2;
/** The straw he comes down on from the hatch, which falls to the right from the left wall to the toaster's rim. */
const strawAt = (x: number): number => RACK.rim + 0.07 + 0.36 * (RACK_L - x);
/** The wall between him and the roost: it stands against the far side of the toaster, and is too high to be got over by anything but toast. */
const PARTITION = { x0: RACK_R, x1: RACK_R + 0.4, top: 23.2 };
/** The clockwork fan, high on the left wall, with its gold pan on top of it: it blows across the top of the wall. */
const DRAUGHT = { x: -3.85, y: 25, pan: { x: -3.1, y: 25.95, w: 1.2 } };
const RACK_ROOST = roost(1, 4 - PARTITION.x1);

/**
 * The third room: up. The roost is behind a wall nine yards high. There is a toaster at the
 * foot of it, and in this tower toast goes up eleven yards and takes its time about it: he
 * hangs over the top of the wall for the best part of three seconds. A bale on the fan's pan
 * while he is up there, and he is blown over. With no toast in the toaster he is on the wires;
 * toast put in too soon pops before he gets there; and with no wind he comes straight back
 * down into the slot, where there had better be more toast.
 */
const TOAST_RACK = room({
  key: "low-toast",
  name: "The Toast Rack",
  start: { x: -1.7, y: 30.2 },
  shove: 0,
  bales: 4,
  spare: 2,
  blocks: [
    slab(-4, strawAt(-4), RACK_L, strawAt(RACK_L), 0.4, "bed", true),
    box(PARTITION.x0, FLOOR, PARTITION.x1, PARTITION.top, "stone"),
    // Straw up the far wall for him to be blown into.
    box(3.9, FLOOR + 3.8, 4, 29.6, "nest", true),
    ...RACK_ROOST.blocks,
  ],
  mats: [{ x0: -4, y0: strawAt(-4), x1: RACK_L, y1: strawAt(RACK_L), crawl: 0.6 }],
  toasters: [RACK],
  fans: [{ x: DRAUGHT.x, y: DRAUGHT.y, side: 1, reach: 8, tall: 1.5, pan: DRAUGHT.pan }],
  sockets: [
    { x: RACK.x, y0: RACK.floor - 0.6, y1: RACK.rim + 1.4, reach: 1.1, seat: { y: RACK.floor + BALE_H / 2 + 0.03, turn: 0 } },
    { x: DRAUGHT.pan.x, y0: DRAUGHT.y - 0.9, y1: DRAUGHT.pan.y + 1.4, reach: 1, seat: { y: DRAUGHT.pan.y + BALE_H / 2 + 0.03, turn: 0 } },
  ],
  nest: RACK_ROOST.nest,
  words: {
    opening: "Toast goes a long way up here. A bale in the toaster, less than three seconds before he is",
    map: "Up, and over the wall",
    sign: "breakfast",
    fried: "The toaster wants a bale in it when he gets there, and not three seconds before. Then, while he is up over the wall, a bale on the fan's gold pan.",
    broken: "He came down hard on something that was not straw.",
    caught: "He stopped, and the hook came down for him.",
  },
});

// ---------------------------------------------------------------- 4. The Trifle

const WOBBLE_W = 1.5;
const WOBBLE_LEAN = 0.26;
/** The jelly under the hatch, which leans to the wall; and the one across the room, which leans back towards the middle. */
const NEAR = { x: -2.9, y: 20, turn: WOBBLE_LEAN };
const FAR = { x: 2, y: 22.6, turn: WOBBLE_LEAN };
/** The pan hung on the far wall, under the gap between the second jelly and the wall. */
const SKILLET = { x: 3.3, y: 20.4, w: 1.4, pan: 19.2 };
/** The floor under it all, which falls to the left from the right wall to the roost. */
const trayAt = (x: number): number => 15.55 + 0.5 * (x + 1.5);
const TRAY_END = -1.5;
const TRIFLE_ROOST = roost(-1);

/**
 * The fourth room: jelly, which throws whatever comes down on it, and here throws it a long
 * slow way. He drops on the first, and it sends him across the room to the second, and the
 * second sends him over its own high side and down the wall into a pan. A bale sunk in a
 * jelly stops it. Stop the first and he is stuck against the wall. Stop the second and he
 * wallows off the low side of it, and that is a hard floor six yards down: straw where he is
 * going to come down, and he rolls off it into the roost.
 */
const TRIFLE = room({
  key: "low-jelly",
  name: "The Trifle",
  start: { x: NEAR.x, y: 30.2 },
  shove: 0,
  bales: 3,
  spare: 1,
  blocks: [slab(TRAY_END, trayAt(TRAY_END), 4, trayAt(4), 0.4, "stone"), ...TRIFLE_ROOST.blocks],
  jellies: [
    { x: NEAR.x, y: NEAR.y, w: WOBBLE_W, turn: NEAR.turn, toss: lob({ x: NEAR.x, y: NEAR.y + 0.6 }, { x: FAR.x, y: FAR.y + 0.6 }, 3) },
    { x: FAR.x, y: FAR.y, w: WOBBLE_W, turn: FAR.turn, toss: { x: 1.2, y: 2.3 } },
  ],
  pits: [{ x: SKILLET.x, y: SKILLET.y, w: SKILLET.w, pan: SKILLET.pan, hung: true }],
  nest: TRIFLE_ROOST.nest,
  words: {
    opening: "Jelly throws him, and a long way here. A bale sunk in a jelly stops it throwing",
    map: "Two jellies and a pan",
    sign: "pastry",
    fried: "The second jelly throws him down the wall into the pan. A bale in that jelly; then straw on the floor where he comes off it.",
    broken: "It is a hard floor under the second jelly, and six yards down. Straw where he is going to land.",
    caught: "The first jelly leans to the wall: stopped, it only keeps him. It is the second that wants stopping.",
  },
});

// ---------------------------------------------------------------- 5. The Empress's Landing

/** The shelf under the hatch, top right, which falls to the left and stops over the middle of the room. */
const perchAt = (x: number): number => 29.7 - 0.5 * (4 - x);
const PERCH_END = 1.4;
/** The toaster, on the floor left of the middle; and the wall against the far side of it. */
const GRILL = { x: -0.9, w: 1.72, floor: 14.8, rim: 15.75 };
const GRILL_L = GRILL.x - GRILL.w / 2 - 0.2;
const GRILL_R = GRILL.x + GRILL.w / 2 + 0.2;
const SCREEN = { x0: GRILL_R, x1: GRILL_R + 0.4, top: 22 };
/** The straw he comes down on, across the room from where he started: it falls to the right, to the toaster's rim. */
const litterAt = (x: number): number => GRILL.rim + 0.07 + 0.36 * (GRILL_L - x);
/** The clockwork fan, high on the left wall, with its gold pan on top of it. */
const BLAST = { x: -3.85, y: 25, pan: { x: -3.1, y: 25.95, w: 1.2 } };
/** The jelly against the far wall, which leans back towards the middle; and the pan it throws into, hung on the back of the wall. */
const LAST = { x: 3.25, y: 19.5, turn: WOBBLE_LEAN };
const GRIDDLE = { x: SCREEN.x1 + 0.65, y: 22, w: 1.3, pan: 20.8 };
const LANDING = roost(1, 4 - SCREEN.x1);

/**
 * The last room, and all of it at once. He comes off the shelf and drifts the whole way
 * across the room to straw on the far side, which takes him to a toaster: toast, or the
 * wires. The toast puts him up over the wall, and the fan, wound while he is up there, blows
 * him across to the far wall, where he slides down on to a jelly: and that throws him back
 * into a pan hung on the wall. A bale in the jelly, at any time, and he wallows off it and
 * comes down under the pan, in the Empress's nest.
 */
const LANDING_ROOM = room({
  key: "low-nest",
  name: "The Empress's Landing",
  ends: "nest",
  start: { x: 3.3, y: 30.2 },
  shove: 3,
  bales: 5,
  spare: 2,
  blocks: [
    slab(PERCH_END, perchAt(PERCH_END), 4, perchAt(4), 0.3, "wood"),
    slab(-4, litterAt(-4), GRILL_L, litterAt(GRILL_L), 0.4, "bed", true),
    box(SCREEN.x0, FLOOR, SCREEN.x1, SCREEN.top, "stone"),
    // Straw up both walls: he is blown into each of them.
    box(-4, 17.5, -3.9, 23.2, "nest", true),
    box(3.9, 20.3, 4, 29, "nest", true),
    ...LANDING.blocks,
  ],
  mats: [{ x0: -4, y0: litterAt(-4), x1: GRILL_L, y1: litterAt(GRILL_L), crawl: 0.6 }],
  toasters: [GRILL],
  fans: [{ x: BLAST.x, y: BLAST.y, side: 1, reach: 8, tall: 1.5, pan: BLAST.pan }],
  jellies: [{ x: LAST.x, y: LAST.y, w: WOBBLE_W, turn: LAST.turn, toss: { x: -1.1, y: 3.6 } }],
  pits: [{ x: GRIDDLE.x, y: GRIDDLE.y, w: GRIDDLE.w, pan: GRIDDLE.pan, hung: true }],
  sockets: [
    { x: GRILL.x, y0: GRILL.floor - 0.6, y1: GRILL.rim + 1.4, reach: 1.1, seat: { y: GRILL.floor + BALE_H / 2 + 0.03, turn: 0 } },
    { x: BLAST.pan.x, y0: BLAST.y - 0.9, y1: BLAST.pan.y + 1.4, reach: 1, seat: { y: BLAST.pan.y + BALE_H / 2 + 0.03, turn: 0 } },
  ],
  nest: LANDING.nest,
  words: {
    opening: "All of it at once: toast, then wind, and a jelly to stop. He is a long time in the air: use it",
    map: "Toast, wind and jelly, and home",
    sign: "nest",
    fried: "Toast in the toaster less than three seconds before he is. The fan while he is up over the wall. And a bale in the jelly, any time you like.",
    broken: "He came down hard on something that was not straw.",
    caught: "He stopped, and the hook came down for him.",
  },
});

// ---------------------------------------------------------------- The Updraught

/** The wind tower, on its block in the middle of the floor: its mouth, how high its wind goes, and half how wide that is. */
const SPOUT = { x: 0.4, y: 16.3, reach: 6.5, tall: 1 };
/** The clockwork fan on the right wall, which blows across the bottom of that wind; and its gold pan. */
const NUDGE = { x: 3.85, y: 18.8, pan: { x: 3.1, y: 19.75, w: 1.2 } };
/** The floor between the tower and the roost, which falls to the roost. */
const apronAt = (x: number): number => 15.5 + 0.5 * (x + 1.5);
const APRON = { x0: -1.5, x1: SPOUT.x - 0.78 };
const SPOUT_ROOST = roost(-1);

/**
 * A wind tower: a fan on the floor with its mouth to the ceiling. In this house its wind is
 * stronger than the fall, so whoever comes down over it is thrown back up as far as he fell,
 * and comes down again, and so on: he is safe there, and he is going nowhere, and the hook is
 * on its way. The fan on the wall blows across the bottom of his bounce. Wound while he is
 * down in front of it, it has him out of the wind and against the straw over the roost; wound
 * while he is up out of its reach, it is wasted.
 */
const UPDRAUGHT_ROOM = room({
  key: "low-up",
  name: "The Updraught",
  start: { x: SPOUT.x, y: 30.2 },
  shove: 0,
  bales: 3,
  spare: 2,
  blocks: [
    box(SPOUT.x - 0.78, FLOOR, SPOUT.x + 0.78, SPOUT.y - WIND_TOWER, "stone"),
    slab(APRON.x0, apronAt(APRON.x0), APRON.x1, apronAt(APRON.x1), 0.4, "stone"),
    box(-4, FLOOR + 3.8, -3.9, 26, "nest", true),
    ...SPOUT_ROOST.blocks,
  ],
  fans: [
    { x: SPOUT.x, y: SPOUT.y, side: 1, reach: SPOUT.reach, tall: SPOUT.tall, up: true },
    { x: NUDGE.x, y: NUDGE.y, side: -1, reach: 8, tall: 2, pan: NUDGE.pan },
  ],
  sockets: [{ x: NUDGE.pan.x, y0: NUDGE.y - 0.9, y1: NUDGE.pan.y + 1.4, reach: 1, seat: { y: NUDGE.pan.y + BALE_H / 2 + 0.03, turn: 0 } }],
  nest: SPOUT_ROOST.nest,
  words: {
    opening: "The wind tower holds him up, and the hook is coming. Wind the fan when he is low, in front of it",
    map: "Held up on the wind",
    sign: "up",
    fried: "There is no pan in this room. I do not know how he found one.",
    broken: "He came out of the wind high up, and it is a hard floor. The fan when he is at the bottom of his bounce, in front of it.",
    caught: "The wind tower will hold him up all day, and the hook does not wait all day. A bale on the wall fan's gold pan, when he is low.",
  },
});

// ---------------------------------------------------------------- The Flue

/** The floor, which falls to the right from the left wall to the roost, with a hole in it. */
const hearthAt = (x: number): number => 15.6 + 0.5 * (1.5 - x);
const HEARTH_END = 1.5;
const FLUE_HOLE = breach(hearthAt, -0.5, -1);
/** The wind tower under the hole, on its block: it blows up through it. */
const VENT = { x: FLUE_HOLE.pit.x, y: FLUE_HOLE.pit.y - 0.43, reach: 6.5, tall: 1 };
const VENT_ROOST = roost(1);

/**
 * The same, and the way out of it is down. Here the wind comes up through a hole in the
 * floor, and a bale in the hole is a lid on it: the wind stops, and he comes down on the
 * bale. From the bottom of his bounce that is gentle, and the floor rolls him off it to the
 * roost. From the top of it he bursts the bale, and with the lid gone the wind has him again.
 * So the bale goes in when he is low.
 */
const FLUE = room({
  key: "low-flue",
  name: "The Flue",
  start: { x: VENT.x, y: 30.2 },
  shove: 0,
  bales: 4,
  spare: 2,
  blocks: [
    slab(-4, hearthAt(-4), FLUE_HOLE.high, hearthAt(FLUE_HOLE.high), 0.4, "stone"),
    // The hole's own blocks, without the brackets a pan would hang on: there is a wind tower under this one.
    ...FLUE_HOLE.blocks.filter((block) => block.look !== "iron"),
    slab(FLUE_HOLE.low, hearthAt(FLUE_HOLE.low), HEARTH_END, hearthAt(HEARTH_END), 0.4, "stone"),
    box(VENT.x - 0.78, FLOOR, VENT.x + 0.78, VENT.y - WIND_TOWER, "stone"),
    ...VENT_ROOST.blocks,
  ],
  fans: [{ x: VENT.x, y: VENT.y, side: 1, reach: VENT.reach, tall: VENT.tall, up: true }],
  sockets: [FLUE_HOLE.socket],
  nest: VENT_ROOST.nest,
  words: {
    opening: "The wind comes up through the hole in the floor. A bale in the hole stops it: lay it when he is low",
    map: "A lid on the wind",
    sign: "up",
    fried: "There is no pan in this room. I do not know how he found one.",
    broken: "He came down hard on the floor. The bale in the hole, when he is at the bottom of his bounce.",
    caught: "The wind will hold him up all day, and the hook does not wait all day. A bale in the hole in the floor, when he is low: from high up he only bursts it.",
  },
});

/** The Windy Tower: seven rooms, and its own Great Egg Run. */
const WINDY: Tower = {
  key: "windy",
  name: "The Windy Tower",
  law: "The wind is stronger than the fall",
  how: "Things fall slowly in this house, so the wind is stronger than the fall. A fan on a wall blows him across the room. A wind tower on the floor holds him up in the air. Tap, and a bale lands there a moment later.",
  levels: [LONG_FALL, CROSSWIND, UPDRAUGHT_ROOM, TOAST_RACK, TRIFLE, FLUE, LANDING_ROOM].map((level, index) => lowered(level, STOREY * index)),
  run: { eggs: 7, stock: 12 },
};

/** By the name on the address: `rocket` is what this one was called while it was the Slow Tower. */
export const TOWERS: Record<string, Tower> = { windy: WINDY, rocket: WINDY };
