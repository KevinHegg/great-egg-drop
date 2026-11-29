import { BALE_H, BALE_W, BALLOON_DROP, FLOOR, G, STOREY, WIND_TOWER, box, breach, lowered, slab, type Block, type LevelDef } from "./kitchen";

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
  /** What its rooms are rooms of, for the line over its name. */
  of: string;
  levels: LevelDef[];
  /** Its Great Egg Run: how many eggs there are to get down it, and the straw on the cart at the top. */
  run: { eggs: number; stock: number };
  /**
   * How fast its clock runs against the kitchen's, where that is not the same. The rooms are
   * none the wiser: every second of theirs is simply shown in less time. The user, of the Windy
   * Tower: "low gravity is still at play, which is fine except that maybe the movement of the
   * egg is too slow. We don't have to speed it up to normal, but let's speed it up a little bit."
   */
  pace?: number;
}

/** How hard things fall in the trial tower: a third as hard as in the kitchen, and a little over. */
export const LOW = 0.35;
const g = G * LOW;
/** How much faster than the kitchen's the Windy Tower's clock runs. The hook is given that much longer, so that it is no quicker for it. */
const WINDY_PACE = 1.25;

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
    patience: WINDY_PACE,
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
const LEDGE_END = -2.7;
/** The floor, a long way below, which falls to the left from the far wall to the roost: with two gaps in it, each over a pan. */
const landAt = (x: number): number => 17.8 - 0.3 * (4 - x);
/** The gap against the far wall, which is where he comes down; and the one he rolls to after it. */
const DEEP_GAP = breach(landAt, 0.3, 1.3);
const UNDER_GAP = breach(landAt, 0.3, -0.7, 1.1, 0.9);
const FALL_ROOST = roost(-1);

/**
 * The first room: what the law is. He rolls off a shelf at the top and falls the height of
 * the room, which in the kitchen would be the end of him. Here it is three seconds of drifting
 * across to the far wall and down it, into a gap over a pan. A bale in a gap is a bridge, as
 * in the Larder: but straw bursts under anyone who has fallen as far as this, and then there
 * is no bridge. Two bales in that gap, one on the other: the top one bursts, and he is left
 * sitting on the second. The gap after it he only rolls to, and one will do.
 */
const LONG_FALL = room({
  key: "low-fall",
  name: "The Long Fall",
  start: { x: -3.3, y: 30.2 },
  shove: -3,
  bales: 4,
  spare: 1,
  blocks: [
    slab(-4, ledgeAt(-4), LEDGE_END, ledgeAt(LEDGE_END), 0.3, "wood"),
    slab(DEEP_GAP.high, landAt(DEEP_GAP.high), 4, landAt(4), 0.4, "stone"),
    ...DEEP_GAP.blocks,
    slab(UNDER_GAP.high, landAt(UNDER_GAP.high), DEEP_GAP.low, landAt(DEEP_GAP.low), 0.4, "stone"),
    ...UNDER_GAP.blocks,
    ...FALL_ROOST.blocks,
  ],
  pits: [DEEP_GAP.pit, UNDER_GAP.pit],
  sockets: [DEEP_GAP.socket, UNDER_GAP.socket],
  nest: FALL_ROOST.nest,
  words: {
    opening: "Everything falls slowly here, but it is a long way down. Watch where he comes down, and what the straw does",
    map: "A very long drop",
    sign: "fall",
    fried: "A bale in a gap is his bridge. But straw bursts under a fall as long as that one: under the far wall he wants it two deep.",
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
/** Where he comes down if nothing blows him: straw from the right wall, which falls to the left as far as the foot of the hill. */
const HILL_FOOT = 0.6;
const bedAt = (x: number): number => 15.6 + 0.4 * (x - HILL_FOOT);
/** The hill, which goes up to the left from there, steeply, to the roost at the top of it. */
const HILL_TOP = -2.4;
const hillAt = (x: number): number => 15.6 + 0.9 * (HILL_FOOT - x);
/** The clockwork fan over the top of the straw, which blows up the hill; its gold pan is on the floor under the straw, out of his way. */
const PUFF = { x: 3.85, y: 18.2, pan: { x: 3, y: 14.25, w: 1.2 } };
/** The jam pan the top fan blows him into, down the left wall. */
const JAM_LEFT = { x: -2.7, y: 22.6, w: 2.4, pan: 21.2 };
/** The roost at the top of the hill: its straw, a step down from the hill's brow. */
const HIGH_ROOST = { straw: hillAt(HILL_TOP) - 0.4, bank: 20.6 };

/**
 * The second room: wind. Where things fall this slowly a fan is stronger than the fall, and he
 * goes where it blows: uphill, if that is the way. There are two. The one at the top never
 * stops, and blows him back against the wall and down into a pan: a bale stood in its mouth
 * stops it. Then he comes down in straw and wallows to the foot of a hill, with the roost at
 * the top of it. The fan there is clockwork: a bale on its gold pan is two and a half seconds
 * of wind, which rolls him most of the way up, and then he rolls down again. A second bale as
 * the first runs out keeps it blowing, and he is over the brow.
 */
const CROSSWIND = room({
  key: "low-wind",
  name: "The Crosswind",
  start: { x: -3.3, y: 30.2 },
  shove: -1.5,
  bales: 4,
  spare: 1,
  blocks: [
    slab(-4, sillAt(-4), SILL_END, sillAt(SILL_END), 0.3, "wood"),
    box(GALE.x - GALE.wide, GALE.bracket - 0.16, 4, GALE.bracket, "iron"),
    slab(HILL_FOOT, bedAt(HILL_FOOT), 4, bedAt(4), 0.4, "bed", true),
    slab(HILL_TOP, hillAt(HILL_TOP), HILL_FOOT, hillAt(HILL_FOOT), 0.4, "wood"),
    box(HILL_FOOT - 0.1, FLOOR, HILL_FOOT + 0.1, bedAt(HILL_FOOT) - 0.4, "wood"),
    box(-4, FLOOR, HILL_TOP, HIGH_ROOST.straw - 0.4, "stone"),
    box(-4, HIGH_ROOST.straw - 0.4, HILL_TOP, HIGH_ROOST.straw, "nest", true),
    box(-4, HIGH_ROOST.straw, -3.7, HIGH_ROOST.bank, "nest", true),
  ],
  mats: [{ x0: 4, y0: bedAt(4), x1: HILL_FOOT, y1: bedAt(HILL_FOOT), crawl: 0.6 }],
  fans: [
    { x: GALE.x, y: GALE.y, side: -1, reach: 8, tall: 1.6 },
    { x: PUFF.x, y: PUFF.y, side: -1, reach: 8, tall: 2.6, pan: PUFF.pan },
  ],
  pits: [{ x: JAM_LEFT.x, y: JAM_LEFT.y, w: JAM_LEFT.w, pan: JAM_LEFT.pan, hung: true }],
  sockets: [
    { x: GALE.x - GALE.wide / 2, y0: GALE.bracket - 0.7, y1: GALE.y + 1.3, reach: 1, seat: { y: GALE.bracket + BALE_H / 2 + 0.03, turn: 0 } },
    { x: PUFF.pan.x, y0: FLOOR - 0.3, y1: PUFF.pan.y + 1.2, reach: 1, seat: { y: PUFF.pan.y + BALE_H / 2 + 0.03, turn: 0 } },
  ],
  nest: { x0: -3.7, x1: HILL_TOP, y0: HIGH_ROOST.straw - 0.1, y1: HIGH_ROOST.straw + 1.6 },
  words: {
    opening: "Stop the top fan. The low one is clockwork, and blows him up the hill: one bale will not get him to the top",
    map: "A wind against him, and a wind uphill",
    sign: "wind",
    fried: "The top fan blows him down the wall into the pan. A bale stood in its mouth stops it, before he is off the shelf.",
    broken: "He came down hard. Where the wind takes him matters more here than where he started.",
    caught: "A bale on the gold pan is two and a half seconds of wind, and the hill is longer than that. A second bale as the first runs out.",
  },
});

// ---------------------------------------------------------------- 3. The Toast Rack

/** The straw under the hatch, which breaks his fall: toast bursts under anyone who comes down on it from the top of the room. */
const crumbAt = (x: number): number => 20.6 + 0.36 * (-1.5 - x);
const CRUMB_END = -1.5;
/** The first toaster, on the floor: a bale lies in its slot a little below the rim. */
const RACK = { x: -0.75, w: 1.72, floor: 14.8, rim: 15.75 };
/** The second, up on a block beside it. */
const RACK_UP = { x: 1.37, w: 1.72, floor: 17.8, rim: 18.75 };
const RACK_UP_L = RACK_UP.x - RACK_UP.w / 2 - 0.2;
const RACK_UP_R = RACK_UP.x + RACK_UP.w / 2 + 0.2;
/** The straw against the far wall, which the low fan blows him down on to, and which tips him into the second toaster. */
const butterAt = (x: number): number => RACK_UP.rim + 0.07 + 0.36 * (x - RACK_UP_R);
/** The shelf the roost is on, high on the far wall: higher than the first toaster can throw him, and not than the second. */
const LOFT = { x0: RACK_UP_R, under: 27.3, straw: 27.85 };
/** The two clockwork fans on the left wall, each with its gold pan on top of it: the low one blows across to the far wall, the high one on to the shelf. */
const DRAUGHT = { x: -3.85, y: 23, pan: { x: -3.2, y: 23.95, w: 1.2 } };
const DRAUGHT_UP = { x: -3.85, y: 28.6, pan: { x: -3.2, y: 29.55, w: 1.2 } };

/**
 * The third room: up, and up again. The roost is on a shelf thirteen yards up the far wall. In
 * this tower toast goes up eleven yards and takes its time about it, and that is not enough:
 * the toaster on the floor throws him as high as the low fan, which blows him across to the
 * far wall, and he comes down in straw that tips him into a second toaster, three yards
 * higher. Toast from that one goes as high as the shelf, where the high fan is. So: toast,
 * wind, toast, wind. With no toast in a toaster he is on the wires; toast put in too soon pops
 * before he gets there; and with no wind he comes straight back down, on toast that bursts
 * under him.
 */
const TOAST_RACK = room({
  key: "low-toast",
  name: "The Toast Rack",
  start: { x: -1.9, y: 30.2 },
  shove: 0,
  bales: 5,
  spare: 1,
  blocks: [
    slab(-4, crumbAt(-4), CRUMB_END, crumbAt(CRUMB_END), 0.4, "bed", true),
    // The block the second toaster stands on, and the straw beyond it.
    box(RACK_UP_L, FLOOR, 4, RACK_UP.floor - 0.6, "stone"),
    box(RACK_UP_R, RACK_UP.floor - 0.6, 4, butterAt(RACK_UP_R) - 0.4, "stone"),
    slab(RACK_UP_R, butterAt(RACK_UP_R), 4, butterAt(4), 0.4, "bed", true),
    box(3.9, butterAt(4), 4, LOFT.under, "nest", true),
    // The shelf, and the roost on it: a kerb, straw, and straw banked up the wall behind.
    box(LOFT.x0, LOFT.under, 4, LOFT.straw - 0.15, "stone"),
    box(LOFT.x0, LOFT.straw - 0.15, LOFT.x0 + 0.2, LOFT.straw + 0.15, "nest", true),
    box(LOFT.x0 + 0.2, LOFT.straw - 0.15, 4, LOFT.straw, "nest", true),
    box(3.7, LOFT.straw, 4, 30.6, "nest", true),
  ],
  mats: [
    { x0: -4, y0: crumbAt(-4), x1: CRUMB_END, y1: crumbAt(CRUMB_END), crawl: 0.45 },
    { x0: 4, y0: butterAt(4), x1: RACK_UP_R, y1: butterAt(RACK_UP_R), crawl: 0.6 },
  ],
  toasters: [RACK, RACK_UP],
  fans: [
    { x: DRAUGHT.x, y: DRAUGHT.y, side: 1, reach: 8, tall: 2.5, pan: DRAUGHT.pan },
    { x: DRAUGHT_UP.x, y: DRAUGHT_UP.y, side: 1, reach: 8, tall: 1.3, pan: DRAUGHT_UP.pan },
  ],
  sockets: [
    { x: RACK.x, y0: RACK.floor - 0.6, y1: RACK.rim + 1.4, reach: 1.1, seat: { y: RACK.floor + BALE_H / 2 + 0.03, turn: 0 } },
    { x: RACK_UP.x, y0: RACK_UP.floor - 0.6, y1: RACK_UP.rim + 1.4, reach: 1.1, seat: { y: RACK_UP.floor + BALE_H / 2 + 0.03, turn: 0 } },
    { x: DRAUGHT.pan.x, y0: DRAUGHT.y - 0.9, y1: DRAUGHT.pan.y + 1.4, reach: 1, seat: { y: DRAUGHT.pan.y + BALE_H / 2 + 0.03, turn: 0 } },
    { x: DRAUGHT_UP.pan.x, y0: DRAUGHT_UP.y - 0.9, y1: DRAUGHT_UP.pan.y + 1.4, reach: 1, seat: { y: DRAUGHT_UP.pan.y + BALE_H / 2 + 0.03, turn: 0 } },
  ],
  nest: { x0: LOFT.x0 + 0.2, x1: 3.7, y0: LOFT.straw - 0.1, y1: LOFT.straw + 1.65 },
  words: {
    opening: "Toast, wind, toast, wind. The roost is up on the shelf, and one toaster will not throw him that high",
    map: "Up, and up again",
    sign: "breakfast",
    fried: "A toaster wants a bale in it when he gets there, and not three seconds before. Each fan wants one while he is up at its height: the low one first, the high one from the second toaster.",
    broken: "He came down hard on something that was not straw.",
    caught: "He stopped, and the hook came down for him.",
  },
});

// ---------------------------------------------------------------- 4. The Trifle

const WOBBLE_W = 1.5;
const WOBBLE_LEAN = 0.26;
/** The jelly under the hatch, which leans to the wall; and the one against the far wall, which leans back towards the middle. */
const NEAR = { x: -1.9, y: 20, turn: WOBBLE_LEAN };
const FAR = { x: 3.25, y: 23.2, turn: WOBBLE_LEAN };
/** The clockwork fan on the left wall, over the first jelly, with its gold pan on top: it blows across the top of that jelly's throw. */
const WAFT = { x: -3.85, y: 24, pan: { x: -3.1, y: 24.95, w: 1.2 } };
/** The pan hung in the middle of the room: both jellies throw into it. */
const SKILLET = { x: 0, y: 20.4, w: 1.6, pan: 19.2 };
/** The floor under it all, which falls to the left from the right wall to the roost. */
const trayAt = (x: number): number => 15.55 + 0.5 * (x + 1.5);
const TRAY_END = -1.5;
const TRIFLE_ROOST = roost(-1);

/**
 * The fourth room: jelly, which throws whatever comes down on it, and here throws it a long
 * slow way. He drops on the first, and it throws him up and into the pan in the middle of the
 * room. The fan behind it, wound while he is in the air, blows him on over the pan to the far
 * wall, and he slides down that on to the second jelly: which throws him back into the same
 * pan. A bale sunk in a jelly stops it. Stop the first and he is left on the shelf behind it.
 * Stop the second and he wallows off the low side of it, and that is a hard floor six yards
 * down: straw where he is going to land, and he rolls under the pan to the roost. Three
 * bales, each in its moment, and four to do it with.
 */
const TRIFLE = room({
  key: "low-jelly",
  name: "The Trifle",
  start: { x: NEAR.x, y: 30.2 },
  shove: 0,
  bales: 4,
  spare: 1,
  blocks: [
    slab(TRAY_END, trayAt(TRAY_END), 4, trayAt(4), 0.4, "stone"),
    // The shelf between the first jelly and the wall: a stopped jelly lets him down on to it, and no further.
    box(-4, 19.2, NEAR.x - 0.72, 19.78, "wood"),
    // Straw up the far wall for him to be blown into.
    box(3.9, 23.8, 4, 29.6, "nest", true),
    ...TRIFLE_ROOST.blocks,
  ],
  jellies: [
    { x: NEAR.x, y: NEAR.y, w: WOBBLE_W, turn: NEAR.turn, toss: lob({ x: NEAR.x, y: NEAR.y + 0.6 }, { x: SKILLET.x, y: SKILLET.pan + 0.6 }, 3.2) },
    { x: FAR.x, y: FAR.y, w: WOBBLE_W, turn: FAR.turn, toss: { x: -1.3, y: 2.5 } },
  ],
  fans: [{ x: WAFT.x, y: WAFT.y, side: 1, reach: 8, tall: 1.2, pan: WAFT.pan }],
  pits: [{ x: SKILLET.x, y: SKILLET.y, w: SKILLET.w, pan: SKILLET.pan, hung: true }],
  sockets: [
    { x: WAFT.pan.x, y0: WAFT.y - 0.9, y1: WAFT.pan.y + 1.4, reach: 1, seat: { y: WAFT.pan.y + BALE_H / 2 + 0.03, turn: 0 } },
    // A tap at the far jelly is a bale on it, clear of the straw on the wall.
    { x: FAR.x - 0.2, y0: FAR.y - 1, y1: FAR.y + 2, reach: 1.1, seat: { y: FAR.y + BALE_H / 2 + 0.06, turn: FAR.turn } },
  ],
  nest: TRIFLE_ROOST.nest,
  words: {
    opening: "The jelly throws him into the pan. Wind the fan as he goes up, and it blows him over",
    map: "Two jellies, a fan and a pan",
    sign: "pastry",
    fried: "Both jellies throw into the pan. The fan as the first one throws him, to blow him over it; and a bale in the second jelly before he comes down on it.",
    broken: "It is a hard floor under the second jelly, and six yards down. Straw where he is going to land.",
    caught: "The first jelly leans to the wall: stopped, it only leaves him on the shelf. It is the second that wants stopping.",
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
  bales: 4,
  spare: 1,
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

/** The floor, which falls to the right from the left wall to the roost, with a hole in it. */
const deckAt = (x: number): number => 15.6 + 0.5 * (1.5 - x);
const DECK_END = 1.5;
const DECK_HOLE = breach(deckAt, -0.5, -0.4);
/** The wind tower under the hole, on its block: its mouth, how high its wind goes, and half how wide that is. */
const SPOUT = { x: DECK_HOLE.pit.x, y: DECK_HOLE.pit.y - 0.43, reach: 6.5, tall: 1 };
/** The two fans on the right wall, which never stop: one high, one low, each with a bracket a bale stands on in front of it. */
const GUST = { x: 3.85, y: 26.5, bracket: 26.05, wide: 1.75 };
const DRAG = { x: 3.85, y: 18.6, bracket: 18.15, wide: 1.75 };
/** The pan hung on the left wall: where the top fan puts him, if it is let. */
const SCALD = { x: -3.2, y: 22.6, w: 1.4, pan: 21.4 };
/** The pan hung under the hatch: where he goes if nothing blows him clear of it. */
const SEAR = { x: 1.55, y: 22.5, w: 1.1, pan: 21.3 };
const SPOUT_ROOST = roost(1);

/**
 * A wind tower: a fan on the floor with its mouth to the ceiling, here under a hole in the
 * floor. In this house its wind is stronger than the fall, so whoever comes down over it is
 * thrown back up as far as he fell. He does not come down over this one by himself: the hatch
 * is to one side of it, over a pan, and it is the fan at the top of the wall that blows him
 * clear of the pan and across on to the tower. So that fan is wanted, once. The second time he comes up into its wind it blows him off
 * the tower, the far side, and down the wall into a pan: a bale in its mouth after he has gone
 * by it, and before he is back. The low fan is no use at all: it blows him off the bottom of
 * his bounce into the corner, where the hook finds him, and wants a bale in its mouth before
 * he gets down there. Then he is safe on the tower, and going nowhere: a bale in the hole, when
 * he is low, is a lid on the wind, and the floor rolls him off it to the roost.
 */
const UPDRAUGHT_ROOM = room({
  key: "low-up",
  name: "The Updraught",
  start: { x: 1.1, y: 30.2 },
  shove: 0,
  bales: 4,
  spare: 1,
  blocks: [
    slab(-4, deckAt(-4), DECK_HOLE.high, deckAt(DECK_HOLE.high), 0.4, "stone"),
    ...DECK_HOLE.blocks.filter((block) => block.look !== "iron"),
    slab(DECK_HOLE.low, deckAt(DECK_HOLE.low), DECK_END, deckAt(DECK_END), 0.4, "stone"),
    box(SPOUT.x - 0.78, FLOOR, SPOUT.x + 0.78, SPOUT.y - WIND_TOWER, "stone"),
    box(GUST.x - GUST.wide, GUST.bracket - 0.16, 4, GUST.bracket, "iron"),
    box(DRAG.x - DRAG.wide, DRAG.bracket - 0.16, 4, DRAG.bracket, "iron"),
    // Straw up the left wall, below the pan and above it: both fans blow him into it.
    box(-4, deckAt(-4), -3.9, 20.9, "nest", true),
    box(-4, 23.4, -3.9, 29.6, "nest", true),
    ...SPOUT_ROOST.blocks,
  ],
  fans: [
    { x: GUST.x, y: GUST.y, side: -1, reach: 8, tall: 1 },
    { x: DRAG.x, y: DRAG.y, side: -1, reach: 8, tall: 1.5 },
    { x: SPOUT.x, y: SPOUT.y, side: 1, reach: SPOUT.reach, tall: SPOUT.tall, up: true },
  ],
  pits: [
    { x: SCALD.x, y: SCALD.y, w: SCALD.w, pan: SCALD.pan, hung: true },
    { x: SEAR.x, y: SEAR.y, w: SEAR.w, pan: SEAR.pan, hung: true },
  ],
  sockets: [
    { x: GUST.x - GUST.wide / 2, y0: GUST.bracket - 0.7, y1: GUST.y + 1.3, reach: 1, seat: { y: GUST.bracket + BALE_H / 2 + 0.03, turn: 0 } },
    { x: DRAG.x - DRAG.wide / 2, y0: DRAG.bracket - 0.7, y1: DRAG.y + 1.3, reach: 1, seat: { y: DRAG.bracket + BALE_H / 2 + 0.03, turn: 0 } },
    DECK_HOLE.socket,
  ],
  nest: SPOUT_ROOST.nest,
  words: {
    opening: "The top fan blows him on to the wind tower: let it. Stop the low one now, and the top one once he is past it",
    map: "A fan to use once, and then stop",
    sign: "up",
    fried: "The top fan is wanted once, to blow him clear of the pan under the hatch. A bale in its mouth after he has dropped past it, and before he is back up.",
    broken: "He came down hard on something that was not straw.",
    caught: "The low fan blows him off the tower into the corner: a bale in its mouth first. And the tower will hold him up all day: a bale in the hole in the floor, when he is low.",
  },
});

// ---------------------------------------------------------------- The Flue

/** The toaster, on the floor in the middle; and the wall against the far side of it. */
const OVEN = { x: 0.4, w: 1.72, floor: 14.8, rim: 15.75 };
const OVEN_L = OVEN.x - OVEN.w / 2 - 0.2;
const OVEN_R = OVEN.x + OVEN.w / 2 + 0.2;
const BREAST = { x0: OVEN_R, x1: OVEN_R + 0.4, top: 23.2 };
/** The floor, which falls to the right from the left wall to the toaster's rim, with a hole in it. */
const hearthAt = (x: number): number => OVEN.rim + 0.07 + 0.5 * (OVEN_L - x);
const FLUE_HOLE = breach(hearthAt, -0.5, -1.7);
/** The wind tower under the hole, on its block: it blows up through it. */
const VENT = { x: FLUE_HOLE.pit.x, y: FLUE_HOLE.pit.y - 0.43, reach: 6.5, tall: 1 };
/** The board that hangs from the ceiling beside his bounce: the flue. No wind gets him past it. */
const BOARD = { x0: -0.75, x1: -0.55, foot: 21 };
/** The clockwork fan, high on the left wall, with its gold pan on top of it: it blows across the top of the wall. */
const BELLOWS = { x: -3.85, y: 25, pan: { x: -3.15, y: 25.95, w: 1.2 } };
const VENT_ROOST = roost(1, 4 - BREAST.x1);

/**
 * The same, and the way out of it is down. Here the wind comes up through a hole in the
 * floor, and he bounces on it in the flue. A bale in the hole is a lid on the wind: he comes
 * down on the lid, and the floor rolls him off it, and the floor ends in a toaster. So the lid
 * starts a clock. Toast wants to be in the toaster when he gets there, and he gets there two
 * seconds after the lid; and toast put in before the lid has popped by then. Lid, toast, and
 * then the fan while he is up over the wall. And the lid goes on when he is low: from the top
 * of his bounce he bursts it, and the wind has him again.
 */
const FLUE = room({
  key: "low-flue",
  name: "The Flue",
  start: { x: VENT.x, y: 30.2 },
  shove: 0,
  bales: 4,
  spare: 1,
  blocks: [
    slab(-4, hearthAt(-4), FLUE_HOLE.high, hearthAt(FLUE_HOLE.high), 0.4, "stone"),
    // The hole's own blocks, without the brackets a pan would hang on: there is a wind tower under this one.
    ...FLUE_HOLE.blocks.filter((block) => block.look !== "iron"),
    box(VENT.x - 0.78, FLOOR, VENT.x + 0.78, VENT.y - WIND_TOWER, "stone"),
    box(BOARD.x0, BOARD.foot, BOARD.x1, 31.2, "wood"),
    box(BREAST.x0, FLOOR, BREAST.x1, BREAST.top, "stone"),
    box(3.9, FLOOR + 3.8, 4, 29.6, "nest", true),
    ...VENT_ROOST.blocks,
  ],
  toasters: [OVEN],
  fans: [
    { x: VENT.x, y: VENT.y, side: 1, reach: VENT.reach, tall: VENT.tall, up: true },
    { x: BELLOWS.x, y: BELLOWS.y, side: 1, reach: 8, tall: 1.5, pan: BELLOWS.pan },
  ],
  sockets: [
    FLUE_HOLE.socket,
    { x: OVEN.x, y0: OVEN.floor - 0.6, y1: OVEN.rim + 1.4, reach: 1.1, seat: { y: OVEN.floor + BALE_H / 2 + 0.03, turn: 0 } },
    { x: BELLOWS.pan.x, y0: BELLOWS.y - 0.9, y1: BELLOWS.pan.y + 1.4, reach: 1, seat: { y: BELLOWS.pan.y + BALE_H / 2 + 0.03, turn: 0 } },
  ],
  nest: VENT_ROOST.nest,
  words: {
    opening: "A bale in the hole is a lid on the wind. Lay it when he is low: then toast, at once",
    map: "A lid on the wind, toast, and over",
    sign: "up",
    fried: "The lid starts a clock: he is in the toaster two seconds after it. The lid when he is low, the toast straight after it, and then the fan while he is up over the wall.",
    broken: "He came down hard on the floor. The bale in the hole, when he is at the bottom of his bounce.",
    caught: "The wind will hold him up all day, and the hook does not wait all day. A bale in the hole in the floor, when he is low: from high up he only bursts it.",
  },
});

/** The Windy Tower: seven rooms, and its own Great Egg Run. */
const WINDY: Tower = {
  key: "windy",
  name: "The Windy Tower",
  of: "wind",
  law: "The wind is stronger than the fall",
  how: "Things fall slowly in this house, so the wind is stronger than the fall. A fan on a wall blows him across the room. A wind tower on the floor holds him up in the air. Tap, and a bale lands there a moment later.",
  levels: [LONG_FALL, CROSSWIND, UPDRAUGHT_ROOM, TOAST_RACK, TRIFLE, FLUE, LANDING_ROOM].map((level, index) => lowered(level, STOREY * index)),
  run: { eggs: 7, stock: 16 },
  // A quarter faster: a fall takes 1.35 times what it would in the kitchen, where it took 1.7.
  pace: WINDY_PACE,
};

/** By the name on the address: `rocket` is what this one was called while it was the Slow Tower. */
// ================================================================ The Dart Gun Tower

/** A room of the Dart Gun Tower: things fall here as they do in the kitchen. */
function nursery(parts: Parts): LevelDef {
  const { gravity: _slow, patience: _long, ...rest } = room(parts);
  return rest;
}

const UP = Math.PI / 4;

// ---------------------------------------------------------------- 1. The Popgun

/** The toy chest in the corner, which the gun lies on: he fetches up against the side of it. */
const CHEST = { x: -2.9, top: 16.25 };
/** The straw he comes down on from the hatch, which falls to the chest: and the foot of it is in front of the gun. */
const popAt = (x: number): number => 15.2 + 0.36 * (x - CHEST.x);
/** The wall between him and the roost. */
const SCREEN_WALL = { x0: -0.6, x1: -0.2, top: 17 };
/** The gun on the chest, which points up and over the wall; its gold pan is on the wall over it. */
const POPGUN = { x: CHEST.x + 0.33, y: 15.71, aim: UP, pan: { x: -3.2, y: 17.8, w: 1.2 } };
/** Where the dart is if it gets this far along: a point on its line, by how far across the room it is. */
const popLine = (x: number): number => POPGUN.y + (x - POPGUN.x);
/** The bracket beyond the wall, over the roost: a bale on it is in the dart's way. */
const STOP = { x: 2 };
const STOP_Y = popLine(STOP.x - BALE_W / 2);
/** The pan under the far wall, where the dart ends up if nothing stops it. */
const FAR_PAN = { x: 3.35, y: 16.2, w: 1.3, pan: 15 };

/**
 * The first room: what a dart gun does. He comes down in straw and wallows down it to the
 * toy chest, in front of the gun. A bale on its gold pan fires it, and the dart takes him with it: up,
 * over the wall, through the balloons, and on to the far wall, where it lets him go over a
 * pan. A dart stops at straw: a bale on the bracket over the roost is in its way, and it lets
 * him go there.
 */
const POPGUN_ROOM = nursery({
  key: "toy-pop",
  name: "The Popgun",
  start: { x: -1.6, y: 30.2 },
  shove: 0,
  bales: 3,
  spare: 1,
  blocks: [
    box(-4, FLOOR, CHEST.x, CHEST.top, "wood"),
    slab(CHEST.x, popAt(CHEST.x), SCREEN_WALL.x0, popAt(SCREEN_WALL.x0), 0.4, "bed", true),
    box(SCREEN_WALL.x0, FLOOR, SCREEN_WALL.x1, SCREEN_WALL.top, "stone"),
    // The bracket stops short of the bale's near end: the dart is to meet straw, and not iron.
    box(STOP.x - BALE_W / 2 + 0.35, STOP_Y - BALE_H / 2 - 0.16, STOP.x + BALE_W / 2, STOP_Y - BALE_H / 2, "iron"),
    // The roost, between the wall and the pan.
    box(SCREEN_WALL.x1, FLOOR, 2.4, FLOOR + 0.5, "nest", true),
    box(2.4, FLOOR, 2.7, FLOOR + 1, "nest", true),
    box(SCREEN_WALL.x1, FLOOR + 0.5, SCREEN_WALL.x1 + 0.3, FLOOR + 3, "nest", true),
  ],
  mats: [{ x0: SCREEN_WALL.x0, y0: popAt(SCREEN_WALL.x0), x1: CHEST.x, y1: popAt(CHEST.x), crawl: 1.2 }],
  darts: [POPGUN],
  balloons: [
    { x: 0.2, y: popLine(0.2) + 0.2, r: 0.55 },
    { x: 0.9, y: popLine(0.9) - 0.3, r: 0.5 },
  ],
  pits: [{ x: FAR_PAN.x, y: FAR_PAN.y, w: FAR_PAN.w, pan: FAR_PAN.pan, hung: true }],
  sockets: [
    { x: POPGUN.pan.x, y0: POPGUN.pan.y - 0.6, y1: POPGUN.pan.y + 1.4, reach: 1, seat: { y: POPGUN.pan.y + BALE_H / 2 + 0.03, turn: 0 } },
    { x: STOP.x, y0: STOP_Y - 1, y1: STOP_Y + 1.4, reach: 1.1, seat: { y: STOP_Y + 0.03, turn: 0 } },
  ],
  nest: { x0: SCREEN_WALL.x1 + 0.3, x1: 2.4, y0: FLOOR + 0.4, y1: FLOOR + 1.9 },
  words: {
    opening: "A bale on the gold pan fires the dart gun, and the dart takes him with it",
    map: "A dart gun, and a wall",
    sign: "dart",
    fried: "A dart goes straight until something stops it, and lets him go there. Straw stops it: a bale on the bracket over the roost.",
    broken: "He came down hard on something that was not straw.",
    caught: "He is waiting in front of the gun. A bale on its gold pan.",
  },
});

// ---------------------------------------------------------------- 2. The Balloon Seller

/** The straw shelf under the hatch, which falls to the right and stops well short of the middle of the room. */
const stallAt = (x: number): number => 27.5 - 0.13 * (x + 4);
const STALL_END = -1.5;
/**
 * The floor, which is a see-saw: one plank of straw on a trestle. It lies with its left end
 * down, at the foot of the toy chest, until there is a bale on its right half.
 */
const SEESAW = { x: 0.1, y: 16.1, left: 3, right: 3, thick: 0.4, slope: 0.3, crawl: 0.9 };
/** How high its top is, lying left end down. */
const sellAt = (x: number): number => SEESAW.y + SEESAW.slope * (x - SEESAW.x);
const SELL_GUN = { x: CHEST.x + 0.33, y: 15.71, aim: UP, pan: { x: -3.2, y: 17.8, w: 1.2 } };
const sellLine = (x: number): number => SELL_GUN.y + (x - SELL_GUN.x);
/** The roost, on a shelf on the far wall, where the dart ends up: its floor is this high. */
const PERCH = { x0: 2.5, y: 19 };
/** The balloon in his way, low over the floor and on the gun's line: he can get no further until it is popped. */
const IN_THE_WAY = { x: -0.6, y: sellLine(-0.6) - 0.63, r: 0.5 };
/** The blue one, further up the same line, and the bale on a long string under it: over the far half of the floor. */
const BLUE = { x: 2.2, y: sellLine(2.2) + 0.27, r: 0.45, drop: 2.1 };
/** The stove against the far wall, at the low end of the floor when it has gone over; and its gold pan, on the wall over it. */
const STOVE = { x0: 3.2, top: 16.4, pan: { x: 3.53, y: 17.1, w: 0.84 } };

/**
 * The second room: a dart pops everything on its line, wanted or not. A balloon low over the
 * floor is in his way, and only the gun can pop it: but the blue one is on the same line, and
 * what the blue one is holding is a bale, over the far end of the floor. The floor is a
 * see-saw. With that bale on it, it goes over: the near end comes up over the gun, which can
 * now fire only into the underside of it, and he wallows away down the other side and fetches
 * up against the bale. A bale on the stove's gold pan burns the one on the floor, the floor
 * comes back, he comes back with it, and the gun takes him to the roost.
 *
 * The user, of the room as it was (two bridges dropped by one dart, then the same gun again):
 * "way too simple. You basically fire the pop gun twice ... the plank at the bottom could be a
 * lever and the blue balloon might cause it to go up so that the pop gun is firing at the
 * bottom of the plank and can't push the egg into the nest, and then maybe on the right side
 * you could have one of those fuel tanks where you need to feed it a bale and that would burn
 * the bale and allow the lever to fall down, teeter-totter, to the other side ... One more
 * challenge, probably between what is now the first pop and the last pop."
 */
const BALLOON_ROOM = nursery({
  key: "toy-balloon",
  name: "The Balloon Seller",
  start: { x: -3.2, y: 30.2 },
  shove: 0,
  bales: 4,
  spare: 1,
  blocks: [
    slab(-4, stallAt(-4), STALL_END, stallAt(STALL_END), 0.3, "bed", true),
    box(-4, FLOOR, CHEST.x, CHEST.top, "wood"),
    // The trestle the floor turns on.
    box(SEESAW.x - 0.25, FLOOR, SEESAW.x + 0.25, SEESAW.y - SEESAW.thick - 0.1, "wood"),
    // The stove.
    box(STOVE.x0, FLOOR, 4, STOVE.top, "stone"),
    // The roost on its shelf: the dart comes in over the kerb and stops in the straw at the back.
    box(PERCH.x0, PERCH.y - 0.2, 4, PERCH.y, "wood"),
    box(PERCH.x0, PERCH.y, 4, PERCH.y + 0.5, "nest", true),
    box(PERCH.x0, PERCH.y + 0.5, PERCH.x0 + 0.3, PERCH.y + 1, "nest", true),
    box(3.7, PERCH.y + 0.5, 4, PERCH.y + 3.8, "nest", true),
  ],
  mats: [{ x0: -4, y0: stallAt(-4), x1: STALL_END, y1: stallAt(STALL_END), crawl: 0.6 }],
  tilts: [SEESAW],
  stoves: [{ x: STOVE.x0, y: STOVE.top - 0.5, pan: STOVE.pan, reach: { x0: 0.5, y0: FLOOR, x1: STOVE.x0 + 0.1, y1: 17.9 } }],
  darts: [SELL_GUN],
  balloons: [
    { x: IN_THE_WAY.x, y: IN_THE_WAY.y, r: IN_THE_WAY.r },
    { x: BLUE.x, y: BLUE.y, r: BLUE.r, bale: true, drop: BLUE.drop },
    // And more for the look of the thing.
    { x: -2.6, y: 22.4, r: 0.4 },
    { x: 1.4, y: 25.6, r: 0.42 },
    { x: 2.9, y: 27.2, r: 0.38 },
  ],
  pits: [],
  sockets: [
    { x: SELL_GUN.pan.x, y0: SELL_GUN.pan.y - 0.6, y1: SELL_GUN.pan.y + 1.4, reach: 1, seat: { y: SELL_GUN.pan.y + BALE_H / 2 + 0.03, turn: 0 } },
    { x: 3.2, y0: STOVE.pan.y - 0.3, y1: STOVE.pan.y + 1.1, reach: 0.9, seat: { y: STOVE.pan.y + BALE_H / 2 + 0.03, turn: 0 }, sure: true },
  ],
  nest: { x0: PERCH.x0 + 0.3, x1: 3.7, y0: PERCH.y + 0.4, y1: PERCH.y + 1.9 },
  words: {
    opening: "A dart pops every balloon on its line, and the floor is a see-saw",
    map: "A see-saw floor, and a stove",
    sign: "balloon",
    fried: "He went into the fire.",
    broken: "He came down hard on something that was not straw.",
    caught: "The bale on the far end of the floor is holding it over, and the gun is under it. A bale on the stove's gold pan burns that one away.",
  },
});

// ---------------------------------------------------------------- 3. Pass the Parcel

/** A wider chest, with the roost on top of it; and the straw he comes down on, which falls to it. */
const PARCEL_CHEST = { x: -2.2, top: 16.25 };
const passAt = (x: number): number => 15.2 + 0.36 * (x - PARCEL_CHEST.x);
/** The first gun, on the chest, which points up and to the right; its pan is on the wall over the roost. */
const PASS_GUN = { x: PARCEL_CHEST.x + 0.33, y: 15.71, aim: UP, pan: { x: -3.2, y: 20.2, w: 1.2 } };
const passLine = (x: number): number => PASS_GUN.y + (x - PASS_GUN.x);
/** The pillar in the middle, and the straw cup on top of it. */
const CUP = { x0: 0.1, x1: 1.7, floor: 16.75, rim: 17.2 };
/** The bracket beyond the cup: a bale on it stops the first dart over the cup. */
const PASS_STOP = { x: 2.05, y: passLine(1.4) };
/** The second gun, on the far wall, which points back across the room, a little over the cup; its pan is on the floor under it. */
const BACK_GUN = { x: 2.6, y: 17.5, aim: Math.PI, pan: { x: 2.9, y: 15.6, w: 1.2 } };

/**
 * The third room: one gun hands him to another. The first takes him up and to the right, and
 * a bale on the bracket stops it over the cup on the pillar. The second gun is on the far
 * wall, and its line is across the cup: it takes him back the way he came, over the straw he
 * started on, to the roost on the chest. Without the bale the first dart goes on to the wall,
 * and lets him go over a pan.
 */
const PARCEL_ROOM = nursery({
  key: "toy-parcel",
  name: "Pass the Parcel",
  start: { x: -1.1, y: 30.2 },
  shove: 0,
  bales: 4,
  spare: 1,
  blocks: [
    box(-4, FLOOR, PARCEL_CHEST.x, PARCEL_CHEST.top, "wood"),
    slab(PARCEL_CHEST.x, passAt(PARCEL_CHEST.x), CUP.x0, passAt(CUP.x0), 0.4, "bed", true),
    // The roost on the chest.
    box(-4, PARCEL_CHEST.top, PARCEL_CHEST.x, PARCEL_CHEST.top + 0.4, "nest", true),
    box(PARCEL_CHEST.x - 0.3, PARCEL_CHEST.top + 0.4, PARCEL_CHEST.x, PARCEL_CHEST.top + 0.75, "nest", true),
    box(-4, PARCEL_CHEST.top + 0.4, -3.7, PARCEL_CHEST.top + 3.2, "nest", true),
    // The pillar, and the cup.
    box(CUP.x0, FLOOR, CUP.x1, CUP.floor - 0.4, "stone"),
    box(CUP.x0, CUP.floor - 0.4, CUP.x1, CUP.floor, "bed", true),
    // The near rim is the lower: the second dart goes out over it with him on its nose.
    box(CUP.x0, CUP.floor, CUP.x0 + 0.2, CUP.floor + 0.2, "bed", true),
    box(CUP.x1 - 0.2, CUP.floor, CUP.x1, CUP.rim, "bed", true),
    box(PASS_STOP.x - BALE_W / 2 + 0.35, PASS_STOP.y - BALE_H / 2 - 0.16, PASS_STOP.x + BALE_W / 2, PASS_STOP.y - BALE_H / 2, "iron"),
  ],
  mats: [{ x0: CUP.x0, y0: passAt(CUP.x0), x1: PARCEL_CHEST.x, y1: passAt(PARCEL_CHEST.x), crawl: 1.2 }],
  darts: [PASS_GUN, BACK_GUN],
  balloons: [
    { x: -0.2, y: 17.55, r: 0.4 },
    { x: -2, y: 17.7, r: 0.4 },
    { x: 2.9, y: passLine(2.9) - 0.1, r: 0.4 },
  ],
  pits: [{ x: 3.45, y: 20.4, w: 1, pan: 19.7, hung: true }],
  sockets: [
    { x: PASS_GUN.pan.x, y0: PASS_GUN.pan.y - 0.6, y1: PASS_GUN.pan.y + 1.4, reach: 1, seat: { y: PASS_GUN.pan.y + BALE_H / 2 + 0.03, turn: 0 } },
    { x: BACK_GUN.pan.x, y0: BACK_GUN.pan.y - 0.6, y1: BACK_GUN.pan.y + 1.4, reach: 1, seat: { y: BACK_GUN.pan.y + BALE_H / 2 + 0.03, turn: 0 } },
    { x: PASS_STOP.x, y0: PASS_STOP.y - 1, y1: PASS_STOP.y + 1.4, reach: 1.1, seat: { y: PASS_STOP.y + 0.03, turn: 0 } },
  ],
  nest: { x0: -3.7, x1: PARCEL_CHEST.x - 0.3, y0: PARCEL_CHEST.top + 0.3, y1: PARCEL_CHEST.top + 1.9 },
  words: {
    opening: "Two guns. The second one is pointing at the cup on the pillar",
    map: "One gun hands him to the next",
    sign: "dart",
    fried: "The first dart went on to the wall with him. A bale on the bracket stops it over the cup.",
    broken: "He came down hard on something that was not straw.",
    caught: "He stopped, and the hook came down. Each gun wants a bale of its own on its gold pan.",
  },
});

// ---------------------------------------------------------------- 4. One Thing After Another

/** The straw he comes down on, which falls to the right and stops over a pan. */
const afterAt = (x: number): number => 18 - 0.3 * (x + 1.2);
const AFTER = { x0: -1.2, lip: 2.3 };
/** The gun past the end of it, which points back up over the straw; its pan is out in the room, high up. */
const AFTER_GUN = { x: AFTER.lip + 0.2, y: afterAt(AFTER.lip) + 0.1, aim: Math.PI - UP, pan: { x: 1.4, y: 21.6, w: 1.2 } };
const afterLine = (x: number): number => AFTER_GUN.y + (AFTER_GUN.x - x);
/** The bracket on the far wall, where that gun's dart is to be stopped: over the roost. */
const AFTER_STOP = { x: -3.2, y: afterLine(-3.2 + BALE_W / 2) };
/** The gun at the top, which points straight across; its pan is over it. */
const TOP_GUN = { x: 2.5, y: 24, aim: Math.PI, pan: { x: 3.2, y: 25.6, w: 1.2 } };
const AFTER_ROOST = roost(-1, 2.6);

/**
 * The fourth room: one bale, and everything goes off. The gun at the top fires across two
 * balloons. The bale under one comes down on the bracket; the bale under the other comes
 * down on the lower gun's pan, and fires it. That gun's line is back up over the straw he is
 * wallowing down, and it reaches him only on the last of it, before the pan: so the bale for
 * the top gun is thrown as he comes to the end, and not before.
 */
const AFTER_ROOM = nursery({
  key: "toy-after",
  name: "One Thing After Another",
  start: { x: -0.6, y: 30.2 },
  shove: 0,
  bales: 2,
  spare: 1,
  blocks: [
    slab(AFTER.x0, afterAt(AFTER.x0), AFTER.lip, afterAt(AFTER.lip), 0.4, "bed", true),
    // The bracket falls a little to the wall: left on it with no bale, he rolls into the corner and not off the end.
    slab(-4, AFTER_STOP.y - BALE_H / 2 - 0.16, AFTER_STOP.x + BALE_W / 2 - 0.35, AFTER_STOP.y - BALE_H / 2, 0.16, "iron"),
    ...AFTER_ROOST.blocks,
  ],
  mats: [{ x0: AFTER.x0, y0: afterAt(AFTER.x0), x1: AFTER.lip, y1: afterAt(AFTER.lip), crawl: 0.5 }],
  darts: [AFTER_GUN, TOP_GUN],
  balloons: [
    { x: AFTER_GUN.pan.x, y: AFTER_GUN.pan.y + 0.03 + BALE_H / 2 + 0.8 + BALLOON_DROP + 0.5, r: 0.5, bale: true },
    // This one is on a long string: the balloon is clear of the lower gun's dart, with him on it or not, and only the top gun pops it.
    { x: AFTER_STOP.x, y: 24.4, r: 0.5, bale: true, drop: 24.4 - 0.5 - (AFTER_STOP.y + 0.18) },
    { x: 0.4, y: 24.05, r: 0.4 },
    { x: -1.9, y: 23.9, r: 0.4 },
    { x: 0.6, y: afterLine(0.6) + 0.25, r: 0.4 },
    { x: -1.5, y: afterLine(-1.5) + 0.05, r: 0.4 },
  ],
  pits: [{ x: 3, y: 16, w: 1.3, pan: 15.2, hung: true }],
  sockets: [
    { x: TOP_GUN.pan.x, y0: TOP_GUN.pan.y - 0.6, y1: TOP_GUN.pan.y + 1.4, reach: 1, seat: { y: TOP_GUN.pan.y + BALE_H / 2 + 0.03, turn: 0 } },
    { x: AFTER_GUN.pan.x, y0: AFTER_GUN.pan.y - 0.3, y1: AFTER_GUN.pan.y + 0.5, reach: 0.8, seat: { y: AFTER_GUN.pan.y + BALE_H / 2 + 0.03, turn: 0 } },
    { x: AFTER_STOP.x, y0: AFTER_STOP.y - 0.3, y1: AFTER_STOP.y + 0.5, reach: 0.9, seat: { y: AFTER_STOP.y + 0.03, turn: 0 } },
  ],
  nest: AFTER_ROOST.nest,
  words: {
    opening: "One dart, two balloons, two bales: and one of them is over the other gun's pan",
    map: "One bale sets all of it off",
    sign: "balloon",
    fried: "He went off the end of the straw. The lower gun reaches him on the last of it: so the top one is fired just before he gets there.",
    broken: "He came down hard on something that was not straw.",
    caught: "The dart went on to the wall with him. It wanted a bale on the bracket first: the top gun's dart drops one, and fires the lower gun too.",
  },
});

// ---------------------------------------------------------------- 5. The High Chair

/** The chimney under the hatch, and the balloon that is stuck in the mouth of it. */
const CHAIR = { half: 0.55, thick: 0.2, top: 28.5, seat: 24.6 };
/**
 * The chair itself: a stone cup on a bracket in the middle of the room, right under the
 * chimney, with a bale lying across the rims of it. The bale is what he comes down on. The cup
 * is stone: without the bale it is a crack.
 */
const TRAY = { half: 0.6, wall: 0.2, floor: 20.4, rim: 20.6 };
const TRAY_LID = { x: 0, y: TRAY.rim + BALE_H / 2 };
/** The line of the two guns that face each other across the cup: through the bale, and over the rims by more than a dart with him on it is wide. */
const TRAY_LINE = TRAY.rim + 0.4;
/** The gun that fires through the balloon. */
const SEAT_GUN = { x: -2.6, y: CHAIR.seat, aim: 0, pan: { x: -3.2, y: CHAIR.seat + 1.7, w: 1.2 } };
/**
 * The stand the left-hand gun lies in. It is what the right-hand gun's dart stops at, and what
 * a bale shot that way stops at: both come down from it on the straw in front of the bottom gun.
 */
const STAND = { x0: -2.5, x1: -2.2 };
/** The two that point at the cup. The left one's is the way to the frying pan; the right one's is the way down. */
const PAN_GUN = { x: STAND.x1 + 0.15, y: TRAY_LINE, aim: 0, pan: { x: -3.2, y: TRAY_LINE + 1.6, w: 1.2 } };
const DOWN_GUN = { x: 2.6, y: TRAY_LINE, aim: Math.PI, pan: { x: 3.2, y: TRAY_LINE + 1.6, w: 1.2 } };
/**
 * The straw at the bottom of the left wall, where he comes down: a feather bed that falls to
 * the right, and stops over a pan. And the gun at the back of it, which fires along the floor
 * to the roost: he is in front of it for as long as he is on the bed.
 */
const CHAIR_BED = { x0: -2.6, x1: 0.2, top: 15.85, fall: 0.35 };
const chairBedAt = (x: number): number => CHAIR_BED.top - (CHAIR_BED.fall * (x - CHAIR_BED.x0)) / (CHAIR_BED.x1 - CHAIR_BED.x0);
const FLOOR_GUN = { x: CHAIR_BED.x0, y: CHAIR_BED.top + 0.55, aim: 0, pan: { x: -3.2, y: CHAIR_BED.top + 2.15, w: 1.2 } };
/** The pan the bed stops over, between it and the roost. */
const BED_PAN = { x: 0.95, y: 15.3, w: 1.2, pan: 14.6 };
/** The frying pan on the right wall, over the roost: what is shot to the right ends in it, bale or egg. */
const CHAIR_PAN = { x: 3.2, y: 19.4, w: 1.7, pan: 18.6 };
const CHAIR_ROOST = roost(1, 2.1);
/**
 * A side of the chimney, with a hole in it at the height of the balloon. It comes down to just
 * over the bale, so that he is held upright on it; and stops there, so that the bale can go
 * out from under him and a dart with him on it can go by underneath.
 */
const CHAIR_FOOT = TRAY.rim + BALE_H + 0.3;
const flue = (x0: number): Block[] => [box(x0, CHAIR_FOOT, x0 + CHAIR.thick, CHAIR.seat - 0.25, "wood"), box(x0, CHAIR.seat + 0.25, x0 + CHAIR.thick, CHAIR.top, "wood")];

/**
 * The fifth room: a dart pops what he is sitting on, and a dart with nobody on it knocks a
 * loose bale flying. It is the whole height of the room. He comes down the chimney onto a
 * balloon that is stuck in it; the top gun's dart pops it, and he lands on the bale that lies
 * across the cup. He is too high there for either of the two guns that point at the cup: the
 * bale is in their line, and he is not. So the bale has to be shot out from under him, and
 * which gun does it is the room.
 *
 * From the left it goes off to the right wall and down into the frying pan, and burns: no
 * harm. From the right it stops at the left-hand gun's stand and comes down on the straw at
 * the bottom, in front of the last gun, which is where he has to be put: it is in his way.
 * Then the right-hand gun takes him to the stand and lets him go; he comes down on that
 * straw; and the gun at the bottom takes him along the floor, under the frying pan, to the
 * roost. Four bales, and the two in the middle are the ones to think about: the gun that
 * clears the bale away is the one that would fry him, and the gun that takes him down is the
 * one that would put the bale in his way.
 *
 * The user, of the room as it first was (pop him, then fire the right-hand gun): "too easy ...
 * raise the column that holds the hay bale ... so that you have to shoot that bale off after
 * the egg lands and if you shoot it from the right pop gun, it blocks the way for the egg to
 * go to the hen's nest; if you shoot it the other way ... it goes into the frying pan and just
 * burns, which is fine". And of the room built from that, with all of it in the top half and
 * three throws: "the bottom half is completely empty. Let's lower things and maybe rethink it
 * a little bit. It's still pretty easy."
 */
const CHAIR_ROOM = nursery({
  key: "toy-chair",
  name: "The High Chair",
  start: { x: 0, y: 30.2 },
  shove: 0,
  bales: 5,
  spare: 1,
  blocks: [
    ...flue(-CHAIR.half - CHAIR.thick),
    ...flue(CHAIR.half),
    // The cup, on its bracket.
    box(-0.2, TRAY.floor - 1, 0.2, TRAY.floor - 0.3, "iron"),
    box(-TRAY.half - TRAY.wall, TRAY.floor - 0.3, TRAY.half + TRAY.wall, TRAY.floor, "stone"),
    box(-TRAY.half - TRAY.wall, TRAY.floor, -TRAY.half, TRAY.rim, "stone"),
    box(TRAY.half, TRAY.floor, TRAY.half + TRAY.wall, TRAY.rim, "stone"),
    // The stand, which the left-hand gun lies in.
    box(STAND.x0, TRAY_LINE - 0.65, STAND.x1, TRAY_LINE + 0.65, "wood"),
    // The straw at the bottom, on its chest; and the block the last gun lies on, at the back of it.
    box(-4, FLOOR, CHAIR_BED.x1, chairBedAt(CHAIR_BED.x1) - 0.4, "wood"),
    box(-4, chairBedAt(CHAIR_BED.x1) - 0.4, CHAIR_BED.x0, CHAIR_BED.top + 0.25, "wood"),
    slab(CHAIR_BED.x0, CHAIR_BED.top, CHAIR_BED.x1, chairBedAt(CHAIR_BED.x1), 0.4, "bed", true),
    ...CHAIR_ROOST.blocks,
  ],
  mats: [{ x0: CHAIR_BED.x0, y0: CHAIR_BED.top, x1: CHAIR_BED.x1, y1: chairBedAt(CHAIR_BED.x1), crawl: 0.45 }],
  darts: [SEAT_GUN, PAN_GUN, DOWN_GUN, FLOOR_GUN],
  laid: [TRAY_LID],
  balloons: [
    { x: 0, y: CHAIR.seat, r: 0.5 },
    // For the look of the thing: one the top gun's dart goes on to, and two that he goes through on his way along the floor.
    { x: 2.4, y: CHAIR.seat + 0.15, r: 0.42 },
    { x: 1.9, y: 27.2, r: 0.4 },
    { x: -1.9, y: 28, r: 0.36 },
    { x: 0.9, y: FLOOR_GUN.y + 0.55, r: 0.4 },
    { x: 1.9, y: FLOOR_GUN.y + 0.45, r: 0.36 },
  ],
  pits: [
    { x: CHAIR_PAN.x, y: CHAIR_PAN.y, w: CHAIR_PAN.w, pan: CHAIR_PAN.pan, hung: true, burns: true },
    { x: BED_PAN.x, y: BED_PAN.y, w: BED_PAN.w, pan: BED_PAN.pan, hung: true, burns: true },
  ],
  sockets: [SEAT_GUN, PAN_GUN, DOWN_GUN, FLOOR_GUN].map((gun) => ({ x: gun.pan.x, y0: gun.pan.y - 0.6, y1: gun.pan.y + 1.2, reach: 1, seat: { y: gun.pan.y + BALE_H / 2 + 0.03, turn: 0 } })),
  // The nest stops short of the top of a bale that is lying in it: put down on one, he is not home.
  nest: { ...CHAIR_ROOST.nest, y1: FLOOR + 1.35 },
  words: {
    opening: "He lands on a bale. Shoot it out from under him, and mind where it comes down",
    map: "A bale to be shot out from under him",
    sign: "balloon",
    fried: "That gun took him to the frying pan. It is the one to clear the bale away with. The other one takes him down.",
    broken: "He came down hard on something that was not straw.",
    caught: "The hook came for him. If the bale is lying in his way, it was shot from the wrong side: from the left it goes to the frying pan, and burns.",
  },
});

// ---------------------------------------------------------------- 6. The Birthday Party

/** The cup on the near wall, under where the lower gun's dart is stopped; and the gun beside it, which fires across the room. */
const PARTY_CUP = { x0: -2.9, x1: -1.3, floor: 20.15 };
const CAKE_GUN = { x: -2.95, y: PARTY_CUP.floor + 0.75, aim: 0, pan: { x: -3.2, y: 18.6, w: 1.2 } };
/** The roost, on a shelf on the far wall: that gun's dart ends in the straw at the back of it. */
const PARTY_PERCH = { x0: 2.5, y: 19.1 };

/**
 * The last room: all of it. A bale on the bracket, to stop a dart. A bale for the top gun
 * as he comes to the end of the straw: its dart drops a bale on the lower gun's pan, and that
 * one takes him up to the bracket and lets him go over the cup. And a bale for the gun beside
 * the cup, which takes him across the room, through every balloon in it, to the roost.
 */
const PARTY_ROOM = nursery({
  key: "toy-party",
  name: "The Birthday Party",
  start: { x: -0.6, y: 30.2 },
  shove: 0,
  bales: 4,
  spare: 1,
  blocks: [
    slab(AFTER.x0, afterAt(AFTER.x0), AFTER.lip, afterAt(AFTER.lip), 0.4, "bed", true),
    // The bracket falls a little to the wall: left on it with no bale, he rolls into the corner and not off the end.
    slab(-4, AFTER_STOP.y - BALE_H / 2 - 0.16, AFTER_STOP.x + BALE_W / 2 - 0.35, AFTER_STOP.y - BALE_H / 2, 0.16, "iron"),
    // The cup: its far rim is the lower, for the dart that goes out over it with him.
    box(PARTY_CUP.x0, PARTY_CUP.floor - 0.55, PARTY_CUP.x1, PARTY_CUP.floor - 0.35, "wood"),
    box(PARTY_CUP.x0, PARTY_CUP.floor - 0.35, PARTY_CUP.x1, PARTY_CUP.floor, "bed", true),
    box(PARTY_CUP.x0, PARTY_CUP.floor, PARTY_CUP.x0 + 0.2, PARTY_CUP.floor + 0.45, "bed", true),
    box(PARTY_CUP.x1 - 0.2, PARTY_CUP.floor, PARTY_CUP.x1, PARTY_CUP.floor + 0.15, "bed", true),
    // The roost on its shelf.
    box(PARTY_PERCH.x0, PARTY_PERCH.y - 0.2, 4, PARTY_PERCH.y, "wood"),
    box(PARTY_PERCH.x0, PARTY_PERCH.y, 4, PARTY_PERCH.y + 0.5, "nest", true),
    box(PARTY_PERCH.x0, PARTY_PERCH.y + 0.5, PARTY_PERCH.x0 + 0.3, PARTY_PERCH.y + 1, "nest", true),
    box(3.7, PARTY_PERCH.y + 0.5, 4, PARTY_PERCH.y + 3.8, "nest", true),
  ],
  mats: [{ x0: AFTER.x0, y0: afterAt(AFTER.x0), x1: AFTER.lip, y1: afterAt(AFTER.lip), crawl: 0.5 }],
  darts: [AFTER_GUN, TOP_GUN, CAKE_GUN],
  balloons: [
    { x: AFTER_GUN.pan.x, y: AFTER_GUN.pan.y + 0.03 + BALE_H / 2 + 0.8 + BALLOON_DROP + 0.5, r: 0.5, bale: true },
    { x: 0.4, y: 24.05, r: 0.4 },
    { x: -1.9, y: 23.9, r: 0.4 },
    { x: -3.1, y: 24.15, r: 0.38 },
    { x: 0.6, y: afterLine(0.6) + 0.25, r: 0.4 },
    { x: 0.35, y: CAKE_GUN.y + 0.1, r: 0.38 },
    { x: 2, y: CAKE_GUN.y - 0.25, r: 0.34 },
    { x: 0.9, y: 26.4, r: 0.45 },
    { x: 1.7, y: 27.2, r: 0.4 },
    { x: -2.6, y: 26.9, r: 0.4 },
  ],
  pits: [{ x: 3, y: 16, w: 1.3, pan: 15.2, hung: true }],
  sockets: [
    ...[TOP_GUN, CAKE_GUN].map((gun) => ({ x: gun.pan.x, y0: gun.pan.y - 0.6, y1: gun.pan.y + 1.4, reach: 1, seat: { y: gun.pan.y + BALE_H / 2 + 0.03, turn: 0 } })),
    { x: AFTER_GUN.pan.x, y0: AFTER_GUN.pan.y - 0.3, y1: AFTER_GUN.pan.y + 0.5, reach: 0.8, seat: { y: AFTER_GUN.pan.y + BALE_H / 2 + 0.03, turn: 0 } },
    { x: AFTER_STOP.x, y0: AFTER_STOP.y - 0.5, y1: AFTER_STOP.y + 1.2, reach: 1, seat: { y: AFTER_STOP.y + 0.03, turn: 0 } },
  ],
  nest: { x0: PARTY_PERCH.x0 + 0.3, x1: 3.7, y0: PARTY_PERCH.y + 0.4, y1: PARTY_PERCH.y + 1.9 },
  words: {
    opening: "Three guns, and every balloon in the house. The bracket has no bale on it yet",
    map: "All of it at once",
    sign: "dart",
    fried: "He went off the end of the straw. The top gun fires the lower one: a bale for it just before he gets to the end.",
    broken: "He came down hard on something that was not straw.",
    caught: "He stopped, and the hook came down. A bale on the bracket before the dart gets there, and one for the gun beside the cup once he is in it.",
  },
});

export const DARTS: Tower = {
  key: "darts",
  name: "The Dart Gun Tower",
  of: "darts",
  law: "A dart goes straight, and takes him with it",
  how: "A bale on a gun's gold pan fires it. The dart pops balloons, picks him up from where he sits, and stops at the first wall or bale. With nobody on it, it knocks a loose bale flying. Tap, and a bale lands there a moment later.",
  levels: [POPGUN_ROOM, BALLOON_ROOM, PARCEL_ROOM, AFTER_ROOM, CHAIR_ROOM, PARTY_ROOM].map((level, index) => lowered(level, STOREY * index)),
  run: { eggs: 6, stock: 12 },
};

export const TOWERS: Record<string, Tower> = { windy: WINDY, rocket: WINDY, darts: DARTS };
/** The towers in the order their doors are offered: the newest first. */
export const TOWER_DOORS: Tower[] = [DARTS, WINDY];
