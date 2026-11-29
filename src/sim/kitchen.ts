import RAPIER from "@dimforge/rapier3d-deterministic-compat";

/**
 * The Queen's kitchen, seen from the side with its front wall off. The Egg King falls through
 * it by himself; all the player can do is have a straw bale thrown in. Everything here lives
 * in one plane (x across, y up): bodies cannot leave it and turn only about the axis out of
 * the page. No DOM, no wall clock, no dice: a run replays exactly.
 */

export const STEP = 1 / 60;
export const G = 9.81;

/** A bale, across and high. It is as deep as the kitchen is. */
export const BALE_W = 1.6;
export const BALE_H = 0.6;
/** Seconds between the tap and the bale being there. This is the game's one delay: lead him. */
export const BALE_FLIGHT = 0.55;
const BALE_DENSITY = 3.2;

/** A change of velocity in one step, in m/s, that cracks him; and one that ends him outright. */
export const CRACK = 5;
export const BREAK = 9.5;
/** A landing this hard on a bale bursts it. Rolling on to one does not. */
export const BURST = 7;
/** The shell takes this many cracks. The next one is the last. */
export const SHELL = 2;
/** Seconds after a knock in which another does not count: one fall, one crack. */
const KNOCK_GRACE = 0.3;
/** Seconds something soft still counts after he has left it, so being thrown off a cushion is not a knock. */
const SOFT_GRACE = 0.06;
/** Seconds the straw of a burst bale goes on breaking his fall: it is still under him, on its way to the floor. */
const STRAW_GRACE = 0.6;

/**
 * Seconds he may get nowhere before the Queen's hook has him, and when it is first let down.
 * In the seat of a see-saw that waits for him there is longer: that is where a player thinks.
 */
export const IDLE = 4;
export const IDLE_WARN = 1.8;
export const SEAT_IDLE = 8;
export const SEAT_WARN = 4.5;
/** Held up in a wind tower's wind he is going nowhere, however much he bobs: the hook comes, but it is slower still. */
export const HOVER_IDLE = 12;
export const HOVER_WARN = 6;
/** How fast a dart goes, metres a second; and how far under a balloon the middle of its bale hangs. */
export const DART = 13;
export const BALLOON_DROP = 0.75;
const BALLOON_BOUNCE = 0.35;
/** How far a dart carries him before it is taken to be as wide as he is, metres: the first of the way he is still against whatever he was resting on. */
const DART_CLEAR = 0.9;
/** A dart takes him from where he sits or wallows: one that meets him falling faster than this goes by. */
export const DART_CATCH = 4;
/** How fast a loose bale goes off when a dart with nobody on it hits it: as fast as the dart was going. */
export const DART_KNOCK = 13;
/** How fast a see-saw floor goes over, radians a second; how long a stove breathes fire; and how long a bale it has lit takes to burn. */
const TEETER = 0.9;
/** How long a bale has to have been on a see-saw, or off it, before the see-saw takes any notice. */
const TEETER_SURE = 0.2;
export const FLAME = 1.2;
export const SINGE = 2.5;
/** How long he can hang in a wind tower's wind without going up or down before he counts as stuck in it, seconds. */
const HOVER_PINNED = 1.5;
/** Seconds in a cage before the hook has him out of it. There is no way out of a cage. */
export const CAGE = 1.5;
/** Getting nowhere means not having moved this far from where the count began. */
const STILL = 0.5;

/** A see-saw's plank: its weight, how hard it is to turn, and the torque that keeps the seat end down. */
const PLANK_BALL = 0.9;
const PLANK_DENSITY = 0.3;
const PLANK_BIAS = 3;
/** A see-saw he rolls across is held down harder, so that his own weight on the gold end does not tip it. */
const PASS_BIAS = 9;
/**
 * The cushion of such a see-saw does not hold him. However he came on to it, he wallows across
 * at this pace (metres a second) and off the low end: so how long he is on it is always the same.
 */
export const CRAWL = 0.4;
/** How fast such a see-saw goes over when the bale comes down on it, radians a second. */
const SNAP = 8;
/**
 * The throw is a rule, not a collision: when the seat end comes up against its stop, whoever
 * is in the seat leaves at this share of the speed the bale came down on the other end with,
 * and never faster than the top speed. So the height a bale is dropped from is the throw.
 */
export const FLING_GAIN = 0.9;
export const FLING_TOP = 11;
const FLING_LEAST = 1.2;

/**
 * A water wheel. Dry, it is loose on its axle and gives under whatever lands on it; with the
 * water on, it turns one way at this rate (radians a second) and is not easily stopped.
 */
export const WHEEL_TURN = 1.3;
/** Seconds from the sluice opening to the water reaching the wheel. */
export const RACE = 0.6;
/** How hard the water pushes (radians a second, each second), and how stiffly a dry wheel turns. */
const WHEEL_PUSH = 40;
const WHEEL_DRAG = 0.6;
const WHEEL_BALL = 1;
const WHEEL_DENSITY = 0.48;

/**
 * A revolving door, seen from the side: four leaves in a drum. It turns by clockwork at this
 * rate (radians a second) from the moment he is in it until its brake is put on, and then it
 * runs on to the next quarter and stops there.
 */
/** A cistern fills this fast once its water is in, and a bale afloat rides this deep in it. */
export const RISE = 0.8;
const FLOAT_DEEP = 0.2;
/** A raft that has come up to a way out leans this far towards it. */
const RAFT_LEAN = 0.22;
/** One with nobody on it bobs there this long, and then the water takes it out. */
export const WASH = 0.4;
/** How fast a dumbwaiter's car goes, and how much its floor and its roof are tilted. */
/**
 * A mine: a plate set flush in a shelf or a floor, this wide. It goes off under him, and that
 * is the end of him; or under a bale, which is how it is got rid of. Set off by a bale it
 * still reaches this far, and cracks him and throws him if he is that near.
 */
export const MINE_W = 0.7;
export const MINE_BLAST = 1.6;
export const MINE_SHOVE = 4;
/** Straw burns. A bale that comes to lie on embers is alight at once, and this long after that it is ash. */
export const BURN = 4;
/** A kettle over a fire that has burned this long blows its lid off, and whoever is sitting on it. */
export const BOIL = 2;
/** How long the blackbirds take to carry him where they are going. */
export const FLOCK = 2.6;
/** How fast he comes off a jelly that a bale has stopped. */
const JELLY_CRAWL = 0.8;
/** How long a boxing glove is winding itself back after it has hit something. */
export const WIND = 4;
/** How long he sits in an egg trap before it goes: long enough to think he is home. */
export const TRAP_BEAT = 0.7;
/** The Queen's pots: how fast they come down, how big they are, and how often one comes in each place. */
export const POT_FALL = 5;
export const POT_R = 0.36;
export const SKY_EVERY = 4;
/** The kitchen cat: how long she is waking once something has woken her, and how long her pounce is in the air. */
export const CAT_STIR = 2.6;
export const CAT_LEAP = 0.6;
/** She was half awake already: a bale that came this long before she woke is new to her too. */
export const CAT_NAP = 1;
/** Mice come out in the dark: how long a bale lasts once they are out. */
export const GNAW = 5;
/** A fan: how hard its wind pushes him, in metres a second, every second. */
export const FAN_BLOW = 4.2;
/** A fan that has to be wound: how long it runs for each bale on its pan. */
export const FAN_RUN = 2.5;
/** A wind tower, which blows up: how hard. More than things fall by in a tower where they fall slowly, so that there it lifts him. */
export const UPDRAUGHT = 7;
/** How fast it takes the sideways out of whoever is in its wind, a second. */
export const UPDRAUGHT_HOLD = 1.8;
/** How tall a wind tower's drum is, under its mouth. */
export const WIND_TOWER = 0.7;
/** A toaster: how long after a bale goes in it pops, and how fast it throws whoever is on the bale. */
export const POP = 3;
export const POP_TOSS = 8.6;
/** A cannon: how fast it throws what is in it, a ball or him; and how big the ball is. */
export const SHOT = 12.5;
export const BALL_R = 0.4;
/** A pail: how long after the bale lands on it before it is pouring. */
export const POUR_AFTER = 0.5;
/** The Great Egg Run: the straw on the cart at the top of the house, and how many eggs there are to get down it. */
export const RUN_STOCK = 22;
export const RUN_EGGS = 15;
/** What the run scores: so much a room got through; and, for a house got to the bottom of, so much an egg not lost and a bale still on the cart. */
export const RUN_POINTS = { room: 100, egg: 100, bale: 25 };
/** How much a bale stuck in treacle leans, and how fast he wallows down one: it is as sticky on top as behind. */
export const STUCK_TURN = Math.atan(0.36);
export const STICKY = 0.5;
export const LIFT_SPEED = 3;
export const LIFT_TILT = 0.1;
/** How fast something has to be going to do damage: a barrel to straw and to him. */
const BARREL_HURT = 1.2;
export const DOOR_TURN = Math.PI / 3;
const QUARTER = Math.PI / 2;
/** How many times round it will carry him before the clockwork has run down. */
export const DOOR_LAPS = 2;
/** The ways out of the drum, by how many quarters it has turned: none at the top, then right, bottom, left. */
export const PORTS = ["top", "right", "bottom", "left"] as const;
export type Port = (typeof PORTS)[number];
/** Where each shutter is on the drum, in degrees anticlockwise from three o'clock; and half the slot in the top. */
export const SHUTTER: Record<Exclude<Port, "top">, [number, number]> = { right: [-52, 4], bottom: [-116, -64], left: [-184, -128] };
export const DOOR_SLOT = 24;
export const DOOR_WALL = 0.2;

/**
 * The egg: half an ellipse below its waist and a taller half above, turned about his long axis
 * (local y). No flat anywhere on him, so no slope here is gentle enough for him to lie on.
 */
export const EGG = { wide: 0.42, blunt: 0.46, sharp: 0.58 } as const;
/** His outline: how far out he is at each of `count + 1` heights from his blunt end to his sharp one. */
export function eggOutline(count: number): Array<{ y: number; r: number }> {
  const outline: Array<{ y: number; r: number }> = [];
  for (let index = 0; index <= count; index += 1) {
    const t = (index / count) * Math.PI;
    const up = -Math.cos(t);
    outline.push({ y: up * (up < 0 ? EGG.blunt : EGG.sharp), r: Math.sin(t) * EGG.wide });
  }
  return outline;
}

export type Look = "stone" | "wood" | "board" | "wall" | "bed" | "nest" | "iron" | "bare";

/** A fixed piece of the kitchen: a box with its centre, size and tilt (radians, anticlockwise). */
export interface Block {
  x: number;
  y: number;
  w: number;
  h: number;
  turn: number;
  /** Straw, in a bed on a floor or banked up a wall: nothing that lands on it is hurt. */
  soft: boolean;
  look: Look;
}

/** A plank on a pivot. The seat end is down and padded; a bale on the other end throws what sits there. */
export interface SeesawDef {
  /** The pivot. */
  x: number;
  y: number;
  /** Length of the seat arm and the bale arm. `side` is +1 when the seat is on the right. */
  seat: number;
  load: number;
  side: 1 | -1;
  /** How far it tips either way, radians. */
  tip: number;
  /** Which way it throws whoever is in the seat when the seat end comes up against its stop: radians off straight up, towards the bale end. */
  cast: number;
  /**
   * He does not stop in this one. He comes on over the gold end and wallows across the cushion,
   * and off the low end of it: the bale has to come down behind him while he is on the cushion.
   */
  pass?: boolean;
  /** This one always throws at the same speed, however the bale came down: with it, the skill is when. */
  throw?: number;
}

/** A hole in a floor with a frying pan under it. */
export interface PitDef {
  x: number;
  /** The floor it is cut in, and the pan below. */
  y: number;
  w: number;
  pan: number;
  /** The pan hangs on a bracket just under the hole, not on a stove on the floor. */
  hung: boolean;
  /** A loose bale that falls in this one burns up, and is gone. The kitchen's pans do not: a tower's may. */
  burns?: boolean;
}

/**
 * A water wheel with a cistern over it. A bale on the pan at the end of the sluice lever lets
 * the water in, and it stays in. Until then the wheel is loose: his weight turns it the way he
 * is leaning, which is the wrong way.
 */
export interface WheelDef {
  /** The axle. */
  x: number;
  y: number;
  /** Out to the tips of the paddles, and the drum in the middle. */
  r: number;
  drum: number;
  paddles: number;
  /** Which way the water turns it: +1 carries what is on top of it to the right. */
  way: 1 | -1;
  /** The pan on the sluice lever: the middle of its top face, and how wide it is. */
  pan: { x: number; y: number; w: number };
  /** The cistern, and where its trough ends over the wheel. The view's business only. */
  tank: { x0: number; y0: number; x1: number; y1: number };
  spout: { x: number; y: number };
  /**
   * The shelf he comes in on, with its end jammed between the paddles. While it is there the
   * wheel cannot turn, wet or dry: it holds him, and he sits in it. One of the Queen's birthday
   * rockets is lashed under the shelf, and a bale on the gold pan below strikes its match: it
   * goes at once, and takes the shelf with it. Then the wheel is as it would be without: if the
   * water is in, it carries him over; if it is not, it gives under him. And if he is still on
   * the shelf when the rocket goes, he goes too. `plank` is the shelf's top face, from the wall
   * to the end that is in the wheel.
   */
  jam?: { plank: { x0: number; y0: number; x1: number; y1: number }; pan: { x: number; y: number; w: number }; rocket: { x: number; y: number } };
}

/**
 * A revolving door. He drops in through a slot in the top of the drum; the door starts to turn,
 * and carries him round past three shutters: right, bottom, left. A bale on the brake's pan
 * stops it at the next quarter, and the shutter he is against opens.
 */
export interface DoorDef {
  /** The axle. */
  x: number;
  y: number;
  /** Out to the edges of the leaves. */
  r: number;
  /** The pan on the brake lever: the middle of its top face, and how wide it is. */
  pan: { x: number; y: number; w: number };
  /**
   * A shutter with a bar across it, and the treadle the bar is roped to: the bar comes off when
   * he puts his weight on the treadle, and not before. Stopped against a barred shutter, the
   * door has nowhere to let him out.
   */
  bar?: { port: Exclude<Port, "top">; tread: { x0: number; x1: number; y0: number; y1: number } };
}

/**
 * A flap in a floor, hinged to open upwards only: thrown up from under it he goes through,
 * and it has shut again before he comes down. Its top face runs from one point to another.
 */
export interface FlapDef {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/**
 * A place a bale is meant for. A tap within `reach` across, between `y0` and `y1`, is taken to
 * mean exactly here across; and with `seat`, exactly there and at that tilt, so it drops in.
 */
export interface SocketDef {
  x: number;
  y0: number;
  y1: number;
  reach: number;
  seat?: { y: number; turn: number };
  /** The seat is a pan that eats its bale, so it is never taken: a bale goes to it whatever is passing at the moment. */
  sure?: boolean;
}

/**
 * A cistern. The sluice lets water in and it rises to the lowest way out: a spout in one wall,
 * or, if that is stopped with a bale, the top of the other wall. A bale in it floats.
 */
export interface TankDef {
  /** Inside: between its walls, and its floor. */
  x0: number;
  x1: number;
  floor: number;
  /** The spout: which wall it is in, its lip, and the top of its mouth. */
  spout: { side: 1 | -1; lip: number; top: number };
  /** The top of the other wall. */
  weir: number;
  /** The pan on the sluice lever, and the tap the water comes out of. */
  pan: { x: number; y: number; w: number };
  tap: { x: number; y: number };
}

/**
 * A dumbwaiter: a car in a shaft, hung against a gold pan. Every bale on the pan hauls the car
 * up a landing, and every bale on its roof takes it down one. With the car a landing below
 * him its roof is his way over the shaft; its own floor falls to one side, and he goes out
 * that way wherever the shaft has an opening.
 */
export interface LiftDef {
  /** The middle of the shaft, and half the width of the car. */
  x: number;
  half: number;
  /**
   * The car's floor at the bottom landing; how far apart the landings are; the highest of them,
   * counting the bottom as nought; and the car, from its floor to the top of its roof.
   */
  floor: number;
  storey: number;
  floors: number;
  tall: number;
  /** The side its floor falls to. Its roof falls the other way. */
  side: 1 | -1;
  /** The top of the shaft, where the windlass is. */
  head: number;
  /** The ways through the shaft's walls. */
  openings: Array<{ side: 1 | -1; y0: number; y1: number }>;
  /** The landings with a gate across them. A gate is shut unless the car is there. */
  gates: Array<{ side: 1 | -1; floor: number }>;
  /** The pan: the middle of its top face with the car at the bottom, how wide it is, and how far it comes down for each landing the car goes up. */
  pan: { x: number; y: number; w: number; step: number };
}

/**
 * A barrel on a rack, held by a chock. A bale on the pan knocks the chock out and the barrel
 * goes down its run: over the rails across the gap, over the treadle, off the end, through
 * the crates and into the pit. Nothing stops it, and nothing in its way is spared.
 */
export interface BarrelDef {
  /** Where it stands, and how big it is. */
  x: number;
  y: number;
  r: number;
  pan: { x: number; y: number; w: number };
  /** The rails over the gap in its run: a barrel's length apart, with nothing between them. */
  rails: { x0: number; y0: number; x1: number; y1: number };
  /** The bucket under the gap; the treadle beyond it; and how whoever is in the bucket is thrown when the barrel is on the treadle. */
  bucket: { x0: number; x1: number; y0: number; y1: number };
  tread: { x0: number; x1: number };
  toss: { x: number; y: number };
  /** The crates across its way lower down. */
  crates: { x0: number; x1: number; y0: number; y1: number };
  /** The pit it ends in: the middle, the floor it is cut in, and how wide. */
  pit: { x: number; y: number; w: number };
}

/**
 * A tray of embers let into a shelf or a floor: the middle of its bed, how the bed leans, and
 * how wide it is. An egg that comes down on it is done. A bale that does is alight, and for as
 * long as it burns it is as good a floor as any other bale.
 */
export interface HearthDef {
  x: number;
  y: number;
  turn: number;
  w: number;
}

/**
 * A kettle with a fire-box under it. Its lid is a padded seat. A bale in the fire-box brings
 * it to the boil, and then the lid goes, and whoever is on it.
 */
export interface KettleDef {
  /** The middle of the top of the lid, and how wide it is. */
  x: number;
  y: number;
  w: number;
  /** Which of the room's hearths is its fire-box. */
  hearth: number;
  /** How he is thrown when it blows. */
  toss: { x: number; y: number };
}

/**
 * A jelly on a stand. Whatever comes down on it is thrown, and always the same way. A bale
 * sinks into it and stops it: after that it is only something soft, with a lean to it.
 */
export interface JellyDef {
  /** The middle of its top face, how wide it is, and how it leans. */
  x: number;
  y: number;
  w: number;
  turn: number;
  toss: { x: number; y: number };
}

/**
 * A pie with four and twenty blackbirds in it. Its crust is a padded seat. A bale on the pan
 * opens it, and the birds take whoever is sitting on it by `way`, and let go at the end of it.
 */
export interface PieDef {
  /** The middle of the top of the crust, how wide it is, and how deep the dish is under it. */
  x: number;
  y: number;
  w: number;
  deep: number;
  pan: { x: number; y: number; w: number };
  way: Array<{ x: number; y: number }>;
}

/**
 * A boxing glove on a spring, in a box on a wall, under the end of a shelf. It punches whatever
 * comes down in front of it, him or a bale, and always the same way; and then it is `WIND`
 * seconds winding itself back, and hits nothing.
 */
export interface GloveDef {
  /** The face of its box, the height of the middle of the glove, and which way it punches (1 is to the right). */
  x: number;
  y: number;
  side: 1 | -1;
  /** How far out from the face it hits: from here to there. */
  near: number;
  far: number;
  /** Where he is thrown from, and how. */
  from: { x: number; y: number };
  toss: { x: number; y: number };
}

/**
 * An egg trap: a nest with a painted hen in it, and a bar on a spring behind her. Whatever comes
 * to rest in the nest, the bar comes over on it. Once it has, the bar lies across the nest from
 * one rim to the other, and is a bridge.
 */
export interface TrapDef {
  /** Inside the nest: between its walls, and its floor. */
  x0: number;
  x1: number;
  floor: number;
  /** The tops of its two rims, which the bar lies across. */
  y0: number;
  y1: number;
}

/**
 * A place where the Queen's kitchen comes down out of the sky: one thing every `every` seconds,
 * the first let go at `first`. They keep time whether he has been let go or not.
 */
export interface SkyDef {
  x: number;
  every: number;
  first: number;
}

/**
 * The kitchen cat. She sleeps at the back of her floor until a see-saw wakes her, or he comes
 * down on that floor. Awake, she wants something to pounce on: she is `CAT_STIR` seconds
 * getting up, and then it is him. But a bale that lands on her floor once she is awake is a
 * better thing than an egg, and she has that instead, and carries it off, and is content.
 * Straw that was lying there before she woke is nothing to her.
 */
export interface CatDef {
  /** Where she sleeps: her feet. */
  x: number;
  y: number;
  /** Her floor, and as far above it as she takes notice. */
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

/**
 * A light switch on a wall: the middle of its plate, and which way out from the wall is. He
 * knocks it as he goes by, and the room is dark until he is out of it or done for. Mice come
 * out in the dark, and straw is what they come for: a bale lasts `GNAW` seconds.
 */
export interface SwitchDef {
  x: number;
  y: number;
  side: 1 | -1;
  /** How far out from the wall, and how far above and below, he sets it off. */
  reach: number;
  tall: number;
}

/**
 * A fan on a wall, which blows across the room: its mouth, which way it blows, how far, and
 * how far above and below the middle of it the wind is felt. Whatever of him is in the wind
 * goes with it. A bale stood in its mouth stops the wind for as long as the bale is there.
 */
export interface FanDef {
  x: number;
  y: number;
  side: 1 | -1;
  reach: number;
  tall: number;
  /**
   * With a gold pan, it is clockwork and stands still: each bale on the pan is `FAN_RUN` seconds
   * of wind, and is used up by it. Without one it blows all the time.
   */
  pan?: { x: number; y: number; w: number };
  /**
   * A wind tower: it stands on a floor with its mouth to the ceiling, and blows up. `y` is its
   * mouth, `reach` how high its wind goes and `tall` half how wide; `side` is not looked at. A
   * bale laid on its mouth stops it, if it is not clockwork. Whoever is held up in its wind is
   * going nowhere, and the hook knows it.
   */
  up?: boolean;
}

/**
 * A toaster: a slot a bale lies in, with hot wires at the bottom of it. The bale is the toast.
 * `POP` seconds after one goes in, up it comes, and whoever is sitting on it is thrown straight
 * up. Whoever comes down into the slot with no bale in it is on the wires.
 */
export interface ToasterDef {
  /** The middle of the slot, how wide it is inside, its floor, and the top of its walls. */
  x: number;
  w: number;
  floor: number;
  rim: number;
}

/**
 * A cannon. It has one ball in it, and a bale on its gold pan is the match: the first fires the
 * ball, which goes through whatever is in its way and is the end of him if he is. After that the
 * barrel is empty and he can roll into it: the next bale fires him, the same way the ball went.
 */
export interface CannonDef {
  /** The middle of the bore at the breech, and at the muzzle: it throws along the line from one to the other. */
  breech: { x: number; y: number };
  muzzle: { x: number; y: number };
  /** How wide the bore is. */
  bore: number;
  pan: { x: number; y: number; w: number };
}

/** What an egg takes from one room to the next in the Great Egg Run: its cracks, its gilt, and the cart of straw. */
export interface Carry {
  cracks: number;
  bales: number;
  gilt: boolean;
}

/**
 * A pail on an arm out of the wall, over somewhere he passes, with a gold pan for a lid. A bale
 * thrown on to the pan is held by its rim and tips the pail, and from then on it pours: limewash,
 * which mends one crack in a shell that has one, or gold leaf, which gilds him. Gilt takes his
 * next knock, of any size, and is gone with it. A pail that has done its work once is empty. It
 * is clear of him, in nobody's way, and until a bale is on it nothing in the room can feel it.
 */
/**
 * A dart gun: a toy, and not one of the kitchen's parts. A bale on its gold pan fires it. The
 * dart goes straight along the barrel and does not fall. Whatever balloons it meets it pops;
 * if it meets him it takes him with it; and it stops at the first wall, floor or bale, and
 * lets him go there.
 */
export interface DartDef {
  /** The muzzle, and the way it points: an angle, anticlockwise from straight to the right. */
  x: number;
  y: number;
  aim: number;
  pan: { x: number; y: number; w: number };
}
/**
 * A floor that is a see-saw: one long plank of straw on a pivot. It lies with its left end
 * down until a loose bale is on its right half, and then it goes over; take the bale away and
 * it comes back. He wallows down it, whichever way down is.
 */
export interface TiltDef {
  /** The pivot, which is a point on the top face of the plank. */
  x: number;
  y: number;
  /** How far the plank runs to each side of the pivot, and how thick it is. */
  left: number;
  right: number;
  thick: number;
  /** How steeply it lies, as a fall per metre: the same either way. */
  slope: number;
  crawl: number;
}
/**
 * A stove with a gold pan. A bale on the pan and it breathes fire over `reach` for a moment:
 * every loose bale there is alight, and is ash in `SINGE` seconds.
 */
export interface StoveDef {
  /** Its mouth. */
  x: number;
  y: number;
  pan: { x: number; y: number; w: number };
  reach: { x0: number; y0: number; x1: number; y1: number };
}
/**
 * A balloon on a string: soft, a little springy, and in the way, until a dart pops it. One
 * with a bale tied under it lets the bale fall when it goes.
 */
export interface BalloonDef {
  x: number;
  y: number;
  r: number;
  bale?: boolean;
  /** How the bale hangs, if it is to come down in a place that is not level. */
  tilt?: number;
  /** How far under the balloon the bale hangs, if its string is not the usual length. */
  drop?: number;
}
export interface PailDef {
  pours: "lime" | "gold";
  /** The middle of its pan, how wide that is, and how far below it what it pours still reaches him. */
  x: number;
  y: number;
  w: number;
  drop: number;
}

/**
 * A crate of bales on a rope. A cannon ball breaks it, and the bales in it are the player's. A
 * `wicker` one is a hamper: nothing but straw and withies, with nothing solid about it. He goes
 * through it without feeling it, and that opens it too.
 */
export interface CrateDef {
  x: number;
  y: number;
  /** Half its width and height; how many bales are in it; and the height its rope is made fast at. */
  half: number;
  bales: number;
  rope: number;
  wicker?: boolean;
}

/**
 * Treacle down the back wall. It is let go at the top `after` seconds after he is, and runs
 * down at `run` metres a second. A bale thrown at the wall where the treacle has got to sticks
 * to the tile it hits, square on it, leaning down to one side; below that the wall is dry, and
 * a bale thrown at it only falls. What lands on a stuck bale wallows down it at `STICKY`.
 */
export interface TreacleDef {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  /** How many tiles across and down. */
  cols: number;
  rows: number;
  /** Which end of a bale stuck here is the low one: 1 is the right. */
  lean: 1 | -1;
  after: number;
  run: number;
}

/**
 * A keg of cherry brandy under a plank, with a slow match to it. The plank is across the way he
 * has to go, and the keg is the only thing that will shift it. The gold pan is the handle of a
 * blasting box: a bale on it drives the plunger down `PLUNGE` and is gone; the fuse burns from
 * the box to the keg in `FUSE` seconds,
 * where it can be watched; and the bang takes the plank and the keg with it. It also shakes
 * loose every bale stuck to a wall within `KEG_SHAKE` of it, throws every loose one, and has
 * him if he is within `KEG_BLAST`: cracked and thrown. So it is lit before what is near it is built.
 */
export interface KegDef {
  /** The middle of the keg. */
  x: number;
  y: number;
  /** The top face of the plank, from one end to the other. */
  plank: { x0: number; y0: number; x1: number; y1: number };
  pan: { x: number; y: number; w: number };
  /** The way the fuse goes, from the pan to the keg. */
  fuse: Array<{ x: number; y: number }>;
}
/** How fast he goes up with a rocket that takes his shelf from under him. */
export const ROCKET_TOSS = 7;
export const FUSE = 3;
/** How far a blasting box's handle is driven down by the bale that lands on it. */
export const PLUNGE = 0.5;
export const KEG_BLAST = 3.2;
export const KEG_SHAKE = 4.8;
export const KEG_SHOVE = 9;
/** How thick a keg's plank is. */
export const PLANK_THICK = 0.3;

/** A mine: the middle of its plate, which lies in the face of a shelf; how that shelf leans; and how wide the plate is. */
export interface MineDef {
  x: number;
  y: number;
  turn: number;
  w: number;
}

/** A feather bed on a shelf: he wallows down it at a crawl, whatever he was doing before. Its top face runs from one point to another. */
export interface MatDef {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  crawl: number;
}

export interface LevelDef {
  /** A short name for code and saved games, and the name the player sees. */
  key: string;
  name: string;
  /**
   * What the nest at the bottom is: a roost, where a hen keeps him safe and the next room down
   * begins; or the Empress Hen's own nest, which is home.
   */
  ends: "roost" | "nest";
  /** He comes in through a trapdoor in the ceiling, from the roost above. */
  hatch: boolean;
  /** Inside walls. */
  left: number;
  right: number;
  top: number;
  bottom: number;
  start: { x: number; y: number };
  /** The shove that sets him off: a spin, radians a second (negative rolls him to the right). */
  shove: number;
  blocks: Block[];
  seesaws: SeesawDef[];
  wheels: WheelDef[];
  doors: DoorDef[];
  flaps: FlapDef[];
  tanks: TankDef[];
  lifts: LiftDef[];
  barrels: BarrelDef[];
  mats: MatDef[];
  mines: MineDef[];
  hearths: HearthDef[];
  kettles: KettleDef[];
  jellies: JellyDef[];
  pies: PieDef[];
  gloves: GloveDef[];
  traps: TrapDef[];
  cats: CatDef[];
  switches: SwitchDef[];
  fans: FanDef[];
  toasters: ToasterDef[];
  cannons: CannonDef[];
  /** Toys, in the towers that have them: no kitchen room has either. */
  darts?: DartDef[];
  balloons?: BalloonDef[];
  /**
   * Bales that are lying in the room when he comes to it: loose, like any he is thrown, and
   * not the cart's to take back. One of these is bound tight and does not burst, however hard
   * he comes down on it: a room that is built on it being there cannot have it gone by a fluke.
   */
  laid?: Array<{ x: number; y: number; turn?: number }>;
  crates: CrateDef[];
  treacles: TreacleDef[];
  kegs: KegDef[];
  pails: PailDef[];
  skies: SkyDef[];
  pits: PitDef[];
  /** Places there is no way out of: the hook has him out of one in `CAGE` seconds. */
  cages: Array<{ x0: number; x1: number; y0: number; y1: number }>;
  sockets: SocketDef[];
  /** The nest at the bottom: once he is inside this box he has done the room. */
  nest: { x0: number; x1: number; y0: number; y1: number };
  bales: number;
  /** How many of them must be left over for the third star. */
  spare: number;
  /**
   * The law of the tower this room is in, where it is not the kitchen's: how hard things fall,
   * as a share of how hard they fall in the kitchen. Everything in the room falls by it: him,
   * the bales, a cannon ball. What a machine does by its own strength (a see-saw's throw, a
   * glove's punch) is as strong as ever, and so goes a great deal further.
   */
  gravity?: number;
  /**
   * How much longer the hook waits in this room than the house's slowness alone would make it.
   * A tower whose clock runs fast asks for as much again, so that the hook is no quicker by the
   * player's watch than it was.
   */
  patience?: number;
  /** See-saw floors and stoves: a tower's parts, off everywhere else. */
  tilts?: TiltDef[];
  stoves?: StoveDef[];
  /**
   * What is said about the room, where the room says it for itself: the line it opens with,
   * what the map calls it and which sign it has there, and what the card says when he is fried,
   * broken or hooked in it. The kitchen's rooms have theirs written into the game.
   */
  words?: { opening: string; map: string; sign: string; fried: string; broken: string; caught: string };
}

/** A slab whose top face runs from one point to another. */
export function slab(x0: number, y0: number, x1: number, y1: number, thick: number, look: Look, soft = false): Block {
  const turn = Math.atan2(y1 - y0, x1 - x0);
  const length = Math.hypot(x1 - x0, y1 - y0);
  return {
    x: (x0 + x1) / 2 + (Math.sin(turn) * thick) / 2,
    y: (y0 + y1) / 2 - (Math.cos(turn) * thick) / 2,
    w: length,
    h: thick,
    turn,
    soft,
    look,
  };
}

/** An upright box by its corners. */
export function box(x0: number, y0: number, x1: number, y1: number, look: Look, soft = false): Block {
  return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: Math.abs(x1 - x0), h: Math.abs(y1 - y0), turn: 0, soft, look };
}

export const FLOOR = 14.2;
/** The step down into the see-saw's seat. The seat's lip swings up just clear of it. */
const SEAT_WALL = 2.12;
/** The floor with the hole in it: its height at the left wall, and how fast it falls to the right. */
const LOW = { y: 19.8, fall: 0.36 };
const lowAt = (x: number): number => LOW.y - LOW.fall * (x + 4);
const LOW_TURN = -Math.atan(LOW.fall);
const PIT = { x: -1.1, w: 1.1, well: BALE_W * Math.cos(LOW_TURN) + 0.12 };
/** How far below the floor the well's ledges lie, straight down: one bale, measured square to the slope. */
const WELL_DEEP = BALE_H / Math.cos(LOW_TURN);
const WELL = { x0: PIT.x - PIT.well / 2, x1: PIT.x + PIT.well / 2 };
/** Where the cat sleeps on that floor. */
const MOUSER_X = 1.1;

/**
 * The first screen. Three things to do with a bale, top to bottom: catch him at the foot of
 * the long drop; drop one on the see-saw to throw him across to a bed of straw; and stop the
 * hole to the frying pan before he rolls into it. And a fourth, which has to be done when it
 * is wanted: the see-saw wakes the cat, and she must be thrown a bale of her own.
 */
export const LARDER: LevelDef = {
  key: "larder",
  name: "The Larder",
  ends: "roost",
  hatch: false,
  left: -4,
  right: 4,
  top: 31,
  bottom: 13,
  start: { x: -2.9, y: 28.9 - (1.1 * 1.5) / 4.2 + EGG.blunt + 0.06 },
  shove: -2.4,
  bales: 5,
  spare: 1,
  blocks: [
    box(-4.8, 12.6, -4, 31.4, "wall"),
    box(4, 12.6, 4.8, 31.4, "wall"),
    box(-4, 13.4, 4, FLOOR, "stone"),

    // The larder shelf he starts on, and the long drop off the end of it.
    slab(-4, 28.9, 0.2, 27.4, 0.4, "wood"),

    // Where he comes down: a short floor falling to the left, into the see-saw's seat.
    slab(SEAT_WALL, 22.03, 4, 22.7, 0.4, "stone"),
    box(SEAT_WALL, 20.8, 2.8, 21.7, "stone"),
    box(-0.9, 20.8, SEAT_WALL, 21.1, "stone"),

    // The bed of straw he is thrown on to, and the floor with the hole in it.
    slab(-4, lowAt(-4) + 0.4, -2.5, lowAt(-2.5) + 0.4, 0.4, "bed", true),
    slab(-4, lowAt(-4), WELL.x0, lowAt(WELL.x0), 0.5, "stone"),
    // The well: two ledges a bale deep, lying along the slope, and the hole between them.
    slab(WELL.x0 - 0.12, lowAt(WELL.x0 - 0.12) - WELL_DEEP, PIT.x - PIT.w / 2, lowAt(PIT.x - PIT.w / 2) - WELL_DEEP, 0.4, "stone"),
    slab(PIT.x + PIT.w / 2, lowAt(PIT.x + PIT.w / 2) - WELL_DEEP, WELL.x1 + 0.12, lowAt(WELL.x1 + 0.12) - WELL_DEEP, 0.4, "stone"),
    slab(WELL.x1 + 0.04, lowAt(WELL.x1 + 0.04), 1.9, lowAt(1.9), 0.5, "stone"),
    // The flue under the hole: whatever goes in comes out in the pan.
    box(PIT.x - PIT.w / 2 - 0.25, FLOOR + 1.9, PIT.x - PIT.w / 2, lowAt(PIT.x) - WELL_DEEP - 0.5, "iron"),
    box(PIT.x + PIT.w / 2, FLOOR + 1.9, PIT.x + PIT.w / 2 + 0.25, lowAt(PIT.x) - WELL_DEEP - 0.7, "iron"),

    // The nest, bottom right.
    box(1.5, FLOOR, 4, FLOOR + 0.5, "nest", true),
    box(1.2, FLOOR, 1.5, FLOOR + 1, "nest", true),
    // Straw banked up the wall behind it, for an egg that arrives in a hurry.
    box(3.7, FLOOR, 4, FLOOR + 3.8, "nest", true),
  ],
  seesaws: [{ x: 0.7, y: 21.55, seat: 1.25, load: 1.3, side: 1, tip: 0.31, cast: 0.7 }],
  wheels: [],
  doors: [],
  flaps: [],
  tanks: [],
  lifts: [],
  barrels: [],
  mats: [],
  cages: [],
  mines: [],
  hearths: [],
  kettles: [],
  jellies: [],
  pies: [],
  gloves: [],
  traps: [],
  // Asleep at the far end of the floor with the hole in it, by the way down to the nest.
  switches: [],
  fans: [],
  toasters: [],
  cannons: [],
  crates: [],
  treacles: [],
  kegs: [],
  pails: [],
  cats: [{ x: MOUSER_X, y: lowAt(MOUSER_X), x0: -4, x1: 1.9, y0: lowAt(1.9) - 0.4, y1: 21.25 }],
  skies: [],
  pits: [{ x: PIT.x, y: lowAt(PIT.x) - WELL_DEEP, w: PIT.w, pan: FLOOR + 0.7, hung: false }],
  sockets: [
    { x: PIT.x, y0: lowAt(PIT.x) - 1.2, y1: lowAt(PIT.x) + 1.4, reach: 1, seat: { y: lowAt(PIT.x) - WELL_DEEP / 2 + 0.08, turn: LOW_TURN } },
    { x: 0.7 - 0.72, y0: 21, y1: 27.5, reach: 0.85 },
    // Under the long drop: clear of the step into the seat, wherever on that floor the finger lands.
    { x: 3.05, y0: 22, y1: 25, reach: 1 },
  ],
  nest: { x0: 1.5, x1: 3.7, y0: FLOOR + 0.4, y1: FLOOR + 1.9 },
};

/** The same room, further down the house. */
export function lowered(level: LevelDef, by: number): LevelDef {
  return {
    ...level,
    top: level.top - by,
    bottom: level.bottom - by,
    start: { x: level.start.x, y: level.start.y - by },
    blocks: level.blocks.map((block) => ({ ...block, y: block.y - by })),
    seesaws: level.seesaws.map((saw) => ({ ...saw, y: saw.y - by })),
    wheels: level.wheels.map((wheel) => ({
      ...wheel,
      y: wheel.y - by,
      pan: { ...wheel.pan, y: wheel.pan.y - by },
      tank: { ...wheel.tank, y0: wheel.tank.y0 - by, y1: wheel.tank.y1 - by },
      spout: { x: wheel.spout.x, y: wheel.spout.y - by },
      ...(wheel.jam
        ? {
            jam: {
              plank: { ...wheel.jam.plank, y0: wheel.jam.plank.y0 - by, y1: wheel.jam.plank.y1 - by },
              pan: { ...wheel.jam.pan, y: wheel.jam.pan.y - by },
              rocket: { x: wheel.jam.rocket.x, y: wheel.jam.rocket.y - by },
            },
          }
        : {}),
    })),
    doors: level.doors.map((door) => ({
      ...door,
      y: door.y - by,
      pan: { ...door.pan, y: door.pan.y - by },
      ...(door.bar ? { bar: { port: door.bar.port, tread: { ...door.bar.tread, y0: door.bar.tread.y0 - by, y1: door.bar.tread.y1 - by } } } : {}),
    })),
    flaps: level.flaps.map((flap) => ({ ...flap, y0: flap.y0 - by, y1: flap.y1 - by })),
    tanks: level.tanks.map((tank) => ({
      ...tank,
      floor: tank.floor - by,
      spout: { side: tank.spout.side, lip: tank.spout.lip - by, top: tank.spout.top - by },
      weir: tank.weir - by,
      pan: { ...tank.pan, y: tank.pan.y - by },
      tap: { x: tank.tap.x, y: tank.tap.y - by },
    })),
    lifts: level.lifts.map((lift) => ({
      ...lift,
      floor: lift.floor - by,
      head: lift.head - by,
      openings: lift.openings.map((opening) => ({ side: opening.side, y0: opening.y0 - by, y1: opening.y1 - by })),
      pan: { ...lift.pan, y: lift.pan.y - by },
    })),
    mines: level.mines.map((mine) => ({ ...mine, y: mine.y - by })),
    hearths: level.hearths.map((hearth) => ({ ...hearth, y: hearth.y - by })),
    kettles: level.kettles.map((kettle) => ({ ...kettle, y: kettle.y - by })),
    jellies: level.jellies.map((jelly) => ({ ...jelly, y: jelly.y - by })),
    pies: level.pies.map((pie) => ({
      ...pie,
      y: pie.y - by,
      pan: { ...pie.pan, y: pie.pan.y - by },
      way: pie.way.map((point) => ({ x: point.x, y: point.y - by })),
    })),
    gloves: level.gloves.map((glove) => ({ ...glove, y: glove.y - by, from: { x: glove.from.x, y: glove.from.y - by } })),
    traps: level.traps.map((trap) => ({ ...trap, floor: trap.floor - by, y0: trap.y0 - by, y1: trap.y1 - by })),
    skies: level.skies,
    ...(level.darts ? { darts: level.darts.map((gun) => ({ ...gun, y: gun.y - by, pan: { ...gun.pan, y: gun.pan.y - by } })) } : {}),
    ...(level.balloons ? { balloons: level.balloons.map((each) => ({ ...each, y: each.y - by })) } : {}),
    ...(level.laid ? { laid: level.laid.map((each) => ({ ...each, y: each.y - by })) } : {}),
    ...(level.tilts ? { tilts: level.tilts.map((each) => ({ ...each, y: each.y - by })) } : {}),
    ...(level.stoves ? { stoves: level.stoves.map((each) => ({ ...each, y: each.y - by, pan: { ...each.pan, y: each.pan.y - by }, reach: { ...each.reach, y0: each.reach.y0 - by, y1: each.reach.y1 - by } })) } : {}),
    cats: level.cats.map((cat) => ({ ...cat, y: cat.y - by, y0: cat.y0 - by, y1: cat.y1 - by })),
    switches: level.switches.map((each) => ({ ...each, y: each.y - by })),
    fans: level.fans.map((fan) => ({ ...fan, y: fan.y - by, ...(fan.pan ? { pan: { ...fan.pan, y: fan.pan.y - by } } : {}) })),
    toasters: level.toasters.map((each) => ({ ...each, floor: each.floor - by, rim: each.rim - by })),
    cannons: level.cannons.map((gun) => ({
      ...gun,
      breech: { x: gun.breech.x, y: gun.breech.y - by },
      muzzle: { x: gun.muzzle.x, y: gun.muzzle.y - by },
      pan: { ...gun.pan, y: gun.pan.y - by },
    })),
    crates: level.crates.map((crate) => ({ ...crate, y: crate.y - by, rope: crate.rope - by })),
    treacles: level.treacles.map((each) => ({ ...each, y0: each.y0 - by, y1: each.y1 - by })),
    kegs: level.kegs.map((keg) => ({
      ...keg,
      y: keg.y - by,
      plank: { ...keg.plank, y0: keg.plank.y0 - by, y1: keg.plank.y1 - by },
      pan: { ...keg.pan, y: keg.pan.y - by },
      fuse: keg.fuse.map((point) => ({ x: point.x, y: point.y - by })),
    })),
    pails: level.pails.map((each) => ({ ...each, y: each.y - by })),
    barrels: level.barrels.map((barrel) => ({
      ...barrel,
      y: barrel.y - by,
      pan: { ...barrel.pan, y: barrel.pan.y - by },
      rails: { ...barrel.rails, y0: barrel.rails.y0 - by, y1: barrel.rails.y1 - by },
      bucket: { ...barrel.bucket, y0: barrel.bucket.y0 - by, y1: barrel.bucket.y1 - by },
      crates: { ...barrel.crates, y0: barrel.crates.y0 - by, y1: barrel.crates.y1 - by },
      pit: { ...barrel.pit, y: barrel.pit.y - by },
    })),
    mats: level.mats.map((mat) => ({ ...mat, y0: mat.y0 - by, y1: mat.y1 - by })),
    pits: level.pits.map((pit) => ({ ...pit, y: pit.y - by, pan: pit.pan - by })),
    cages: level.cages.map((cage) => ({ ...cage, y0: cage.y0 - by, y1: cage.y1 - by })),
    sockets: level.sockets.map((socket) => ({
      x: socket.x,
      y0: socket.y0 - by,
      y1: socket.y1 - by,
      reach: socket.reach,
      ...(socket.seat ? { seat: { y: socket.seat.y - by, turn: socket.seat.turn } } : {}),
      ...(socket.sure ? { sure: true } : {}),
    })),
    nest: { x0: level.nest.x0, x1: level.nest.x1, y0: level.nest.y0 - by, y1: level.nest.y1 - by },
  };
}

/** How tall a room is: each one hangs this far below the last. */
export const STOREY = 18;

/** The scullery's top shelf, which falls to the left, and the gap in it over the hanging pan. */
const RACK = { y: 29.5, fall: 0.36 };
const rackAt = (x: number): number => RACK.y - RACK.fall * (4 - x);
const RACK_TURN = Math.atan(RACK.fall);
/**
 * The gap is most of the way along the shelf, so that there are a good two seconds to bridge it
 * in; and its pan hangs close under it, to leave the air over the see-saw clear for a bale.
 */
const GAP = { x: -0.9, w: 1.1, well: BALE_W * Math.cos(RACK_TURN) + 0.12, hang: 1.1 };
const GAP_DEEP = BALE_H / Math.cos(RACK_TURN);
const GAP_WELL = { x0: GAP.x - GAP.well / 2, x1: GAP.x + GAP.well / 2 };
/**
 * The scullery's see-saw does not wait for him. He rolls on over its gold end and wallows across
 * the cushion: a bale has to come down on the gold behind him while he is there. Off the end of
 * the cushion is a cage.
 */
/** Its gold arm is longer than a bale, so that one lies on it clear of the floor beside it. */
const TIP = { x: -0.5, y: 22.5, seat: 1.25, load: 1.75, tip: 0.31 };
/** The gold end where it rests, up in the air; and the short floor that falls to the right on to it. */
const TIP_END = { x: TIP.x - TIP.load * Math.cos(TIP.tip), y: TIP.y + TIP.load * Math.sin(TIP.tip) + 0.07 };
const LAND_END = TIP_END.x - 0.2;
const landAt = (x: number): number => TIP_END.y + 0.03 + 0.356 * (LAND_END - x);
/** Where the bale under the long drop goes: hard up against the wall, which is all the room there is. */
const CATCH = -4 + BALE_W / 2 + 0.02;
/** The cage off the low end of the cushion, and the wall he has to be thrown over. */
const CAGE_X0 = TIP.x + TIP.seat * Math.cos(TIP.tip) + 0.02;
const CAGE_BOX = { x0: CAGE_X0, x1: CAGE_X0 + 1.25, floor: 21.15, top: 23.1 };
/** The bottom floor, which falls to the left, over the hole and on to the nest. */
const SINK = { y: 19.8, fall: 0.36 };
const sinkAt = (x: number): number => SINK.y - SINK.fall * (4 - x);
const SINK_TURN = Math.atan(SINK.fall);
const PLUG = { x: 1.1, w: 1.1, well: BALE_W * Math.cos(SINK_TURN) + 0.12 };
const PLUG_DEEP = BALE_H / Math.cos(SINK_TURN);
/**
 * The scullery's own hole is cut level, not on the slope. He comes down the bed fast after a
 * long fall, and a hole that fell away under him he jumped two times in five; one that is
 * level takes him every time, and a bale laid in it is a level bridge.
 */
const DRAIN = { x: 0.6, w: 1.1, well: BALE_W + 0.12 };
const DRAIN_WELL = { x0: DRAIN.x - DRAIN.well / 2, x1: DRAIN.x + DRAIN.well / 2 };
const DRAIN_Y = sinkAt(DRAIN_WELL.x1);
/** The floor beyond the hole, which goes on falling to the left from the hole's own level. */
const DRAIN_LIP = DRAIN_WELL.x0 - 0.3;
const sunkAt = (x: number): number => DRAIN_Y - SINK.fall * (DRAIN_LIP - x);

/**
 * The second screen, written as if it stood where the first does and then lowered a storey.
 * He comes in through the hatch at the top right and rolls down a long shelf to a gap over a
 * pan: bridge it. Then the long drop at the far wall, which wants a bale under it; the see-saw,
 * which has to be timed; and the hole in the bottom floor; and beyond the hole, a mine in the
 * floor, which a bale sets off. Five things to do and six bales.
 */
const SCULLERY_HERE: LevelDef = {
  key: "scullery",
  name: "The Scullery",
  ends: "roost",
  hatch: true,
  left: -4,
  right: 4,
  top: 31,
  bottom: 13,
  start: { x: 3.5, y: 30.2 },
  // A backward spin: he dithers under the hatch for a moment before the shelf takes him.
  shove: -3,
  bales: 6,
  spare: 1,
  blocks: [
    box(-4.8, 12.6, -4, 31.4, "wall"),
    box(4, 12.6, 4.8, 31.4, "wall"),
    box(-4, 13.4, 4, FLOOR, "stone"),

    // The shelf under the hatch, the gap in it with a ledge each side a bale deep, and the rest of it.
    slab(GAP_WELL.x1, rackAt(GAP_WELL.x1), 4, RACK.y, 0.4, "wood"),
    // The far ledge and the end of the shelf beyond are padded: he comes across the gap fast.
    slab(GAP_WELL.x0 - 0.12, rackAt(GAP_WELL.x0 - 0.12) - GAP_DEEP, GAP.x - GAP.w / 2, rackAt(GAP.x - GAP.w / 2) - GAP_DEEP, 0.4, "bed", true),
    slab(GAP.x + GAP.w / 2, rackAt(GAP.x + GAP.w / 2) - GAP_DEEP, GAP_WELL.x1 + 0.12, rackAt(GAP_WELL.x1 + 0.12) - GAP_DEEP, 0.4, "wood"),
    slab(GAP_WELL.x0 - 0.2, rackAt(GAP_WELL.x0 - 0.2), GAP_WELL.x0 - 0.04, rackAt(GAP_WELL.x0 - 0.04), 0.4, "bed", true),
    slab(-2.6, rackAt(-2.6), GAP_WELL.x0 - 0.2, rackAt(GAP_WELL.x0 - 0.2), 0.4, "wood"),
    // The sides of the pan's flue, hung under the gap.
    box(GAP.x - GAP.w / 2 - 0.2, rackAt(GAP.x) - GAP_DEEP - GAP.hang - 0.1, GAP.x - GAP.w / 2, rackAt(GAP.x) - GAP_DEEP - 0.7, "iron"),
    box(GAP.x + GAP.w / 2, rackAt(GAP.x) - GAP_DEEP - GAP.hang - 0.1, GAP.x + GAP.w / 2 + 0.2, rackAt(GAP.x) - GAP_DEEP - 0.5, "iron"),
    box(GAP.x - GAP.w / 2 - 0.2, rackAt(GAP.x) - GAP_DEEP - GAP.hang - 0.3, GAP.x + GAP.w / 2 + 0.2, rackAt(GAP.x) - GAP_DEEP - GAP.hang - 0.1, "iron"),
    // Straw on the wall where he comes off the end of the shelf. Under it, a long drop.
    box(-4, 25.2, -3.8, 28.6, "nest", true),

    // Where he comes down: a short floor falling to the right, on to the gold end of the see-saw.
    slab(-4, landAt(-4), LAND_END, landAt(LAND_END), 0.4, "stone"),
    box(LAND_END - 0.5, TIP.y - 1, LAND_END, landAt(LAND_END) - 0.4, "stone"),
    // What the see-saw stands on, and the cage off the end of it: iron, and too high to roll out of.
    box(LAND_END - 0.5, TIP.y - 1, CAGE_BOX.x0, TIP.y - 0.7, "stone"),
    box(CAGE_BOX.x0 - 0.2, CAGE_BOX.floor, CAGE_BOX.x0, TIP.y - 1, "iron"),
    box(CAGE_BOX.x0 - 0.2, CAGE_BOX.floor - 0.25, CAGE_BOX.x1 + 0.2, CAGE_BOX.floor, "iron"),
    box(CAGE_BOX.x1, CAGE_BOX.floor, CAGE_BOX.x1 + 0.2, CAGE_BOX.top, "iron"),
    // Straw on the floor of it: he is to be caught there, not cracked.
    box(CAGE_BOX.x0, CAGE_BOX.floor, CAGE_BOX.x1, CAGE_BOX.floor + 0.12, "bed", true),

    // The bed of straw he is thrown on to, the straw up the wall behind it, and the floor with the hole in it.
    slab(DRAIN_WELL.x1 + 0.6, sinkAt(DRAIN_WELL.x1 + 0.6) + 0.4, 4, sinkAt(4) + 0.4, 0.4, "bed", true),
    box(3.8, sinkAt(4) + 0.4, 4, 26.5, "nest", true),
    slab(DRAIN_WELL.x1, DRAIN_Y, 4, sinkAt(4), 0.5, "stone"),
    box(DRAIN_WELL.x0 - 0.12, DRAIN_Y - BALE_H - 0.4, DRAIN.x - DRAIN.w / 2, DRAIN_Y - BALE_H, "stone"),
    box(DRAIN.x + DRAIN.w / 2, DRAIN_Y - BALE_H - 0.4, DRAIN_WELL.x1 + 0.12, DRAIN_Y - BALE_H, "stone"),
    // Its walls stand upright, so a bale goes in flat; the floor takes up its slope again a step beyond.
    box(DRAIN_LIP, DRAIN_Y - BALE_H - 0.4, DRAIN_WELL.x0, DRAIN_Y, "stone"),
    box(DRAIN_WELL.x1, DRAIN_Y - BALE_H - 0.4, DRAIN_WELL.x1 + 0.3, DRAIN_Y - 0.03, "stone"),
    slab(-1.9, sunkAt(-1.9), DRAIN_LIP, DRAIN_Y, 0.5, "stone"),
    box(DRAIN.x - DRAIN.w / 2 - 0.25, FLOOR + 1.9, DRAIN.x - DRAIN.w / 2, DRAIN_Y - BALE_H - 0.4, "iron"),
    box(DRAIN.x + DRAIN.w / 2, FLOOR + 1.9, DRAIN.x + DRAIN.w / 2 + 0.25, DRAIN_Y - BALE_H - 0.4, "iron"),

    // The nest, bottom left, with straw banked up the wall behind it.
    box(-4, FLOOR, -1.5, FLOOR + 0.5, "nest", true),
    box(-1.5, FLOOR, -1.2, FLOOR + 1, "nest", true),
    box(-4, FLOOR, -3.7, FLOOR + 3.8, "nest", true),
  ],
  seesaws: [{ x: TIP.x, y: TIP.y, seat: TIP.seat, load: TIP.load, side: 1, tip: TIP.tip, cast: -0.5, pass: true, throw: 7 }],
  wheels: [],
  doors: [],
  flaps: [],
  tanks: [],
  lifts: [],
  barrels: [],
  mats: [],
  mines: [{ x: -1.25, y: sunkAt(-1.25), turn: SINK_TURN, w: MINE_W }],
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
  pits: [
    { x: GAP.x, y: rackAt(GAP.x) - GAP_DEEP, w: GAP.w, pan: rackAt(GAP.x) - GAP_DEEP - GAP.hang, hung: true },
    { x: DRAIN.x, y: DRAIN_Y - BALE_H, w: DRAIN.w, pan: FLOOR + 0.7, hung: false },
  ],
  cages: [{ x0: CAGE_BOX.x0, x1: CAGE_BOX.x1, y0: CAGE_BOX.floor, y1: TIP.y - 0.2 }],
  sockets: [
    { x: GAP.x, y0: rackAt(GAP.x) - 1.2, y1: rackAt(GAP.x) + 1.4, reach: 1, seat: { y: rackAt(GAP.x) - GAP_DEEP / 2 + 0.08, turn: RACK_TURN } },
    // Over the gold end, a bale is always let go from the same height: here it is when, not how hard.
    { x: TIP.x - 0.82, y0: TIP.y - 0.3, y1: TIP.y + 3.1, reach: 0.9, seat: { y: TIP.y + 1.2, turn: 0 } },
    { x: CATCH, y0: landAt(CATCH) - 0.3, y1: landAt(CATCH) + 2.8, reach: 0.95 },
    { x: DRAIN.x, y0: DRAIN_Y - 1.4, y1: DRAIN_Y + 1.4, reach: 1, seat: { y: DRAIN_Y - BALE_H / 2 + 0.03, turn: 0 } },
  ],
  nest: { x0: -3.7, x1: -1.5, y0: FLOOR + 0.4, y1: FLOOR + 1.9 },
};

export const SCULLERY: LevelDef = lowered(SCULLERY_HERE, STOREY);

/** The mill's wheel, and how far outside its paddles the shelf beside it stops. */
const MILL = { x: 0, y: 27.15, r: 1.75, clear: 0.2 };
/** The end of the shelf he comes in on, up on the wheel's left shoulder; and that shelf, which falls to the right. */
const HEAD = { x: MILL.x - (MILL.r + MILL.clear) * Math.SQRT1_2, y: MILL.y + (MILL.r + MILL.clear) * Math.SQRT1_2 };
const headAt = (x: number): number => HEAD.y + 0.36 * (HEAD.x - x);
/**
 * Nothing he could come to rest on is within a paddle's reach: a paddle that came down on him
 * there would pin him. So the wheel drops him, and what it drops him on is well below it: a
 * bed of straw that falls to the right and stops short of the wall.
 */
const TAIL = { x: 0.85, y: 24.4, end: 2.75 };
const tailAt = (x: number): number => TAIL.y - 0.36 * (x - TAIL.x);
/** The pan the dry wheel lets him down into: a tray from the left wall to the high end of that bed. */
const TRAY = { x0: -4, x1: TAIL.x, y: 23.9 };
/** The bottom floor, which falls to the left, over the hole and on to the nest. */
const BASE = { y: 20.45, fall: 0.36 };
const baseAt = (x: number): number => BASE.y - BASE.fall * (4 - x);
const HOLE = { x: 0.6, w: 1.1 };
const HOLE_WELL = { x0: HOLE.x - PLUG.well / 2, x1: HOLE.x + PLUG.well / 2 };
/** Where the bale under the drop at the right wall goes. */
const MILL_CATCH = 4 - BALE_W / 2 - 0.02;
/** The pan on the sluice lever, up by the cistern. */
const SLUICE = { x: 1.75, y: 29.95, w: 1.3 };
/** How far in between the paddles the end of his shelf is jammed; and the rocket under the shelf, with its pan on the wall below. */
const WEDGE = { x1: HEAD.x + 0.42, rocket: -3.05, pan: { x: -3.15, y: 26.7, w: 1.5 } };

/**
 * The third screen, written as if it stood where the first does. He comes in through the hatch
 * at the top left and rolls on to a water wheel. The wheel is dry, and a dry wheel gives under
 * him and lets him down into a pan: a bale on the sluice lever lets the water in, and then it
 * carries him over the top and drops him on a bed of straw. While it does there is time to
 * get ready for what comes after: the long drop at the right wall, and the hole in the bottom
 * floor. But the end of the shelf he comes in on is jammed in the wheel, and with it there the
 * wheel will not turn for the water: it holds him, and he sits in it until the rocket lashed
 * under the shelf has taken the shelf away. Four things to do and five bales: one to spare.
 */
const MILL_HERE: LevelDef = {
  key: "mill",
  name: "The Mill",
  ends: "roost",
  hatch: true,
  left: -4,
  right: 4,
  top: 31,
  bottom: 13,
  start: { x: -3.5, y: 30.2 },
  // A backward spin: he dithers under the hatch for a moment before the shelf takes him.
  shove: 3,
  bales: 5,
  spare: 1,
  blocks: [
    box(-4.8, 12.6, -4, 31.4, "wall"),
    box(4, 12.6, 4.8, 31.4, "wall"),
    box(-4, 13.4, 4, FLOOR, "stone"),

    // The shelf under the hatch is the wheel's: it is what jams it, and it goes with the rocket.
    // The tray the dry wheel lets him down into.
    box(TRAY.x0, TRAY.y - 0.2, TRAY.x1, TRAY.y, "iron"),
    box(TRAY.x1 - 0.2, TRAY.y, TRAY.x1, TAIL.y - 0.3, "iron"),
    // A splash board hung beside the wheel: now and then a paddle carries him clean over the
    // top, and without it he would clear the straw as well.
    box(2.45, 25.6, 2.6, 29.2, "board"),
    // The bed of straw the wheel drops him on, and the board it lies on.
    slab(TAIL.x - 0.2, tailAt(TAIL.x - 0.2), TAIL.end, tailAt(TAIL.end), 0.35, "bed", true),
    slab(TAIL.x - 0.2, tailAt(TAIL.x - 0.2) - 0.35, TAIL.end, tailAt(TAIL.end) - 0.35, 0.2, "wood"),

    // The bottom floor with the hole in it, and the flue to the pan.
    slab(HOLE_WELL.x1, baseAt(HOLE_WELL.x1), 4, baseAt(4), 0.5, "stone"),
    slab(HOLE_WELL.x0 - 0.12, baseAt(HOLE_WELL.x0 - 0.12) - PLUG_DEEP, HOLE.x - HOLE.w / 2, baseAt(HOLE.x - HOLE.w / 2) - PLUG_DEEP, 0.4, "stone"),
    slab(HOLE.x + HOLE.w / 2, baseAt(HOLE.x + HOLE.w / 2) - PLUG_DEEP, HOLE_WELL.x1 + 0.12, baseAt(HOLE_WELL.x1 + 0.12) - PLUG_DEEP, 0.4, "stone"),
    slab(-1.9, baseAt(-1.9), HOLE_WELL.x0 - 0.04, baseAt(HOLE_WELL.x0 - 0.04), 0.5, "stone"),
    box(HOLE.x - HOLE.w / 2 - 0.25, FLOOR + 1.9, HOLE.x - HOLE.w / 2, baseAt(HOLE.x) - PLUG_DEEP - 0.7, "iron"),
    box(HOLE.x + HOLE.w / 2, FLOOR + 1.9, HOLE.x + HOLE.w / 2 + 0.25, baseAt(HOLE.x) - PLUG_DEEP - 0.5, "iron"),

    // The nest, bottom left, with straw banked up the wall behind it.
    box(-4, FLOOR, -1.5, FLOOR + 0.5, "nest", true),
    box(-1.5, FLOOR, -1.2, FLOOR + 1, "nest", true),
    box(-4, FLOOR, -3.7, FLOOR + 3.8, "nest", true),
  ],
  seesaws: [],
  doors: [],
  flaps: [],
  tanks: [],
  lifts: [],
  barrels: [],
  mats: [],
  cages: [],
  wheels: [
    {
      x: MILL.x,
      y: MILL.y,
      r: MILL.r,
      drum: 0.5,
      paddles: 6,
      way: 1,
      pan: SLUICE,
      tank: { x0: 2.75, y0: 29.3, x1: 4, y1: 30.55 },
      spout: { x: 0.95, y: 29.3 },
      jam: {
        plank: { x0: -4, y0: headAt(-4), x1: WEDGE.x1, y1: headAt(WEDGE.x1) },
        pan: WEDGE.pan,
        rocket: { x: WEDGE.rocket, y: headAt(WEDGE.rocket) - PLANK_THICK - 0.22 },
      },
    },
  ],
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
  pits: [
    // Anything that comes out of the bottom of the wheel is in the tray.
    { x: (TRAY.x0 + TRAY.x1 - 0.2) / 2, y: MILL.y - MILL.r - 0.05, w: TRAY.x1 - 0.2 - TRAY.x0, pan: TRAY.y + 0.05, hung: true },
    { x: HOLE.x, y: baseAt(HOLE.x) - PLUG_DEEP, w: HOLE.w, pan: FLOOR + 0.7, hung: false },
  ],
  sockets: [
    { x: SLUICE.x, y0: SLUICE.y - 0.65, y1: 31, reach: 2.3, seat: { y: SLUICE.y + BALE_H / 2 + 0.02, turn: 0 } },
    { x: MILL_CATCH, y0: baseAt(MILL_CATCH) - 0.4, y1: baseAt(MILL_CATCH) + 2.8, reach: 0.95 },
    { x: HOLE.x, y0: baseAt(HOLE.x) - 1.2, y1: baseAt(HOLE.x) + 1.4, reach: 1, seat: { y: baseAt(HOLE.x) - PLUG_DEEP / 2 + 0.08, turn: SINK_TURN } },
  ],
  nest: { x0: -3.7, x1: -1.5, y0: FLOOR + 0.4, y1: FLOOR + 1.9 },
};

export const MILLROOM: LevelDef = lowered(MILL_HERE, STOREY * 2);

/** The buttery's revolving door, and how far out its drum comes. */
/** The whole of it hangs a little down from the ceiling, so that the brake over the drum has room for its bale. */
const TURN = { x: -1, y: 25, r: 1.5 };
const DRUM = TURN.r + 0.06 + DOOR_WALL;
/** Half the width of the slot in the top of the drum. */
const SLOT = DRUM * Math.sin((DOOR_SLOT * Math.PI) / 180);
/** The shelf he comes in on, which falls to the right and stops at the slot. */
const LEAD = { x: TURN.x - SLOT - 0.02, y: TURN.y + DRUM + 0.2, fall: 0.6 };
const leadAt = (x: number): number => LEAD.y + LEAD.fall * (LEAD.x - x);
/**
 * The shelf he comes back on, from the right wall down to the other side of the slot. Its lip
 * stands a little proud of the first shelf's, so that coming in fast he does not run on up it.
 */
const BACKWAY = { x: TURN.x + SLOT + 0.02, y: LEAD.y + 0.12, fall: 0.3 };
const backAt = (x: number): number => BACKWAY.y + BACKWAY.fall * (x - BACKWAY.x);
/** The part of it over the see-saw is a flap, hinged to let him up through it. */
const FLAP = { x0: 2.45, x1: 4 };
/** The shelves under the two side doors: each begins at the lip of its shutter and falls away from the drum. */
const SILL = { out: 1.1, y: TURN.y - 1.32, left: 1.7, right: 3.3 };
const sillAt = (out: number): number => SILL.y - 0.36 * (out - SILL.out);
/** The pan on the brake lever, up over the drum. */
const BRAKE = { x: TURN.x + 0.3, y: TURN.y + 4.15, w: 1.5 };
/**
 * The see-saw in the corner under the right-hand shelf: its seat is against the wall. It stands
 * well down from that shelf, so that it can be seen there is room over its gold end for a bale.
 */
const TOSS = { x: 2.6, y: TURN.y - 5.2, seat: 1.25, load: 1.75, tip: 0.31 };
/** How hard it throws: enough to take him from down there up through the flap. */
const TOSS_THROW = Math.sqrt(12.2 * 12.2 + 2 * G * 1.2);

/**
 * The fourth screen, written as if it stood where the first does. He comes in through the hatch
 * at the top left and drops into a revolving door, which begins to turn and carries him round
 * past three shutters: right, bottom, left. A bale on the brake stops it at the next quarter,
 * and the shutter he is against opens. The left one is the way to the roost, and it is barred.
 * The bar is roped to the board outside the right-hand shutter: his weight on that takes it
 * off. So he has to go out on the right first, into the seat of a see-saw in the corner, be
 * thrown back up through a flap on to the shelf that runs down into the top of the door, go
 * round again, and be let out on the left. The bottom is a pan. Three bales, and four to do
 * it with.
 */
const BUTTERY_HERE: LevelDef = {
  key: "buttery",
  name: "The Buttery",
  ends: "roost",
  hatch: true,
  left: -4,
  right: 4,
  top: 31,
  bottom: 13,
  start: { x: -3.5, y: TURN.y + 4.2 },
  shove: 3,
  bales: 5,
  spare: 1,
  blocks: [
    box(-4.8, 12.6, -4, 31.4, "wall"),
    box(4, 12.6, 4.8, 31.4, "wall"),
    box(-4, 13.4, 4, FLOOR, "stone"),

    // The shelf under the hatch, and the one he comes back on, as far as its flap.
    slab(-4, leadAt(-4), LEAD.x, LEAD.y, 0.3, "wood"),
    // Its lip is padded: coming in off the first shelf he runs into it.
    slab(BACKWAY.x, BACKWAY.y, BACKWAY.x + 0.7, backAt(BACKWAY.x + 0.7), 0.3, "bed", true),
    slab(BACKWAY.x + 0.7, backAt(BACKWAY.x + 0.7), FLAP.x0, backAt(FLAP.x0), 0.3, "wood"),
    // The shelves under the side doors. The one on the left is short: beyond it there is nothing.
    slab(TURN.x + SILL.out, sillAt(SILL.out), TURN.x + SILL.right, sillAt(SILL.right), 0.3, "wood"),
    slab(TURN.x - SILL.left, sillAt(SILL.left), TURN.x - SILL.out, sillAt(SILL.out), 0.3, "wood"),
    // The tray under the bottom door.
    box(TURN.x - 1.05, TURN.y - DRUM - 1.05, TURN.x + 1.05, TURN.y - DRUM - 0.85, "iron"),

    // The corner the right-hand shelf drops him into: straw up the wall, and a ledge for the see-saw to stand on.
    box(3.93, TOSS.y + 1.7, 4, TOSS.y + 4.6, "nest", true),
    box(0.45, TOSS.y - 1.2, 4, TOSS.y - 0.75, "stone"),
    box(0.45, TOSS.y - 0.75, 0.7, TOSS.y + 0.75, "stone"),

    // The roost, bottom left. The straw up the wall behind it is thin, and goes all the way up
    // to the shelf he comes off: a bank with a top to it was a ledge, and he could catch it.
    box(-4, FLOOR, -1.5, FLOOR + 0.5, "nest", true),
    box(-1.5, FLOOR, -1.2, FLOOR + 1, "nest", true),
    box(-4, FLOOR, -3.88, TURN.y - 0.6, "nest", true),
  ],
  seesaws: [{ x: TOSS.x, y: TOSS.y, seat: TOSS.seat, load: TOSS.load, side: 1, tip: TOSS.tip, cast: 0.012, throw: TOSS_THROW }],
  wheels: [],
  doors: [
    {
      x: TURN.x,
      y: TURN.y,
      r: TURN.r,
      pan: BRAKE,
      bar: { port: "left", tread: { x0: TURN.x + SILL.out + 0.5, x1: TURN.x + SILL.right, y0: sillAt(SILL.right), y1: sillAt(SILL.out) + 1.3 } },
    },
  ],
  flaps: [{ x0: FLAP.x0, y0: backAt(FLAP.x0), x1: FLAP.x1, y1: backAt(FLAP.x1) }],
  tanks: [],
  lifts: [],
  barrels: [],
  mats: [],
  mines: [{ x: 1.4, y: backAt(1.4), turn: Math.atan(BACKWAY.fall), w: MINE_W }],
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
  pits: [{ x: TURN.x, y: TURN.y - DRUM + 0.05, w: 2.1, pan: TURN.y - DRUM - 0.8, hung: true }],
  cages: [],
  sockets: [
    { x: BRAKE.x, y0: BRAKE.y - 0.7, y1: BRAKE.y + 1.85, reach: 1.25, seat: { y: BRAKE.y + BALE_H / 2 + 0.02, turn: 0 } },
    // The gold end of the see-saw, under the shelf.
    { x: TOSS.x - 0.9, y0: TOSS.y - 0.5, y1: TOSS.y + 2.6, reach: 1, seat: { y: TOSS.y + 0.9 * Math.sin(TOSS.tip) + 0.48, turn: -TOSS.tip } },
  ],
  nest: { x0: -3.7, x1: -1.5, y0: FLOOR + 0.4, y1: FLOOR + 1.9 },
};

export const BUTTERY: LevelDef = lowered(BUTTERY_HERE, STOREY * 3);

/** The house, from the top down. Each room is a game of its own; the roost between two is a waypoint. */
/** The fifth room's shelves: three of them, there and back and there again. */
const RUN = { a: 29.6, b: 26.2, c: 22.8, fall: 0.36 };
const runA = (x: number): number => RUN.a - RUN.fall * (x + 4);
const runB = (x: number): number => RUN.b - RUN.fall * (4 - x);
const runC = (x: number): number => RUN.c - RUN.fall * (x + 4);

/** The cistern: its spout is low in the left wall, with a mouth a bale stood on end just fills. */
const VAT = { x0: -0.3, x1: 1.5, wall: 0.3, floor: 17.9, lip: 18.7, mouth: 1.7, weir: 19.6 };
const VAT_TOP = runC(VAT.x0 - VAT.wall) - 0.08;
/** The padded board hung over the right wall: he comes off the last shelf at a run, and it stops him. */
const BAFFLE = { y0: VAT.weir + 1.45, y1: VAT.weir + 3.6 };
const SPIGOT = { x: -1.5, y: 26.7, w: 1.3 };
const GUTTER = { flat: 0.45, x: -2.3, drop: 0.5 };

/**
 * The fifth screen, written as if it stood where the first does. He comes in through the hatch
 * at the top left and has three shelves to roll down, there and back and there again, and the
 * last of them tips him into a cistern with nothing in it. A bale in the bottom of it breaks
 * his fall, and when the water is let in the bale is a raft: it brings him up to the spout in
 * the left wall, and out of that into a pan, unless a bale is stood in the spout; then it
 * brings him up to the top of the right wall, and he rolls off it and drops on to the roost.
 * But a raft with nobody on it does not wait: let the water in before he is aboard and it is
 * over the wall and gone. And there is a mine in the last of the shelves. Four bales, and five
 * to do it with.
 */
const CISTERN_HERE: LevelDef = {
  key: "cistern",
  name: "The Cistern",
  ends: "roost",
  hatch: true,
  left: -4,
  right: 4,
  top: 31,
  bottom: 13,
  start: { x: -3.5, y: 30.2 },
  shove: 3,
  bales: 5,
  spare: 1,
  blocks: [
    box(-4.8, 12.6, -4, 31.4, "wall"),
    box(4, 12.6, 4.8, 31.4, "wall"),
    box(-4, 13.4, 4, FLOOR, "stone"),

    // Three shelves, with a bed where he comes down on to the second and the third.
    slab(-4, runA(-4), 2.6, runA(2.6), 0.3, "wood"),
    slab(-2.6, runB(-2.6), 2.4, runB(2.4), 0.3, "wood"),
    slab(2.4, runB(2.4), 4, runB(4), 0.3, "bed", true),
    box(3.9, runB(4), 4, runA(2.6) + 0.8, "nest", true),
    slab(-4, runC(-4), -2.6, runC(-2.6), 0.3, "bed", true),
    slab(-2.6, runC(-2.6), VAT.x0 - VAT.wall, runC(VAT.x0 - VAT.wall), 0.3, "wood"),
    box(-4, runC(-4), -3.9, runB(-2.6) + 0.8, "nest", true),

    // The cistern, on its pier: the left wall with the spout in it, and the right, which is lower.
    box(VAT.x0 - VAT.wall, VAT.floor - 0.4, VAT.x1 + VAT.wall, VAT.floor, "stone"),
    box(VAT.x0 - VAT.wall, VAT.floor, VAT.x0, VAT.lip, "stone"),
    box(VAT.x0 - VAT.wall, VAT.lip + VAT.mouth, VAT.x0, VAT_TOP, "stone"),
    box(VAT.x1, VAT.floor, VAT.x1 + VAT.wall, VAT.weir, "stone"),
    box(VAT.x1, BAFFLE.y0, VAT.x1 + VAT.wall, BAFFLE.y1, "nest", true),
    box(0.1, FLOOR, 1.1, VAT.floor - 0.4, "stone"),

    // Out of the spout: a gutter down to the pan on the left.
    box(VAT.x0 - VAT.wall - GUTTER.flat, VAT.lip - 0.3, VAT.x0 - VAT.wall, VAT.lip, "stone"),
    slab(GUTTER.x, VAT.lip - GUTTER.drop, VAT.x0 - VAT.wall - GUTTER.flat, VAT.lip, 0.3, "stone"),
    box(-4, 16.6, -2.1, 16.8, "iron"),

    // Over the right wall: a short board, and then nothing till the nest.
    slab(VAT.x1 + VAT.wall, VAT.weir, 2.6, VAT.weir - 0.3, 0.3, "wood"),
    box(1.9, FLOOR, 4, FLOOR + 0.5, "nest", true),
    box(1.6, FLOOR, 1.9, FLOOR + 1, "nest", true),
    box(3.9, FLOOR, 4, FLOOR + 6.4, "nest", true),
  ],
  seesaws: [],
  wheels: [],
  doors: [],
  flaps: [],
  tanks: [
    {
      x0: VAT.x0,
      x1: VAT.x1,
      floor: VAT.floor,
      spout: { side: -1, lip: VAT.lip, top: VAT.lip + VAT.mouth },
      weir: VAT.weir,
      pan: SPIGOT,
      tap: { x: 0.95, y: 23.1 },
    },
  ],
  lifts: [],
  barrels: [],
  mats: [],
  mines: [{ x: -1.6, y: runC(-1.6), turn: -Math.atan(RUN.fall), w: MINE_W }],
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
  pits: [{ x: -3.1, y: VAT.lip - GUTTER.drop, w: 1.8, pan: 16.85, hung: true }],
  cages: [],
  sockets: [
    { x: SPIGOT.x, y0: SPIGOT.y - 0.65, y1: SPIGOT.y + 1.6, reach: 1.3, seat: { y: SPIGOT.y + BALE_H / 2 + 0.02, turn: 0 } },
    // In the cistern a bale goes in the middle, whatever is in there already.
    { x: (VAT.x0 + VAT.x1) / 2, y0: VAT.floor - 0.2, y1: VAT_TOP, reach: (VAT.x1 - VAT.x0) / 2 },
    // And in the mouth of the spout it stands on end.
    { x: VAT.x0 - 0.3, y0: VAT.lip - 0.5, y1: VAT.lip + VAT.mouth + 0.3, reach: 0.9, seat: { y: VAT.lip + BALE_W / 2 + 0.03, turn: Math.PI / 2 } },
  ],
  nest: { x0: 1.9, x1: 3.9, y0: FLOOR + 0.4, y1: FLOOR + 1.9 },
};

export const CISTERN: LevelDef = lowered(CISTERN_HERE, STOREY * 4);

/** The servery's dumbwaiter: where its car stands, and how high the way over its roof is with the car at the first landing. */
const HOIST = { x: 0, half: 0.8, floor: 17, storey: 2.5, tall: 1.9, head: 27.1 };
const SHAFT = HOIST.half + 0.02;
const OVER = HOIST.floor + HOIST.storey + HOIST.tall;
const FIRST = HOIST.floor + HOIST.storey;
/** The shelf that brings him to the shaft, on the left, and the one that brings him back to it lower down, on the right. */
const toShaft = (x: number): number => OVER + 0.1 + 0.36 * (-SHAFT - x);
const backToShaft = (x: number): number => HOIST.floor + 0.1 + 0.36 * (x - SHAFT);

/**
 * The sixth screen, written as if it stood where the first does. A dumbwaiter stands in the
 * middle of it, hung against a gold pan: every bale on the pan hauls the car up a landing,
 * and every bale on the car's roof takes it down one. He comes in at the top right, and the
 * long shelf brings him round to the left of the shaft at the height of the car's roof when
 * the car is one landing up: so it has to be hauled up one, to be his bridge. On the far side
 * he comes down to the bottom landing, where there is a gate that is shut unless the car is
 * there: so it has to be brought down again to fetch him. And the way out is from the first
 * landing, on the left: so, once he is in it, up it goes again. Three bales, and four to do
 * it with.
 */
const SERVERY_HERE: LevelDef = {
  key: "servery",
  name: "The Servery",
  ends: "roost",
  hatch: true,
  left: -4,
  right: 4,
  top: 31,
  bottom: 13,
  start: { x: 3.5, y: 30.2 },
  shove: -3,
  bales: 4,
  spare: 1,
  blocks: [
    box(-4.8, 12.6, -4, 31.4, "wall"),
    box(4, 12.6, 4.8, 31.4, "wall"),
    box(-4, 13.4, 4, FLOOR, "stone"),

    // The long shelf under the hatch, right across the room over the head of the shaft.
    slab(-2.6, 29.6 - 0.36 * 6.6, 4, 29.6, 0.3, "wood"),
    box(-4, toShaft(-4) - 0.2, -3.9, 28.4, "nest", true),
    // Where he comes down from it: a bed, and a shelf to the shaft at the height of the car's roof.
    slab(-4, toShaft(-4), -2, toShaft(-2), 0.3, "bed", true),
    slab(-2, toShaft(-2), -SHAFT, toShaft(-SHAFT), 0.3, "wood"),

    // Off the roof on the far side, and down to the bottom landing.
    slab(SHAFT, OVER - 0.1, 2.7, OVER - 0.1 - 0.36 * (2.7 - SHAFT), 0.3, "wood"),
    box(3.9, backToShaft(4) - 0.2, 4, OVER + 0.2, "nest", true),
    slab(SHAFT, backToShaft(SHAFT), 2.4, backToShaft(2.4), 0.3, "wood"),
    slab(2.4, backToShaft(2.4), 4, backToShaft(4), 0.3, "bed", true),

    // Out of the car at the first landing, on the left, and off the end of that into the roost.
    slab(-2.7, FIRST - 0.1 - 0.36 * (2.7 - SHAFT), -SHAFT, FIRST - 0.1, 0.3, "wood"),
    box(-0.98, FLOOR, 0.98, HOIST.floor - 0.35, "stone"),
    box(-4, FLOOR, -1.9, FLOOR + 0.5, "nest", true),
    box(-1.9, FLOOR, -1.6, FLOOR + 1, "nest", true),
    box(-4, FLOOR, -3.9, FLOOR + 5.2, "nest", true),
  ],
  seesaws: [],
  wheels: [],
  doors: [],
  flaps: [],
  tanks: [],
  lifts: [
    {
      x: HOIST.x,
      half: HOIST.half,
      floor: HOIST.floor,
      storey: HOIST.storey,
      floors: 2,
      tall: HOIST.tall,
      side: -1,
      head: HOIST.head,
      openings: [
        { side: -1, y0: FIRST - 0.1, y1: FIRST + 1.6 },
        { side: -1, y0: OVER + 0.1, y1: OVER + 1.85 },
        { side: 1, y0: HOIST.floor + 0.1, y1: HOIST.floor + 1.8 },
        { side: 1, y0: OVER - 0.1, y1: OVER + 1.8 },
      ],
      gates: [
        { side: 1, floor: 0 },
        { side: -1, floor: 1 },
      ],
      pan: { x: 2.9, y: 25.6, w: 1.6, step: 0.9 },
    },
  ],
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
  nest: { x0: -3.9, x1: -1.9, y0: FLOOR + 0.4, y1: FLOOR + 1.9 },
};

export const SERVERY: LevelDef = lowered(SERVERY_HERE, STOREY * 5);

/** The cellar's barrel run: its height at the right wall, and its fall to the left. */
const RUNWAY = { y: 24.6, fall: 0.3 };
const runwayAt = (x: number): number => RUNWAY.y - RUNWAY.fall * (4 - x);
const RUNWAY_TURN = Math.atan(RUNWAY.fall);
/** The gap in it, with the bucket under; where the run ends; and the skid along the floor below. */
const GAPE = { x0: -0.9, x1: 0.9, deep: 1.75 };
const RUN_END = -2.1;
const SKID = { y: 17.65, fall: 0.3, end: -0.55 };
const skidAt = (x: number): number => SKID.y - SKID.fall * (x + 4);
/** The pit at the foot of the skid, with the Queen's last pan in the bottom of it: just big enough for a barrel. */
const VAULT = { x: 0.4, w: 1.76, pan: 14.95 };
const CASK = { r: 0.85, at: 3.35 };
const UNDER_RUN = -2.75;

/**
 * The seventh screen, written as if it stood where the first does. A barrel stands chocked at
 * the top of its run, and he comes down on the run in front of it. Half way down there is a
 * gap with rails over it: the barrel goes over on the rails, and he goes down between them
 * into a bucket. That is where he has to be when the barrel is let go: it passes over his
 * head, and on the far side of the gap it rolls over a treadle that throws the bucket up, and
 * him out of it, on to the run behind the barrel. The barrel goes off the end, down to the
 * floor, through the crates that are in his way and into the pit, which it stops. He follows
 * it down, and wants a bale under him when he comes off the end: but not before the barrel
 * has been by, or it is flattened. Two bales, and three to do it with.
 */
const CELLAR_HERE: LevelDef = {
  key: "cellar",
  name: "The Cellar",
  ends: "roost",
  hatch: true,
  left: -4,
  right: 4,
  top: 31,
  bottom: 13,
  start: { x: -3.5, y: 30.2 },
  shove: 3,
  bales: 3,
  spare: 1,
  blocks: [
    box(-4.8, 12.6, -4, 31.4, "wall"),
    box(4, 12.6, 4.8, 31.4, "wall"),
    box(-4, 13.4, 4, FLOOR, "stone"),

    // The shelf under the hatch, and the padded board that stops him at the end of it.
    slab(-4, 29.6, 0.7, 29.6 - 0.36 * 4.7, 0.3, "wood"),
    box(2, 26.4, 2.3, 28.8, "nest", true),

    // The run: the rack the barrel stands on, the bed he comes down on, and beyond the gap a feather bed.
    slab(2.2, runwayAt(2.2), 4, runwayAt(4), 0.3, "wood"),
    slab(GAPE.x1, runwayAt(GAPE.x1), 2.2, runwayAt(2.2), 0.3, "bed", true),
    slab(RUN_END, runwayAt(RUN_END), GAPE.x0, runwayAt(GAPE.x0), 0.3, "bed", true),
    // The bucket under the gap.
    box(GAPE.x0 + 0.1, runwayAt(0) - GAPE.deep - 0.2, GAPE.x1 - 0.1, runwayAt(0) - GAPE.deep, "nest", true),
    box(GAPE.x0 - 0.05, runwayAt(0) - GAPE.deep - 0.2, GAPE.x0 + 0.1, runwayAt(0) - GAPE.deep + 0.75, "nest", true),
    box(GAPE.x1 - 0.1, runwayAt(0) - GAPE.deep - 0.2, GAPE.x1 + 0.05, runwayAt(0) - GAPE.deep + 0.95, "nest", true),

    // The skid along the floor, on its plinth; the pit, with its tray; and the far side of the pit.
    box(-4, FLOOR, SKID.end, 16.2, "stone"),
    box(-4, 16.2, -2.4, 16.7, "stone"),
    slab(-4, skidAt(-4), SKID.end, skidAt(SKID.end), 0.45, "wood"),
    box(VAULT.x - VAULT.w / 2, VAULT.pan - 0.2, VAULT.x + VAULT.w / 2, VAULT.pan, "iron"),
    box(VAULT.x + VAULT.w / 2, FLOOR, VAULT.x + VAULT.w / 2 + 0.6, skidAt(SKID.end), "stone"),

    // The roost, bottom right.
    box(VAULT.x + VAULT.w / 2 + 0.6, FLOOR, 4, FLOOR + 0.5, "nest", true),
    box(3.9, FLOOR, 4, FLOOR + 4.6, "nest", true),
  ],
  seesaws: [],
  wheels: [],
  doors: [],
  flaps: [],
  tanks: [],
  lifts: [],
  barrels: [
    {
      x: CASK.at - CASK.r * Math.sin(RUNWAY_TURN),
      y: runwayAt(CASK.at) + CASK.r * Math.cos(RUNWAY_TURN),
      r: CASK.r,
      pan: { x: 3.15, y: 28.2, w: 1.5 },
      rails: { x0: GAPE.x0, y0: runwayAt(GAPE.x0), x1: GAPE.x1, y1: runwayAt(GAPE.x1) },
      bucket: { x0: GAPE.x0 + 0.1, x1: GAPE.x1 - 0.1, y0: runwayAt(0) - GAPE.deep, y1: runwayAt(0) - GAPE.deep + 1.2 },
      tread: { x0: -1.6, x1: -1.1 },
      toss: { x: -1, y: 7.5 },
      crates: { x0: -1.6, x1: -1.1, y0: skidAt(-1.35) - 0.1, y1: skidAt(-1.35) + 1.8 },
      pit: { x: VAULT.x, y: skidAt(SKID.end), w: VAULT.w },
    },
  ],
  mats: [{ x0: RUN_END, y0: runwayAt(RUN_END), x1: GAPE.x0, y1: runwayAt(GAPE.x0), crawl: 0.3 }],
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
  pits: [{ x: VAULT.x, y: skidAt(SKID.end), w: VAULT.w, pan: VAULT.pan, hung: true }],
  cages: [],
  sockets: [
    { x: 3.15, y0: 27.5, y1: 30.2, reach: 1.2, seat: { y: 28.2 + BALE_H / 2 + 0.02, turn: 0 } },
    // Under the end of the run, on the skid.
    { x: UNDER_RUN, y0: skidAt(UNDER_RUN) - 1.2, y1: skidAt(UNDER_RUN) + 3.5, reach: 1.25, seat: { y: skidAt(UNDER_RUN) + BALE_H / 2 + 0.05, turn: -Math.atan(SKID.fall) } },
  ],
  nest: { x0: VAULT.x + VAULT.w / 2 + 0.6, x1: 3.9, y0: FLOOR + 0.4, y1: FLOOR + 1.9 },
};

export const CELLAR: LevelDef = lowered(CELLAR_HERE, STOREY * 6);

/** The bakehouse's top shelf: its height at the right wall, and its fall to the left. */
const BAKE = { y: 29.6, fall: 0.36 };
const bakeAt = (x: number): number => BAKE.y - BAKE.fall * (4 - x);
const BAKE_TURN = Math.atan(BAKE.fall);
/** A tray of embers in a shelf that falls to the left: as long as a bale lying along the slope, and as deep as one. */
const TRAY_W = BALE_W * Math.cos(BAKE_TURN) + 0.12;
const TRAY_DEEP = BALE_H / Math.cos(BAKE_TURN);
const EMBER = { x: -0.6 };
/** The bed he comes down on, on the left, and the feather bed that takes him on to the kettle's lid. */
const proveAt = (x: number): number => 25.3 - 0.36 * (x + 4);
/** The kettle: the middle of its lid, how wide that is, and the floor of the fire-box under it. */
const KETTLE = { x: -0.2, y: 23.75, w: 1.3, fire: 21.45 };
/** The hob he is thrown on to, on the right: its height at the right wall, and its fall to the left; and the tray in it. */
const HOB = { y: 21, fall: 0.36 };
const hobAt = (x: number): number => HOB.y - HOB.fall * (4 - x);
const GRILL = { x: 0.9 };

/**
 * The eighth screen, written as if it stood where the first does. Straw burns. There is a
 * tray of embers in the shelf under the hatch: a bale in it is a floor for four seconds, and
 * then it is ash. The shelf takes him round to a feather bed and on to the lid of a kettle,
 * where he stops. A bale in the fire-box under it brings it to the boil, and two seconds
 * later the lid goes, and he with it, across to the hob on the right. That has a tray of
 * embers in it as well, and he is across the room from it for longer than a bale burns: so
 * that one is thrown while he is in the air, not before. Three bales, and four to do it with.
 */
const BAKEHOUSE_HERE: LevelDef = {
  key: "bakehouse",
  name: "The Bakehouse",
  ends: "roost",
  hatch: true,
  left: -4,
  right: 4,
  top: 31,
  bottom: 13,
  start: { x: 3.5, y: 30.2 },
  shove: -3,
  bales: 4,
  spare: 1,
  blocks: [
    box(-4.8, 12.6, -4, 31.4, "wall"),
    box(4, 12.6, 4.8, 31.4, "wall"),
    box(-4, 13.4, 4, FLOOR, "stone"),

    // The shelf under the hatch, with the tray in it; and straw on the wall where he comes off the end.
    slab(EMBER.x + TRAY_W / 2, bakeAt(EMBER.x + TRAY_W / 2), 4, BAKE.y, 0.5, "wood"),
    slab(EMBER.x - TRAY_W / 2 - 0.12, bakeAt(EMBER.x - TRAY_W / 2 - 0.12) - TRAY_DEEP, EMBER.x + TRAY_W / 2 + 0.12, bakeAt(EMBER.x + TRAY_W / 2 + 0.12) - TRAY_DEEP, 0.3, "iron"),
    slab(-2.6, bakeAt(-2.6), EMBER.x - TRAY_W / 2, bakeAt(EMBER.x - TRAY_W / 2), 0.5, "wood"),
    box(-4, 24.6, -3.8, 28, "nest", true),

    // The bed he comes down on, and the feather bed that brings him to the kettle at a crawl.
    slab(-4, proveAt(-4), KETTLE.x - KETTLE.w / 2 - 0.1, proveAt(KETTLE.x - KETTLE.w / 2 - 0.1), 0.3, "bed", true),
    // The kettle, and the fire-box under it: the machine draws these.
    box(KETTLE.x - 0.75, KETTLE.fire + 0.75, KETTLE.x + 0.75, KETTLE.y - 0.12, "bare"),
    box(KETTLE.x - 1.08, KETTLE.fire - 0.25, KETTLE.x + 1.08, KETTLE.fire, "bare"),
    box(KETTLE.x - 1.08, KETTLE.fire, KETTLE.x - 0.88, KETTLE.fire + 0.75, "bare"),
    box(KETTLE.x + 0.88, KETTLE.fire, KETTLE.x + 1.08, KETTLE.fire + 0.75, "bare"),

    // The hob: a bed where he comes down, straw up the wall behind it, and the tray.
    slab(2.1, hobAt(2.1) + 0.4, 4, hobAt(4) + 0.4, 0.4, "bed", true),
    box(3.8, hobAt(4) + 0.4, 4, 25.4, "nest", true),
    slab(GRILL.x + TRAY_W / 2, hobAt(GRILL.x + TRAY_W / 2), 4, HOB.y, 0.5, "stone"),
    slab(GRILL.x - TRAY_W / 2 - 0.12, hobAt(GRILL.x - TRAY_W / 2 - 0.12) - TRAY_DEEP, GRILL.x + TRAY_W / 2 + 0.12, hobAt(GRILL.x + TRAY_W / 2 + 0.12) - TRAY_DEEP, 0.3, "iron"),
    slab(-1.4, hobAt(-1.4), GRILL.x - TRAY_W / 2, hobAt(GRILL.x - TRAY_W / 2), 0.5, "stone"),

    // The roost, bottom left.
    box(-4, FLOOR, -1.9, FLOOR + 0.5, "nest", true),
    box(-1.9, FLOOR, -1.6, FLOOR + 1, "nest", true),
    box(-4, FLOOR, -3.9, FLOOR + 5.6, "nest", true),
  ],
  seesaws: [],
  wheels: [],
  doors: [],
  flaps: [],
  tanks: [],
  lifts: [],
  barrels: [],
  mats: [{ x0: -2.5, y0: proveAt(-2.5), x1: KETTLE.x - KETTLE.w / 2 - 0.1, y1: proveAt(KETTLE.x - KETTLE.w / 2 - 0.1), crawl: 0.9 }],
  mines: [],
  hearths: [
    { x: EMBER.x, y: bakeAt(EMBER.x) - TRAY_DEEP, turn: BAKE_TURN, w: TRAY_W },
    { x: KETTLE.x, y: KETTLE.fire, turn: 0, w: 1.76 },
    { x: GRILL.x, y: hobAt(GRILL.x) - TRAY_DEEP, turn: BAKE_TURN, w: TRAY_W },
  ],
  kettles: [{ x: KETTLE.x, y: KETTLE.y, w: KETTLE.w, hearth: 1, toss: { x: 2.13, y: 6.5 } }],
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
  sockets: [
    { x: EMBER.x, y0: bakeAt(EMBER.x) - 1.2, y1: bakeAt(EMBER.x) + 1.6, reach: 1.1, seat: { y: bakeAt(EMBER.x) - TRAY_DEEP / 2 + 0.08, turn: BAKE_TURN } },
    // Anywhere on the kettle is a bale for its fire.
    { x: KETTLE.x, y0: KETTLE.fire - 0.6, y1: KETTLE.y + 0.2, reach: 1.2, seat: { y: KETTLE.fire + BALE_H / 2 + 0.04, turn: 0 } },
    { x: GRILL.x, y0: hobAt(GRILL.x) - 1.2, y1: hobAt(GRILL.x) + 1.6, reach: 1.1, seat: { y: hobAt(GRILL.x) - TRAY_DEEP / 2 + 0.08, turn: BAKE_TURN } },
  ],
  nest: { x0: -3.9, x1: -1.9, y0: FLOOR + 0.4, y1: FLOOR + 1.9 },
};

export const BAKEHOUSE: LevelDef = lowered(BAKEHOUSE_HERE, STOREY * 7);

/**
 * The pastry's three jellies, top to bottom. The low side of each hangs over the next, so that
 * one a bale has stopped only lets him down on to the one below; and between them they are a
 * roof over the nest, which nothing comes to by falling.
 */
const JELLY_W = 1.5;
const JELLY_LEAN = 0.26;
const JELLIES = [
  { x: -1.1, y: 26.4, lean: 1 },
  { x: -2.6, y: 23.6, lean: -1 },
  { x: -0.9, y: 20.4, lean: -1 },
] as const;
/** The pie beside the last of them; and the stove beyond the pie, with the pan let into the top of it. */
const PIE = { x: 0.8, y: 19.1, w: 1.5, deep: 0.7 };
const RANGE = { top: 16.9, pit: 2.7, w: 1.3, pan: 15.6 };
/** How a jelly throws: from the middle of one to the middle of the next, in this many seconds. */
function lob(from: { x: number; y: number }, to: { x: number; y: number }, time: number): { x: number; y: number } {
  return { x: (to.x - from.x) / time, y: (to.y - from.y + 0.5 * G * time * time) / time };
}

/**
 * The ninth screen, written as if it stood where the first does. Three jellies stand one below
 * another, and each throws whatever comes down on it to the next: the last throws him clean
 * over a pie and into the Queen's pan. A bale sinks into a jelly and stops it. Stop the first
 * or the second and he only rolls off it on to the next; stop the last and he rolls off it on
 * to the crust of the pie. A bale on the gold pan opens the pie, and the four and twenty
 * blackbirds that come out of it carry him back over the jelly to the roost. Open it
 * before he is on it and they go without him. Two bales, and three to do it with.
 */
const PASTRY_HERE: LevelDef = {
  key: "pastry",
  name: "The Pastry",
  ends: "roost",
  hatch: true,
  left: -4,
  right: 4,
  top: 31,
  bottom: 13,
  start: { x: -3.5, y: 30.2 },
  shove: 3,
  bales: 3,
  spare: 1,
  blocks: [
    box(-4.8, 12.6, -4, 31.4, "wall"),
    box(4, 12.6, 4.8, 31.4, "wall"),
    box(-4, 13.4, 4, FLOOR, "stone"),

    // The shelf under the hatch, and the padded board that drops him on the first jelly.
    slab(-4, 29.6, -2.3, 29.6 - 0.36 * 1.7, 0.3, "wood"),
    box(-0.5, 27.5, -0.2, 29.7, "nest", true),

    // The pie's dish, on its stand.
    box(PIE.x - PIE.w / 2 - 0.15, PIE.y - PIE.deep - 0.2, PIE.x + PIE.w / 2 + 0.15, PIE.y - PIE.deep, "bare"),
    box(PIE.x - PIE.w / 2 - 0.15, PIE.y - PIE.deep, PIE.x - PIE.w / 2, PIE.y + 0.1, "bare", true),
    box(PIE.x + PIE.w / 2, PIE.y - PIE.deep, PIE.x + PIE.w / 2 + 0.15, PIE.y + 0.35, "bare", true),
    box(PIE.x - 0.45, FLOOR, PIE.x + 0.45, PIE.y - PIE.deep - 0.2, "stone"),

    // The stove beyond it, with the pan in it.
    box(PIE.x + 0.45, FLOOR, RANGE.pit - RANGE.w / 2, RANGE.top, "stone"),
    box(RANGE.pit + RANGE.w / 2, FLOOR, 4, RANGE.top, "stone"),

    // The roost, bottom left, and the post that is its other side.
    box(-4, FLOOR, -2.05, FLOOR + 0.5, "nest", true),
    box(-2.05, FLOOR, -1.75, 16.9, "stone"),
    box(-4, FLOOR, -3.9, FLOOR + 4.6, "nest", true),
  ],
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
  jellies: JELLIES.map((jelly, index) => {
    const next = JELLIES[index + 1];
    const from = { x: jelly.x, y: jelly.y + 0.6 };
    return {
      x: jelly.x,
      y: jelly.y,
      w: JELLY_W,
      turn: jelly.lean * JELLY_LEAN,
      toss: next ? lob(from, { x: next.x, y: next.y + 0.6 }, 1.1) : lob(from, { x: RANGE.pit - 0.15, y: RANGE.top + 0.4 }, 1.6),
    };
  }),
  pies: [
    {
      x: PIE.x,
      y: PIE.y,
      w: PIE.w,
      deep: PIE.deep,
      pan: { x: 3.1, y: 23.5, w: 1.5 },
      // Up over the last jelly, under the one above it, and down beyond into the nest.
      way: [
        { x: -0.9, y: 21.85 },
        { x: -2.3, y: 21.5 },
        { x: -2.95, y: 19.3 },
        { x: -2.95, y: 17.2 },
      ],
    },
  ],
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
  pits: [{ x: RANGE.pit, y: RANGE.top, w: RANGE.w, pan: RANGE.pan, hung: false }],
  cages: [],
  sockets: [
    ...JELLIES.map((jelly) => ({
      x: jelly.x - Math.sin(jelly.lean * JELLY_LEAN) * (BALE_H / 2 + 0.05),
      y0: jelly.y - 0.9,
      y1: jelly.y + 1.5,
      reach: 1,
      seat: { y: jelly.y + Math.cos(JELLY_LEAN) * (BALE_H / 2 + 0.05), turn: jelly.lean * JELLY_LEAN },
    })),
    { x: 3.1, y0: 22.9, y1: 25.7, reach: 1.1, seat: { y: 23.5 + BALE_H / 2 + 0.02, turn: 0 } },
  ],
  nest: { x0: -3.9, x1: -2.05, y0: FLOOR + 0.4, y1: FLOOR + 1.9 },
};

export const PASTRY: LevelDef = lowered(PASTRY_HERE, STOREY * 8);

/** The pantry's top shelf, which falls to the right and stops short of the wall: the first glove is under the end of it. */
const pantryAt = (x: number): number => 29.6 - 0.36 * (x + 4);
const PANTRY_END = 2;
/** The ledge the first glove throws him to, which falls to the left and stops short of the other wall: the second glove is under the end of that. */
const LEDGE = { x0: -2, x1: 1.2, y: 23.4 };
const ledgeAt = (x: number): number => LEDGE.y - 0.36 * (LEDGE.x1 - x);
/** A glove's box on its wall: how far out its face is; and how far below the end of its shelf the glove is. */
const FIST = { deep: 0.7, under: 1.65 };
const RIGHT_FIST = { x: 4 - FIST.deep, y: pantryAt(PANTRY_END) + 0.45 - FIST.under };
const LEFT_FIST = { x: -4 + FIST.deep, y: ledgeAt(LEDGE.x0) + 0.45 - FIST.under };
/**
 * The griddle the second glove puts him on, hung on the right wall; it is also what is under the
 * first glove. It reaches from the wall to the trap, so there is no way down to the roost but
 * along the floor: knocked out of the air, he is on the griddle or in the trap.
 */
const SKILLET = { x: 2.6, w: 2.6, pan: 19 };
/** The floor under the ledge, which falls to the right: a bed, the egg trap let into it, and the roost beyond. */
const pantryFloorAt = (x: number): number => 17.4 - 0.36 * (x + 4);
const DECOY = { x0: -0.6, x1: 1.2, floor: 14.8 };
const ROOST_X = 2;

/**
 * The tenth screen, written as if it stood where the first does. Two boxing gloves on springs,
 * each under the end of a shelf: whatever comes down in front of one is punched, and then the
 * glove is four seconds winding itself back. The first puts him on a ledge across the room,
 * which is where he has to go. The second would put him in the Queen's pan: a bale let fall in
 * front of it takes the punch for him, and he drops past it while it winds. Below is a nest
 * with a hen in it, and the hen is painted wood: it is an egg trap, and the bar comes over on
 * whatever sits in it. A bale will do for that as well, and then the bar is his bridge to the
 * roost. Two bales, and three to do it with.
 */
const PANTRY_HERE: LevelDef = {
  key: "pantry",
  name: "The Pantry",
  ends: "roost",
  hatch: true,
  left: -4,
  right: 4,
  top: 31,
  bottom: 13,
  start: { x: -3.5, y: 30.2 },
  shove: 3,
  bales: 3,
  spare: 1,
  blocks: [
    box(-4.8, 12.6, -4, 31.4, "wall"),
    box(4, 12.6, 4.8, 31.4, "wall"),
    box(-4, 13.4, 4, FLOOR, "stone"),

    // The shelf under the hatch, and the first glove's box on the wall beyond the end of it.
    slab(-4, 29.6, PANTRY_END, pantryAt(PANTRY_END), 0.3, "wood"),
    box(RIGHT_FIST.x, RIGHT_FIST.y - 0.6, 4, RIGHT_FIST.y + 0.6, "bare", true),

    // The ledge: a bed where he comes down, and board to the end of it; and the second glove's box.
    slab(-0.4, ledgeAt(-0.4), LEDGE.x1, LEDGE.y, 0.3, "bed", true),
    slab(LEDGE.x0, ledgeAt(LEDGE.x0), -0.4, ledgeAt(-0.4), 0.3, "wood"),
    box(-4, LEFT_FIST.y - 0.6, LEFT_FIST.x, LEFT_FIST.y + 0.6, "bare", true),

    // The floor: a bed under the second glove, the trap's nest let into it, and the board beyond.
    slab(-4, 17.4, DECOY.x0, pantryFloorAt(DECOY.x0), 0.3, "bed", true),
    box(DECOY.x0 - 0.15, FLOOR, DECOY.x0, pantryFloorAt(DECOY.x0) - 0.05, "nest", true),
    box(DECOY.x0 - 0.15, FLOOR, DECOY.x1 + 0.15, DECOY.floor, "nest", true),
    box(DECOY.x1, DECOY.floor, DECOY.x1 + 0.15, pantryFloorAt(DECOY.x1), "nest", true),
    slab(DECOY.x1, pantryFloorAt(DECOY.x1), ROOST_X, pantryFloorAt(ROOST_X), 0.3, "wood"),
    box(ROOST_X - 0.3, FLOOR, ROOST_X, pantryFloorAt(ROOST_X) - 0.25, "stone"),

    // The roost, bottom right.
    box(ROOST_X, FLOOR, 4, FLOOR + 0.5, "nest", true),
    box(3.9, FLOOR, 4, FLOOR + 3.4, "nest", true),
  ],
  seesaws: [],
  wheels: [],
  doors: [],
  flaps: [],
  tanks: [],
  lifts: [],
  barrels: [],
  // He comes to the end of each shelf at a crawl, and drops off it in front of a glove; and into the trap the same way.
  mats: [
    { x0: 0.8, y0: pantryAt(0.8), x1: PANTRY_END, y1: pantryAt(PANTRY_END), crawl: 0.8 },
    { x0: -0.8, y0: ledgeAt(-0.8), x1: LEDGE.x0, y1: ledgeAt(LEDGE.x0), crawl: 0.8 },
    { x0: -1.8, y0: pantryFloorAt(-1.8), x1: DECOY.x0, y1: pantryFloorAt(DECOY.x0), crawl: 0.8 },
  ],
  mines: [],
  hearths: [],
  kettles: [],
  jellies: [],
  pies: [],
  gloves: [
    {
      x: RIGHT_FIST.x,
      y: RIGHT_FIST.y,
      side: -1,
      near: 0.2,
      far: 1.5,
      from: { x: RIGHT_FIST.x - 0.7, y: RIGHT_FIST.y },
      toss: lob({ x: RIGHT_FIST.x - 0.7, y: RIGHT_FIST.y }, { x: 0.3, y: ledgeAt(0.3) + 0.55 }, 1),
    },
    {
      x: LEFT_FIST.x,
      y: LEFT_FIST.y,
      side: 1,
      near: 0.2,
      far: 1.5,
      from: { x: LEFT_FIST.x + 0.7, y: LEFT_FIST.y },
      toss: lob({ x: LEFT_FIST.x + 0.7, y: LEFT_FIST.y }, { x: SKILLET.x, y: SKILLET.pan + 0.4 }, 0.9),
    },
  ],
  traps: [{ x0: DECOY.x0, x1: DECOY.x1, floor: DECOY.floor, y0: pantryFloorAt(DECOY.x0), y1: pantryFloorAt(DECOY.x1) }],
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
  pits: [{ x: SKILLET.x, y: SKILLET.pan + 1.6, w: SKILLET.w, pan: SKILLET.pan, hung: true }],
  cages: [],
  sockets: [
    // A tap at a glove is a bale let fall in front of it.
    { x: RIGHT_FIST.x - 0.9, y0: RIGHT_FIST.y - 0.9, y1: RIGHT_FIST.y + 1, reach: 1.1, seat: { y: RIGHT_FIST.y, turn: 0 } },
    { x: LEFT_FIST.x + 0.9, y0: LEFT_FIST.y - 0.9, y1: LEFT_FIST.y + 1, reach: 1.1, seat: { y: LEFT_FIST.y, turn: 0 } },
    { x: (DECOY.x0 + DECOY.x1) / 2, y0: DECOY.floor - 0.3, y1: pantryFloorAt(DECOY.x0) + 1.2, reach: 1.1, seat: { y: DECOY.floor + BALE_H / 2 + 0.03, turn: 0 } },
  ],
  nest: { x0: ROOST_X, x1: 3.9, y0: FLOOR + 0.4, y1: FLOOR + 1.9 },
};

export const PANTRY: LevelDef = lowered(PANTRY_HERE, STOREY * 9);

/**
 * A gap in a shelf with a pan hung under it, cut so that a bale lies in it flush: the blocks
 * each side of it, the pan, and the place for the bale. `at` is the shelf's top face and
 * `slope` how it rises to the right; he comes to it from the high side. The shelf itself
 * stops at `high` on that side, and starts again at `low` on the other.
 */
export function breach(at: (x: number) => number, slope: number, x: number, w = 1.1, hang = 1.1): { blocks: Block[]; pit: PitDef; socket: SocketDef; high: number; low: number } {
  const turn = Math.atan(slope);
  const well = BALE_W * Math.cos(turn) + 0.12;
  const deep = BALE_H / Math.cos(turn);
  const x0 = x - well / 2;
  const x1 = x + well / 2;
  /** The low side is the left if it rises to the right. */
  const left = slope > 0;
  return {
    blocks: [
      slab(x0 - 0.12, at(x0 - 0.12) - deep, x - w / 2, at(x - w / 2) - deep, 0.4, left ? "bed" : "wood", left),
      slab(x + w / 2, at(x + w / 2) - deep, x1 + 0.12, at(x1 + 0.12) - deep, 0.4, left ? "wood" : "bed", !left),
      left ? slab(x0 - 0.2, at(x0 - 0.2), x0 - 0.04, at(x0 - 0.04), 0.4, "bed", true) : slab(x1 + 0.04, at(x1 + 0.04), x1 + 0.2, at(x1 + 0.2), 0.4, "bed", true),
      box(x - w / 2 - 0.2, at(x) - deep - hang - 0.1, x - w / 2, at(x) - deep - (left ? 0.7 : 0.5), "iron"),
      box(x + w / 2, at(x) - deep - hang - 0.1, x + w / 2 + 0.2, at(x) - deep - (left ? 0.5 : 0.7), "iron"),
    ],
    pit: { x, y: at(x) - deep, w, pan: at(x) - deep - hang, hung: true },
    socket: { x, y0: at(x) - 1.2, y1: at(x) + 1.3, reach: 1, seat: { y: at(x) - deep / 2 + 0.08, turn } },
    high: left ? x1 : x0,
    low: left ? x0 - 0.2 : x1 + 0.2,
  };
}

/** The granary's stub of a shelf under the hatch, which falls to the right and stops well short of the wall: the switch is on the wall below the end of it. */
const stubAt = (x: number): number => 29.9 - 0.36 * (x - 1.7);
const STUB = { x0: 1.7, x1: 2.85 };
/** The loft under that, which falls to the left from the right wall and stops short of the other. */
const loftAt = (x: number): number => 28.1 - 0.36 * (4 - x);
const LOFT_END = -1.2;
const LOFT_GAP = breach(loftAt, 0.36, 1);
/** The winnowing fan, on the right wall under the loft: its mouth, and the bracket in front of it that a bale stands on. */
const WINNOW = { x: 3.85, y: 24.75, bracket: 24.3, wide: 1.75 };
/** The floor under the end of the loft, which falls to the right, and stops short of the left wall: behind it is the way down to a pan. */
const FLOOR_X0 = -2.7;
const underAt = (x: number): number => 22 - 0.36 * (x - FLOOR_X0);
const UNDER_GAP = breach(underAt, -0.36, 0.6);
const GRANARY_ROOST = 2.05;
/** The pan behind the floor, at the left wall. */
const BEHIND = { x: (-4 + FLOOR_X0) / 2, w: FLOOR_X0 + 4, pan: 20.8 };

/**
 * The eleventh screen, written as if it stood where the first does. There is a light switch on
 * the wall, and he knocks it as he drops past: after that the room is dark, and all that shows
 * is him, the lamp on the fan, and a bale while it is in the air. So the room is learnt before
 * he is let go. And mice come out in the dark: a bale lasts five seconds, wherever it is, so
 * none can be thrown long before it is wanted. There is a gap in the loft, over a pan; then the
 * end of the loft, where a winnowing fan blows him across to the wall and down behind the
 * floor to another pan, unless a bale is standing in its mouth as he drops; then a gap in the
 * floor. Three bales, and four to do it with.
 */
const GRANARY_HERE: LevelDef = {
  key: "granary",
  name: "The Granary",
  ends: "roost",
  hatch: true,
  left: -4,
  right: 4,
  top: 31,
  bottom: 13,
  start: { x: 2.35, y: 30.2 },
  shove: -3,
  bales: 4,
  spare: 1,
  blocks: [
    box(-4.8, 12.6, -4, 31.4, "wall"),
    box(4, 12.6, 4.8, 31.4, "wall"),
    box(-4, 13.4, 4, FLOOR, "stone"),

    // The stub under the hatch.
    slab(STUB.x0, stubAt(STUB.x0), STUB.x1, stubAt(STUB.x1), 0.3, "bed", true),

    // The loft: straw from the wall to the gap, and board from the gap to the end of it.
    slab(LOFT_GAP.high, loftAt(LOFT_GAP.high), 4, loftAt(4), 0.4, "bed", true),
    ...LOFT_GAP.blocks,
    slab(LOFT_END, loftAt(LOFT_END), LOFT_GAP.low, loftAt(LOFT_GAP.low), 0.4, "wood"),

    // The bracket in front of the fan.
    box(WINNOW.x - WINNOW.wide, WINNOW.bracket - 0.16, 4, WINNOW.bracket, "iron"),

    // The floor: straw where he comes down, board to the gap, and board beyond it.
    slab(FLOOR_X0, underAt(FLOOR_X0), -1.1, underAt(-1.1), 0.4, "bed", true),
    slab(-1.1, underAt(-1.1), UNDER_GAP.high, underAt(UNDER_GAP.high), 0.4, "wood"),
    ...UNDER_GAP.blocks,
    slab(UNDER_GAP.low, underAt(UNDER_GAP.low), GRANARY_ROOST - 0.1, underAt(GRANARY_ROOST - 0.1), 0.4, "wood"),

    // The roost, bottom right.
    box(GRANARY_ROOST, FLOOR, 4, FLOOR + 0.5, "nest", true),
    box(GRANARY_ROOST - 0.3, FLOOR, GRANARY_ROOST, FLOOR + 1, "nest", true),
    box(3.9, FLOOR, 4, FLOOR + 6, "nest", true),
  ],
  seesaws: [],
  wheels: [],
  doors: [],
  flaps: [],
  tanks: [],
  lifts: [],
  barrels: [],
  // He is slow where he comes down in the dark, slow to the end of the loft, and slow off the straw below.
  mats: [
    { x0: LOFT_GAP.high + 0.1, y0: loftAt(LOFT_GAP.high + 0.1), x1: 4, y1: loftAt(4), crawl: 0.6 },
    { x0: LOFT_END, y0: loftAt(LOFT_END), x1: LOFT_GAP.low, y1: loftAt(LOFT_GAP.low), crawl: 0.5 },
    { x0: FLOOR_X0, y0: underAt(FLOOR_X0), x1: -1.1, y1: underAt(-1.1), crawl: 0.6 },
  ],
  mines: [],
  hearths: [],
  kettles: [],
  jellies: [],
  pies: [],
  gloves: [],
  traps: [],
  cats: [],
  switches: [{ x: 4, y: 28.95, side: -1, reach: 1.1, tall: 0.4 }],
  fans: [{ x: WINNOW.x, y: WINNOW.y, side: -1, reach: 8, tall: 1.6 }],
  toasters: [],
  cannons: [],
  crates: [],
  treacles: [],
  kegs: [],
  pails: [],
  skies: [],
  pits: [LOFT_GAP.pit, { x: BEHIND.x, y: underAt(FLOOR_X0), w: BEHIND.w, pan: BEHIND.pan, hung: true }, UNDER_GAP.pit],
  cages: [],
  sockets: [
    LOFT_GAP.socket,
    // A tap at the fan is a bale stood in its mouth.
    { x: WINNOW.x - WINNOW.wide / 2, y0: WINNOW.bracket - 0.7, y1: WINNOW.y + 1.3, reach: 1, seat: { y: WINNOW.bracket + BALE_H / 2 + 0.03, turn: 0 } },
    UNDER_GAP.socket,
  ],
  nest: { x0: GRANARY_ROOST, x1: 3.9, y0: FLOOR + 0.4, y1: FLOOR + 1.9 },
};

export const GRANARY: LevelDef = lowered(GRANARY_HERE, STOREY * 10);

/** The toaster, in the middle of the room: a bale lies in its slot a little below the rim. */
const TOASTER = { x: -0.6, w: 1.72, floor: 23.8, rim: 24.75 };
const TOASTER_R = TOASTER.x + TOASTER.w / 2 + 0.2;
const TOASTER_L = TOASTER.x - TOASTER.w / 2 - 0.2;
/** The shelf that brings him to it, which falls to the left from the right wall to the toaster's rim. */
const toastAt = (x: number): number => TOASTER.rim + 0.07 + 0.36 * (x - TOASTER_R);
/**
 * The fan, hung from the ceiling over that shelf, and the gold pan on top of it. He comes down
 * from the hatch behind it, where there is no wind, and goes along the shelf under it.
 */
const BREEZE = { x: 2.3, y: 27.9, pan: { x: 1.95, y: 28.85, w: 1.2 } };
/** The dresser he is blown over: it stands against the far side of the toaster. */
const DRESSER = { x0: TOASTER_L - 0.4, x1: TOASTER_L, y0: 22.6, y1: 27 };
/** The floor under it all, which falls to the right from the left wall. */
const tileAt = (x: number): number => 21.6 - 0.36 * (x + 4);
const TILE_GAP = breach(tileAt, -0.36, 0.4);
const BREAKFAST_ROOST = 2.05;

/**
 * The twelfth screen, written as if it stood where the first does. A toaster stands in the
 * middle of the room, and the way goes into it. A bale in its slot is the toast: three seconds
 * after one goes in it pops, and he goes up with it; with none in it he is on the wires. So the
 * toast goes in less than three seconds before he does. Up in the air he is going nowhere but
 * down again, unless the fan is running: it is clockwork, and a bale on its gold pan is two
 * and a half seconds of wind, which is enough to put him over the dresser if he is in the air
 * for it. After that there is a gap in the floor. Three bales, and four to do it with.
 */
const BREAKFAST_HERE: LevelDef = {
  key: "breakfast",
  name: "The Breakfast Room",
  ends: "roost",
  hatch: true,
  left: -4,
  right: 4,
  top: 31,
  bottom: 13,
  start: { x: 3.4, y: 30.2 },
  shove: 0,
  bales: 4,
  spare: 1,
  blocks: [
    box(-4.8, 12.6, -4, 31.4, "wall"),
    box(4, 12.6, 4.8, 31.4, "wall"),
    box(-4, 13.4, 4, FLOOR, "stone"),

    // The shelf to the toaster: he drops on to the top end of it from the hatch.
    slab(TOASTER_R, toastAt(TOASTER_R), 4, toastAt(4), 0.4, "bed", true),

    // The dresser, and straw up the wall beyond it for him to be blown into.
    box(DRESSER.x0, DRESSER.y0, DRESSER.x1, DRESSER.y1, "wood"),
    box(-4, 21.4, -3.9, 29.6, "nest", true),

    // The floor: straw where he comes down, board to the gap, and board beyond it.
    slab(-4, tileAt(-4), -2.2, tileAt(-2.2), 0.4, "bed", true),
    slab(-2.2, tileAt(-2.2), TILE_GAP.high, tileAt(TILE_GAP.high), 0.4, "wood"),
    ...TILE_GAP.blocks,
    slab(TILE_GAP.low, tileAt(TILE_GAP.low), BREAKFAST_ROOST - 0.1, tileAt(BREAKFAST_ROOST - 0.1), 0.4, "wood"),

    // The roost, bottom right.
    box(BREAKFAST_ROOST, FLOOR, 4, FLOOR + 0.5, "nest", true),
    box(BREAKFAST_ROOST - 0.3, FLOOR, BREAKFAST_ROOST, FLOOR + 1, "nest", true),
    box(3.9, FLOOR, 4, FLOOR + 6, "nest", true),
  ],
  seesaws: [],
  wheels: [],
  doors: [],
  flaps: [],
  tanks: [],
  lifts: [],
  barrels: [],
  mats: [
    { x0: TOASTER_R, y0: toastAt(TOASTER_R), x1: 4, y1: toastAt(4), crawl: 0.6 },
    { x0: -4, y0: tileAt(-4), x1: -2.2, y1: tileAt(-2.2), crawl: 0.6 },
  ],
  mines: [],
  hearths: [],
  kettles: [],
  jellies: [],
  pies: [],
  gloves: [],
  traps: [],
  cats: [],
  switches: [],
  fans: [{ x: BREEZE.x, y: BREEZE.y, side: -1, reach: 4.85, tall: 1.5, pan: BREEZE.pan }],
  toasters: [TOASTER],
  cannons: [],
  crates: [],
  treacles: [],
  kegs: [],
  pails: [],
  skies: [],
  pits: [TILE_GAP.pit],
  cages: [],
  sockets: [
    // A tap at the toaster is a bale in its slot; a tap at the fan is one on its pan.
    { x: TOASTER.x, y0: TOASTER.floor - 0.6, y1: TOASTER.rim + 1.4, reach: 1.1, seat: { y: TOASTER.floor + BALE_H / 2 + 0.03, turn: 0 } },
    { x: BREEZE.pan.x, y0: BREEZE.y - 0.9, y1: BREEZE.pan.y + 1.4, reach: 1, seat: { y: BREEZE.pan.y + BALE_H / 2 + 0.03, turn: 0 } },
    TILE_GAP.socket,
  ],
  nest: { x0: BREAKFAST_ROOST, x1: 3.9, y0: FLOOR + 0.4, y1: FLOOR + 1.9 },
};

export const BREAKFAST: LevelDef = lowered(BREAKFAST_HERE, STOREY * 11);

/** The gun room's top shelf, which falls to the left from the right wall and stops over the cannon's tray. */
const deckAt = (x: number): number => 29.75 - 0.36 * (4 - x);
const DECK_END = -0.4;
/** The cannon, on the left wall: it points up and to the right, as steep as a shelf. */
const GUN = (() => {
  const breech = { x: -3.3, y: 24.5 };
  const turn = Math.atan(0.36);
  const u = { x: Math.cos(turn), y: Math.sin(turn) };
  const n = { x: -u.y, y: u.x };
  const length = 1.7;
  const bore = 1.4;
  const muzzle = { x: breech.x + u.x * length, y: breech.y + u.y * length };
  /** The lip of the muzzle, where the tray comes down to it. */
  const lip = { x: muzzle.x - n.x * (bore / 2), y: muzzle.y - n.y * (bore / 2) };
  return { breech, muzzle, bore, lip, pan: { x: -3.1, y: 26.75, w: 1.3 } };
})();
/** The tray in front of the muzzle, which he comes down on: it is steeper than the bore, so what the cannon throws clears it. */
const LOADER = { x1: GUN.lip.x + 1.45, fall: 0.5 };
const trayAt = (x: number): number => GUN.lip.y + LOADER.fall * (x - GUN.lip.x);
/** The crate of bales, on a rope in the line of fire; and the bracket on the far wall, where a bale is what he is fired into. */
const CRATE = { x: 0.9, y: 25.8, half: 0.55 };
const BUTT = { y: 25.75, wide: 1 };
/** The floor under it all, which falls to the left from the right wall. */
const gunAt = (x: number): number => 21.4 - 0.36 * (4 - x);
const GUN_GAP = breach(gunAt, 0.36, -0.4);
const GUN_ROOST = -2.05;

/**
 * The thirteenth screen, written as if it stood where the first does. There is a cannon on the
 * wall with one ball in it, and a bale on its gold pan is the match. The first bale fires the
 * ball: through the crate of bales that hangs in front of it, which are then the player's, and
 * through him if he is in front of it. Then the barrel is empty, and the way goes into it: the
 * next bale fires him, across the room, where the crate was, into the far wall; and a bale on
 * the bracket there is what he wants to hit. A ball goes through a bale as well, so that one
 * is thrown after the ball has gone by. After that there is a gap in the floor. He starts with
 * two bales, and the crate has three more.
 */
const GUNROOM_HERE: LevelDef = {
  key: "gunroom",
  name: "The Gun Room",
  ends: "roost",
  hatch: true,
  left: -4,
  right: 4,
  top: 31,
  bottom: 13,
  start: { x: 3.3, y: 30.2 },
  shove: 3,
  bales: 2,
  spare: 1,
  blocks: [
    box(-4.8, 12.6, -4, 31.4, "wall"),
    box(4, 12.6, 4.8, 31.4, "wall"),
    box(-4, 13.4, 4, FLOOR, "stone"),

    // The top shelf.
    slab(DECK_END, deckAt(DECK_END), 4, deckAt(4), 0.3, "bed", true),

    // The tray in front of the muzzle, and the ledge the cannon stands on.
    slab(GUN.lip.x, trayAt(GUN.lip.x), LOADER.x1, trayAt(LOADER.x1), 0.3, "bed", true),
    box(-4, 22.5, -2.5, 23.1, "stone"),

    // The bracket on the far wall.
    box(4 - BUTT.wide, BUTT.y - 0.16, 4, BUTT.y, "iron"),

    // The floor: straw where he comes down, board to the gap, and board beyond it.
    slab(1, gunAt(1), 4, gunAt(4), 0.4, "bed", true),
    slab(GUN_GAP.high, gunAt(GUN_GAP.high), 1, gunAt(1), 0.4, "wood"),
    ...GUN_GAP.blocks,
    slab(GUN_ROOST + 0.1, gunAt(GUN_ROOST + 0.1), GUN_GAP.low, gunAt(GUN_GAP.low), 0.4, "wood"),

    // The roost, bottom left.
    box(-4, FLOOR, GUN_ROOST, FLOOR + 0.5, "nest", true),
    box(GUN_ROOST, FLOOR, GUN_ROOST + 0.3, FLOOR + 1, "nest", true),
    box(-4, FLOOR, -3.9, FLOOR + 6, "nest", true),
  ],
  seesaws: [],
  wheels: [],
  doors: [],
  flaps: [],
  tanks: [],
  lifts: [],
  barrels: [],
  mats: [
    { x0: DECK_END, y0: deckAt(DECK_END), x1: 4, y1: deckAt(4), crawl: 0.8 },
    { x0: GUN.lip.x, y0: trayAt(GUN.lip.x), x1: LOADER.x1, y1: trayAt(LOADER.x1), crawl: 0.8 },
    { x0: 1, y0: gunAt(1), x1: 4, y1: gunAt(4), crawl: 0.6 },
  ],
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
  cannons: [{ breech: GUN.breech, muzzle: GUN.muzzle, bore: GUN.bore, pan: GUN.pan }],
  crates: [{ x: CRATE.x, y: CRATE.y, half: CRATE.half, bales: 3, rope: deckAt(CRATE.x) - 0.3 }],
  treacles: [],
  kegs: [],
  pails: [],
  skies: [],
  pits: [GUN_GAP.pit],
  cages: [],
  sockets: [
    // A tap at the cannon is a bale on its pan; a tap at the bracket is one stood on it.
    { x: GUN.pan.x, y0: 23.2, y1: GUN.pan.y + 1.6, reach: 1.1, seat: { y: GUN.pan.y + BALE_H / 2 + 0.03, turn: 0 } },
    { x: 4 - BALE_W / 2 - 0.02, y0: BUTT.y - 0.9, y1: BUTT.y + 2, reach: 1.1, seat: { y: BUTT.y + BALE_H / 2 + 0.03, turn: 0 } },
    GUN_GAP.socket,
  ],
  nest: { x0: -3.9, x1: GUN_ROOST, y0: FLOOR + 0.4, y1: FLOOR + 1.9 },
};

export const GUNROOM: LevelDef = lowered(GUNROOM_HERE, STOREY * 12);

/** The stillroom's stub of a shelf under the hatch, which falls to the right from the left wall. */
const stillAt = (x: number): number => 29.75 - 0.36 * (x + 4);
const STILL_END = -2.3;
/**
 * The treacle, down the tiled wall beside the cupboard, from under the stub to the kerb of the
 * jam pan. It is let go almost as he is, and runs down well ahead of him: the first two stairs
 * can be stuck before he is off the stub, and the third as he comes to the first. It was let go
 * later and ran slower, and each stair had two seconds to be thrown in from the moment the
 * treacle got to its tile: too fiddly. It is still not there all at once, so the stair is laid
 * from the top down.
 */
const TREACLE = { x0: -3.6, x1: 0.9, y0: 21.7, y1: 27.3, cols: 5, rows: 7, lean: 1 as const, after: 0.3, run: 1 };
/**
 * The cupboard in the corner, which the roost is at the bottom of. Its top is a shelf of jars,
 * which falls to the wall so that nothing which comes down on it rolls off; its floor is a
 * board, which falls to the wall as well and stops short of it, and off the end of that is the
 * way down to the roost. The way in is under the edge of the shelf.
 */
const CUPBOARD = { x0: 1.2, roof: 1.5, top: 25.2, floor: 21.9, end: 2.6 };
const jarsAt = (x: number): number => CUPBOARD.top - 0.36 * (x - CUPBOARD.roof);
const boardAt = (x: number): number => CUPBOARD.floor - 0.36 * (x - CUPBOARD.x0);
const STILL_ROOST = 2.05;
/**
 * The plank over the way down to the roost, which carries the cupboard's floor on to the wall;
 * the keg of cherry brandy on a bracket under it; and the blasting box, on a bracket of its own
 * over the shelf of jars, with the fuse down the wall between them. The pan is the box's handle,
 * and stands `PLUNGE` over where it ends up.
 */
const KEG: KegDef = {
  x: 3.45,
  y: boardAt(3.45) - PLANK_THICK - 0.42,
  plank: { x0: CUPBOARD.end, y0: boardAt(CUPBOARD.end), x1: 4, y1: boardAt(4) },
  pan: { x: 3.15, y: 26.8 + PLUNGE, w: 1.6 },
  fuse: [
    { x: 3.72, y: 26.45 },
    { x: 3.72, y: boardAt(3.72) + 0.25 },
    { x: 3.5, y: boardAt(3.45) - PLANK_THICK - 0.05 },
  ],
};
/** The jam pan, over the rest of the floor. */
const JAM = { x0: -3.9, x1: CUPBOARD.x0 - 0.3, y: 17.6, pan: 15.4 };

/**
 * The fourteenth screen, written as if it stood where the first does. There are no shelves:
 * the stub under the hatch drops him into the room, and under him is the Queen's jam pan. But
 * the wall is tiled, and treacle is let go down it as he is let go: a bale thrown at a tile
 * the treacle has run over sticks there, leaning down towards the cupboard in the corner, and
 * what lands on it wallows down it and off the low end. His way is a stair of them, each a
 * step along from the last and no more than a bale's fall below it, and the last under the
 * edge of the cupboard's shelf. The treacle runs down ahead of him, so the stair is laid from
 * the top. The cupboard's floor is as hard as any other, and a dead end: a plank lies over the
 * way down to the roost, and what shifts it is the keg of cherry brandy under it, lit from the
 * blasting box on the wall. Its bang has the low stairs off the wall, so it is lit first and the
 * last stair is laid after. Six bales, and five are wanted.
 */
const STILLROOM_HERE: LevelDef = {
  key: "stillroom",
  name: "The Stillroom",
  ends: "roost",
  hatch: true,
  left: -4,
  right: 4,
  top: 31,
  bottom: 13,
  start: { x: -3.3, y: 30.2 },
  shove: -3,
  bales: 6,
  spare: 1,
  blocks: [
    box(-4.8, 12.6, -4, 31.4, "wall"),
    box(4, 12.6, 4.8, 31.4, "wall"),
    box(-4, 13.4, 4, FLOOR, "stone"),

    // The stub under the hatch.
    slab(-4, stillAt(-4), STILL_END, stillAt(STILL_END), 0.3, "bed", true),

    // The cupboard: its shelf of jars, its floor, and the pier the floor stands on, which is the kerb of the jam pan.
    slab(CUPBOARD.roof, jarsAt(CUPBOARD.roof), 4, jarsAt(4), 0.3, "wood"),
    slab(CUPBOARD.x0, boardAt(CUPBOARD.x0), CUPBOARD.end, boardAt(CUPBOARD.end), 0.3, "wood"),
    box(JAM.x1, FLOOR, CUPBOARD.x0 + 0.3, boardAt(CUPBOARD.x0 + 0.3) - 0.3, "stone"),

    // The roost, bottom right, inside it.
    box(STILL_ROOST, FLOOR, 4, FLOOR + 0.5, "nest", true),
    box(STILL_ROOST - 0.3, FLOOR, STILL_ROOST, FLOOR + 1, "nest", true),
    box(3.9, FLOOR, 4, jarsAt(4) - 0.4, "nest", true),
  ],
  seesaws: [],
  wheels: [],
  doors: [],
  flaps: [],
  tanks: [],
  lifts: [],
  barrels: [],
  mats: [{ x0: -4, y0: stillAt(-4), x1: STILL_END, y1: stillAt(STILL_END), crawl: 0.35 }],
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
  treacles: [TREACLE],
  kegs: [KEG],
  pails: [],
  skies: [],
  pits: [{ x: (JAM.x0 + JAM.x1) / 2, y: JAM.y, w: JAM.x1 - JAM.x0, pan: JAM.pan, hung: true }],
  cages: [],
  sockets: [],
  nest: { x0: STILL_ROOST, x1: 3.9, y0: FLOOR + 0.4, y1: FLOOR + 1.9 },
};

export const STILLROOM: LevelDef = lowered(STILLROOM_HERE, STOREY * 13);

/** The yard's top shelf: a feather bed under the hatch and no more, which falls to the left. */
const yardAt = (x: number): number => 29.6 - 0.36 * (4 - x);
const YARD_END = 2.4;
/** The long shelf under it, which falls to the left as well: a bed, the gap, and a feather bed to the end. */
const LONG = { x0: -2.9, x1: 2.6, y: 25.5 };
const longAt = (x: number): number => LONG.y - 0.36 * (LONG.x1 - x);
const LONG_TURN = Math.atan(0.36);
/** The gap in it, over a hanging pan: as the scullery's is. */
const BREACH = { x: -0.4, w: 1.1, well: BALE_W * Math.cos(LONG_TURN) + 0.12, hang: 1.1 };
const BREACH_DEEP = BALE_H / Math.cos(LONG_TURN);
const BREACH_WELL = { x0: BREACH.x - BREACH.well / 2, x1: BREACH.x + BREACH.well / 2 };
/** The rack over the feather bed: two pegs a bale lies across, as a roof. */
const ROOF = { x: -2.35, up: 1.5, peg: 0.72 };
/** The bottom shelf, which falls to the right, to the Empress Hen's nest. */
const lastAt = (x: number): number => 19.4 - 0.36 * (x + 4);
/** Where the sky falls: on the top shelf, down the gap, and on the feather bed. */
const SKY = { top: 1.1, gap: BREACH.x, bed: ROOF.x };

/**
 * The fifteenth screen, written as if it stood where the first does. He is out of the kitchen,
 * and the Queen is throwing it after him: in three places a pot comes down every four seconds,
 * and they keep time before he is let go as well as after. One place is on the shelf in front
 * of him: he is let go when it suits. One is the gap in the long shelf: a pot goes through a
 * bale as it would through him, so the bale that bridges the gap is thrown after a pot, not
 * before. The last is over a feather bed he is a long time crossing: a bale laid across the
 * two pegs above it is a roof, for one pot. Two bales, and four to do it with.
 */
const YARD_HERE: LevelDef = {
  key: "yard",
  name: "The Yard",
  ends: "nest",
  hatch: true,
  left: -4,
  right: 4,
  top: 31,
  bottom: 13,
  start: { x: 3.5, y: 30.2 },
  shove: -3,
  bales: 4,
  spare: 1,
  blocks: [
    box(-4.8, 12.6, -4, 31.4, "wall"),
    box(4, 12.6, 4.8, 31.4, "wall"),
    box(-4, 13.4, 4, FLOOR, "stone"),

    // The shelf under the hatch.
    slab(YARD_END, yardAt(YARD_END), 4, 29.6, 0.3, "bed", true),

    // The long shelf: a bed where he comes down, the gap with a ledge each side a bale deep, and the rest of it.
    // It runs back to the wall under the top shelf, so nothing knocked the wrong way has a drop to the nest.
    slab(BREACH_WELL.x1, longAt(BREACH_WELL.x1), 4, longAt(4), 0.4, "bed", true),
    slab(BREACH_WELL.x0 - 0.12, longAt(BREACH_WELL.x0 - 0.12) - BREACH_DEEP, BREACH.x - BREACH.w / 2, longAt(BREACH.x - BREACH.w / 2) - BREACH_DEEP, 0.4, "bed", true),
    slab(BREACH.x + BREACH.w / 2, longAt(BREACH.x + BREACH.w / 2) - BREACH_DEEP, BREACH_WELL.x1 + 0.12, longAt(BREACH_WELL.x1 + 0.12) - BREACH_DEEP, 0.4, "wood"),
    slab(BREACH_WELL.x0 - 0.2, longAt(BREACH_WELL.x0 - 0.2), BREACH_WELL.x0 - 0.04, longAt(BREACH_WELL.x0 - 0.04), 0.4, "bed", true),
    slab(LONG.x0, longAt(LONG.x0), BREACH_WELL.x0 - 0.2, longAt(BREACH_WELL.x0 - 0.2), 0.4, "wood"),
    box(BREACH.x - BREACH.w / 2 - 0.2, longAt(BREACH.x) - BREACH_DEEP - BREACH.hang - 0.1, BREACH.x - BREACH.w / 2, longAt(BREACH.x) - BREACH_DEEP - 0.7, "iron"),
    box(BREACH.x + BREACH.w / 2, longAt(BREACH.x) - BREACH_DEEP - BREACH.hang - 0.1, BREACH.x + BREACH.w / 2 + 0.2, longAt(BREACH.x) - BREACH_DEEP - 0.5, "iron"),

    // The two pegs of the rack: the machine draws them.
    ...[-1, 1].map((side) => {
      const x = ROOF.x + side * ROOF.peg;
      return slab(x - 0.1, longAt(x - 0.1) + ROOF.up, x + 0.1, longAt(x + 0.1) + ROOF.up, 0.14, "iron");
    }),

    // The bottom shelf: a bed under the end of the long one, and straw up the wall beside it.
    box(-4, 19.4, -3.8, 24, "nest", true),
    slab(-4, 19.4, -1.6, lastAt(-1.6), 0.4, "bed", true),
    slab(-1.6, lastAt(-1.6), 1.7, lastAt(1.7), 0.4, "wood"),

    // The Empress Hen's nest, bottom right.
    box(1.95, FLOOR, 4, FLOOR + 0.5, "nest", true),
    box(1.65, FLOOR, 1.95, FLOOR + 1, "nest", true),
    box(3.9, FLOOR, 4, FLOOR + 4.6, "nest", true),
  ],
  seesaws: [],
  wheels: [],
  doors: [],
  flaps: [],
  tanks: [],
  lifts: [],
  barrels: [],
  mats: [
    { x0: YARD_END, y0: yardAt(YARD_END), x1: 4, y1: 29.6, crawl: 0.8 },
    { x0: LONG.x0, y0: longAt(LONG.x0), x1: -1.5, y1: longAt(-1.5), crawl: 0.4 },
  ],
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
  skies: [
    // One, two, three: where he comes down, then the gap, then the feather bed. Each bale goes after its own pot.
    { x: SKY.top, every: SKY_EVERY, first: 1 },
    { x: SKY.gap, every: SKY_EVERY, first: 2.15 },
    { x: SKY.bed, every: SKY_EVERY, first: 3.75 },
  ],
  pits: [{ x: BREACH.x, y: longAt(BREACH.x) - BREACH_DEEP, w: BREACH.w, pan: longAt(BREACH.x) - BREACH_DEEP - BREACH.hang, hung: true }],
  cages: [],
  sockets: [
    { x: BREACH.x, y0: longAt(BREACH.x) - 1.2, y1: longAt(BREACH.x) + 1.3, reach: 1, seat: { y: longAt(BREACH.x) - BREACH_DEEP / 2 + 0.08, turn: LONG_TURN } },
    { x: ROOF.x, y0: longAt(ROOF.x) - 0.6, y1: longAt(ROOF.x) + ROOF.up + 2.4, reach: 1.1, seat: { y: longAt(ROOF.x) + ROOF.up + BALE_H / 2 + 0.05, turn: LONG_TURN } },
  ],
  nest: { x0: 1.95, x1: 3.9, y0: FLOOR + 0.4, y1: FLOOR + 1.9 },
};

export const YARD: LevelDef = lowered(YARD_HERE, STOREY * 14);

export const LEVELS: LevelDef[] = [LARDER, SCULLERY, MILLROOM, BUTTERY, CISTERN, SERVERY, CELLAR, BAKEHOUSE, PASTRY, PANTRY, GRANARY, BREAKFAST, GUNROOM, STILLROOM, YARD];

/** Where the middle of a bale is when it is lying on a pail's lid. */
function lidOf(pail: PailDef): number {
  return pail.y + BALE_H / 2 + 0.04;
}

/** What a room has in it only in the Great Egg Run, in the Larder's frame. */
interface Extras {
  blocks?: Block[];
  crates?: CrateDef[];
  pails?: PailDef[];
  sockets?: SocketDef[];
}

/**
 * The same fifteen rooms, for the Great Egg Run. Nothing in a room is moved or changed and his
 * way through it is the same; a few rooms have one thing more in them, and none of those is in
 * his way.
 */
const RUN_EXTRAS: Record<string, Extras> = {
  // At the top of the see-saw's throw.
  scullery: { crates: [{ x: 1.8, y: 24.9, half: 0.45, bales: 3, rope: 28.4, wicker: true }] },
  // Over the floor with the hole in it, before the hole.
  mill: { pails: [{ pours: "gold", x: -1, y: 21.2, w: 1.2, drop: 2.6 }] },
  // Over the ledge he floats out on to, on his way to the roost.
  cistern: { pails: [{ pours: "lime", x: 2.8, y: 22, w: 1.2, drop: 2.8 }] },
  // At the top of the kettle's throw.
  bakehouse: { crates: [{ x: 1.2, y: 26.5, half: 0.45, bales: 3, rope: 27.9, wicker: true }] },
  // Over the middle shelf, on his way to the glove.
  pantry: { pails: [{ pours: "gold", x: -1.2, y: 24.9, w: 1.2, drop: 2.6 }] },
  // Over the bottom floor, before the hole.
  granary: { pails: [{ pours: "lime", x: -0.4, y: 23.9, w: 1.2, drop: 2.8 }] },
  // At the top of the toaster's throw, before the fan has him.
  breakfast: { crates: [{ x: -1.5, y: 28.5, half: 0.45, bales: 3, rope: 31, wicker: true }] },
};

/**
 * What he comes into a room with. The cart is never emptier than the room's own stack of bales:
 * the hen at the roost above makes it up, so no room has to be tried with less straw than it is
 * given in the ordinary house.
 */
export function toppedUp(carry: Carry, level: LevelDef): Carry {
  return { ...carry, bales: Math.max(carry.bales, level.bales) };
}

/**
 * What a roost does to what he came on to it with. An egg that gets to the hen still gilded is
 * worth another egg in the basket; she keeps the gold, so it is to be earned again in the next
 * room that has a sieve, and a run can end with more eggs than it began with.
 */
export function roosted(carry: Carry): { carry: Carry; eggs: number } {
  return { carry: { ...carry, gilt: false }, eggs: carry.gilt ? 1 : 0 };
}

/** The next egg, when one is lost: whole and ungilded, at the top of the same room, with the cart as it was there. */
export function nextEgg(top: Carry): Carry {
  return { cracks: 0, bales: top.bales, gilt: false };
}

/**
 * The score of a run that got through `rooms` rooms. Eggs not lost and bales still on the cart
 * count only when the whole house has been got through: until then there is nothing saved.
 */
export function runScore(rooms: number, eggs: number, bales: number, house = LEVELS.length): number {
  const through = Math.min(house, Math.max(0, rooms));
  return through * RUN_POINTS.room + (through === house ? eggs * RUN_POINTS.egg + bales * RUN_POINTS.bale : 0);
}

export const RUN_LEVELS: LevelDef[] = LEVELS.map((level, index) => {
  const extra = RUN_EXTRAS[level.key];
  if (!extra) return level;
  const sunk = lowered({ ...level, blocks: extra.blocks ?? [], crates: extra.crates ?? [], pails: extra.pails ?? [], sockets: extra.sockets ?? [] }, STOREY * index);
  // A pail is thrown at like anything else with a pan: a tap over it is a bale on its lid.
  const lids: SocketDef[] = sunk.pails.map((pail) => ({ x: pail.x, y0: pail.y - 0.5, y1: pail.y + 2, reach: 0.9, seat: { y: lidOf(pail), turn: 0 } }));
  return { ...level, blocks: [...level.blocks, ...sunk.blocks], crates: [...level.crates, ...sunk.crates], pails: sunk.pails, sockets: [...lids, ...sunk.sockets, ...level.sockets] };
});

export type Phase = "ready" | "run" | "home" | "fried" | "broken" | "caught";

export type GameEvent =
  | { type: "start" }
  | { type: "throw"; id: number; x: number; y: number }
  | { type: "empty" }
  | { type: "bale"; id: number; x: number; y: number }
  | { type: "burst"; id: number; x: number; y: number }
  | { type: "soft"; jolt: number; x: number; y: number }
  | { type: "knock"; jolt: number; x: number; y: number }
  | { type: "crack"; cracks: number; x: number; y: number }
  | { type: "broken"; x: number; y: number }
  | { type: "fling"; speed: number }
  | { type: "sluice"; x: number; y: number }
  | { type: "water"; x: number; y: number }
  | { type: "turning"; x: number; y: number }
  | { type: "brake"; x: number; y: number }
  | { type: "port"; port: Port; shut: boolean; x: number; y: number }
  | { type: "unbar"; x: number; y: number }
  | { type: "release"; id: number; x: number; y: number }
  | { type: "plug"; id: number; x: number; y: number }
  | { type: "spill"; over: "spout" | "weir"; x: number; y: number }
  | { type: "wash"; id: number; over: "spout" | "weir"; x: number; y: number }
  | { type: "splash"; x: number; y: number }
  | { type: "hoist"; way: 1 | -1; id: number; x: number; y: number }
  | { type: "landing"; floor: number; x: number; y: number }
  | { type: "roll"; x: number; y: number }
  | { type: "tread"; threw: boolean; x: number; y: number }
  | { type: "crush"; id: number; x: number; y: number }
  | { type: "smash"; x: number; y: number }
  | { type: "bung"; x: number; y: number }
  | { type: "flat"; x: number; y: number }
  | { type: "blast"; by: "egg" | "bale"; near: boolean; x: number; y: number }
  | { type: "kindle"; id: number; kettle: boolean; x: number; y: number }
  | { type: "ash"; id: number; x: number; y: number }
  | { type: "toast"; x: number; y: number }
  | { type: "blow"; threw: boolean; x: number; y: number }
  | { type: "boing"; x: number; y: number }
  | { type: "set"; id: number; x: number; y: number }
  | { type: "birds"; took: boolean; x: number; y: number }
  | { type: "drop"; x: number; y: number }
  | { type: "punch"; what: "egg" | "bale"; glove: number; x: number; y: number }
  | { type: "wound"; glove: number; x: number; y: number }
  | { type: "lure"; x: number; y: number }
  | { type: "snap"; by: "egg" | "bale"; x: number; y: number }
  | { type: "pot"; hit: "floor" | "bale" | "egg" | "pan"; column: number; kind: number; x: number; y: number }
  | { type: "wake"; x: number; y: number }
  | { type: "leap"; at: "egg" | "bale"; x: number; y: number }
  | { type: "fetch"; id: number; x: number; y: number }
  | { type: "pounce"; x: number; y: number }
  | { type: "dark"; x: number; y: number }
  | { type: "gnawed"; id: number; fan: boolean; x: number; y: number }
  | { type: "fan"; on: boolean; wound: boolean; x: number; y: number }
  | { type: "lever"; id: number; x: number; y: number }
  | { type: "pop"; took: boolean; x: number; y: number }
  | { type: "shot"; what: "ball" | "egg" | "none"; x: number; y: number }
  | { type: "dart"; x: number; y: number }
  | { type: "ride"; x: number; y: number }
  | { type: "thunk"; let: boolean; x: number; y: number }
  | { type: "balloon"; bale: boolean; x: number; y: number }
  | { type: "clout"; id: number; x: number; y: number }
  | { type: "scorch"; id: number; x: number; y: number }
  | { type: "teeter"; laden: boolean; x: number; y: number }
  | { type: "stoke"; x: number; y: number }
  | { type: "crate"; bales: number; by: "ball" | "egg"; x: number; y: number }
  | { type: "tip"; pours: "lime" | "gold"; x: number; y: number }
  | { type: "mend"; cracks: number; x: number; y: number }
  | { type: "gilt"; x: number; y: number }
  | { type: "flake"; x: number; y: number }
  | { type: "holed"; id: number; x: number; y: number }
  | { type: "thud"; x: number; y: number }
  | { type: "stuck"; id: number; x: number; y: number }
  | { type: "fuse"; x: number; y: number }
  | { type: "rocket"; rode: boolean; x: number; y: number }
  | { type: "bang"; near: boolean; x: number; y: number }
  | { type: "shaken"; id: number; x: number; y: number }
  | { type: "caged"; x: number; y: number }
  | { type: "warn" }
  | { type: "caught" }
  | { type: "fried"; x: number; y: number }
  | { type: "home" };

export interface Input {
  /** Throw a bale here. */
  bale?: { x: number; y: number };
}

export interface Pose {
  x: number;
  y: number;
  turn: number;
}

interface Bale {
  id: number;
  body: RAPIER.RigidBody;
  collider: RAPIER.Collider;
  /** How fast it was falling before this step, and whether it has come down on a see-saw yet. */
  fall: number;
  spent: boolean;
  /** In a cistern, where there is nowhere for it to burst to; and washed out of one. */
  tank: boolean;
  washed: boolean;
  /** Made fast to the pan or the roof of a dumbwaiter: it goes where that goes. */
  held: boolean;
  /** When it caught light, on embers; before that, -1. */
  lit: number;
  /** When it came. */
  born: number;
  /** Stuck in treacle: it is where it hit the wall, and nothing moves it. */
  stuck: boolean;
}

interface Incoming {
  id: number;
  x: number;
  y: number;
  turn: number;
  at: number;
}

let ready: Promise<void> | null = null;
/** Rapier is WebAssembly: wait for this once before making a game. */
export function loadPhysics(): Promise<void> {
  ready ??= RAPIER.init();
  return ready;
}

const quat = (turn: number) => ({ x: 0, y: 0, z: Math.sin(turn / 2), w: Math.cos(turn / 2) });
const turnOf = (q: { z: number; w: number }): number => 2 * Math.atan2(q.z, q.w);

/** A smooth way through some points: where it has got to, `k` of the way along (0 to 1). */
export function along(points: Array<{ x: number; y: number }>, k: number): { x: number; y: number } {
  const last = points.length - 1;
  const at = Math.min(last - 1e-6, Math.max(0, k * last));
  const i = Math.floor(at);
  const u = at - i;
  const p0 = points[Math.max(0, i - 1)]!;
  const p1 = points[i]!;
  const p2 = points[i + 1]!;
  const p3 = points[Math.min(last, i + 2)]!;
  const spline = (a: number, b: number, c: number, d: number): number => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u);
  return { x: spline(p0.x, p1.x, p2.x, p3.x), y: spline(p0.y, p1.y, p2.y, p3.y) };
}

/** Points on the egg's skin, for its hull. */
function eggPoints(): Float32Array {
  const points: number[] = [];
  for (const { y, r } of eggOutline(20)) {
    const around = r < 0.001 ? 1 : 16;
    for (let step = 0; step < around; step += 1) {
      const lon = (step / around) * Math.PI * 2;
      points.push(Math.cos(lon) * r, y, Math.sin(lon) * r);
    }
  }
  return new Float32Array(points);
}

export class Game {
  readonly level: LevelDef;
  readonly world: RAPIER.World;
  time = 0;
  phase: Phase = "ready";
  cracks = 0;
  balesLeft: number;
  /** He is gilded: his next knock takes the gilt and not the shell. */
  gilt = false;
  private gained = 0;
  /** The straw he came into the room with, in the Great Egg Run; -1 otherwise. */
  private readonly brought: number;
  private readonly tippers: Array<{ def: PailDef; from: number; load: Bale | null; done: boolean }> = [];
  /** Bales he has landed on and burst. */
  burst = 0;
  /** The hardest knock he has taken on something hard, m/s. */
  worst = 0;
  /** Seconds he has been standing still. */
  idle = 0;
  events: GameEvent[] = [];

  private readonly eggBody: RAPIER.RigidBody;
  private readonly eggCollider: RAPIER.Collider;
  private readonly soft = new Set<number>();
  /** `hit` is the speed of the hardest bale to come down on it since it last threw. */
  private readonly planks: Array<{ body: RAPIER.RigidBody; def: SeesawDef; hit: number; up: boolean; spin: number; lip: RAPIER.Collider | null; threw: number }> = [];
  /** `openAt` is when a bale came down on its sluice pan (before that, -1); `wet` once the water has reached it. */
  /** `jam` is the shelf that is stuck in it, while it is; `match` is the pan that fires the rocket under that shelf. */
  private readonly mills: Array<{ body: RAPIER.RigidBody; def: WheelDef; pan: RAPIER.Collider; wood: RAPIER.Collider[]; openAt: number; wet: boolean; jam: RAPIER.Collider | null; match: RAPIER.Collider | null }> = [];
  /** The revolving doors: how far each has turned, and where it is to stop. */
  private readonly gates: Array<{
    body: RAPIER.RigidBody;
    def: DoorDef;
    pan: RAPIER.Collider;
    shutters: Record<Exclude<Port, "top">, RAPIER.Collider[]>;
    state: "still" | "turning" | "stopped";
    turned: number;
    /** How far it had turned when it was last set going: the clockwork runs down from there. */
    wound: number;
    target: number;
    braked: boolean;
    /** The shutter that is up; where it has stopped, up or not; and whether he has been out of it since. */
    open: Port | null;
    at: Port | null;
    out: boolean;
    barred: boolean;
  }> = [];
  private readonly valves: Array<{ def: FlapDef; collider: RAPIER.Collider; open: boolean }> = [];
  private readonly cisterns: Array<{
    def: TankDef;
    pan: RAPIER.Collider;
    openAt: number;
    wet: boolean;
    level: number;
    rising: boolean;
    plug: Bale | null;
    over: "spout" | "weir" | null;
    /** How long the raft has stood at a way out with nobody on it; and one the water is taking. */
    bob: number;
    wash: { bale: Bale; until: number; way: number } | null;
    under: boolean;
    aboard: boolean;
    /** He has ridden it to a way out: it has done its work, and stays where it is. */
    rode: boolean;
  }> = [];
  /** The dumbwaiters: where each car is, which landing it is bound for, and the bales made fast to its pan and its roof. */
  private readonly hoists: Array<{
    def: LiftDef;
    car: RAPIER.RigidBody;
    roof: RAPIER.Collider;
    /** The car's own doors, and the rails along the edges of its roof: each stands open only while the car is at rest against a way through the shaft. */
    doors: Array<{ collider: RAPIER.Collider; side: 1 | -1; above: boolean; open: boolean }>;
    pan: RAPIER.RigidBody;
    plate: RAPIER.Collider;
    gates: RAPIER.Collider[];
    y: number;
    speed: number;
    floor: number;
    moving: boolean;
    up: Bale[];
    down: Bale[];
    aboard: boolean;
    over: boolean;
  }> = [];
  /** The barrels: chocked, on their way, or down the pit; whether the treadle has been trodden; and the crates, while they stand. */
  private readonly charges: Array<{ def: MineDef; live: boolean }>;
  /** The trays of embers, and the bale that is burning in each. */
  private readonly fires: Array<{ def: HearthDef; bale: Bale | null }> = [];
  /** The kettles: the bale each last blew for, and when. */
  private readonly boilers: Array<{ def: KettleDef; blewFor: number; blewAt: number }> = [];
  /** The jellies: whether a bale has stopped each, and when it last threw. */
  private readonly jells: Array<{ def: JellyDef; collider: RAPIER.Collider; set: boolean; threw: number; again: number }> = [];
  /** The jelly that threw him last. */
  private lastJelly = -1;
  /** The pies: the crust, while there is one. */
  private readonly pasties: Array<{ def: PieDef; crust: RAPIER.Collider | null; pan: RAPIER.Collider; openAt: number }> = [];
  /** The blackbirds have him: where from, and since when. */
  private flight: { def: PieDef; from: { x: number; y: number }; at: number } | null = null;
  /** Each boxing glove: when it will be wound again, when it last hit anything, and whether it has said it is wound. */
  private readonly fists: Array<{ def: GloveDef; readyAt: number; hitAt: number; told: boolean }> = [];
  /** Each egg trap: when it went and for what, and how long he has been sitting in it. */
  private readonly decoys: Array<{ def: TrapDef; sprungAt: number; by: "egg" | "bale" | null; inside: number }> = [];
  /** Each cat: what she is doing and since when, where she is, where she sprang from and at what. */
  private readonly mousers: Array<{
    def: CatDef;
    state: "asleep" | "awake" | "leap" | "fed" | "sat";
    since: number;
    wokeAt: number;
    x: number;
    y: number;
    from: { x: number; y: number };
    prey: Bale | "egg" | null;
  }> = [];
  /** When the light went out: before that, -1. */
  private darkAt = -1;
  /** Each fan: whether a bale is in its mouth. */
  private readonly blowers: Array<{ def: FanDef; choked: boolean; pan: RAPIER.Collider | null; until: number; load: Bale | null }> = [];
  /** Each toaster: the bale in it, and when it will pop. */
  private readonly racks: Array<{ def: ToasterDef; bale: Bale | null; popAt: number }> = [];
  /** Each cannon: which way it throws, how long its bore is, and whether the ball is still in it. */
  /** Each keg: its pan, its plank while it has one, and when its fuse was lit (before that, -1). */
  private readonly powder: Array<{ def: KegDef; pan: RAPIER.Collider; plank: RAPIER.Collider | null; litAt: number }> = [];
  private readonly guns: Array<{ def: CannonDef; pan: RAPIER.Collider; u: { x: number; y: number }; length: number; ball: boolean; firedAt: number }> = [];
  /** What a cannon is made of: a ball leaving it is not stopped by its own barrel. */
  private readonly bores = new Set<number>();
  private readonly shots: Array<{ id: number; x: number; y: number; vx: number; vy: number }> = [];
  private nextShot = 1;
  private readonly darters: Array<{ def: DartDef; pan: RAPIER.Collider; u: { x: number; y: number }; firedAt: number }> = [];
  private readonly pins: Array<{ id: number; x: number; y: number; u: { x: number; y: number }; riding: boolean; far: number }> = [];
  private readonly spent: Array<{ x: number; y: number; turn: number }> = [];
  private readonly bladders: Array<{ def: BalloonDef; collider: RAPIER.Collider | null; load: RAPIER.Collider | null }> = [];
  private readonly rubber = new Set<number>();
  private readonly rockers: Array<{ def: TiltDef; body: RAPIER.RigidBody; turn: number; laden: boolean; since: number }> = [];
  private readonly ovens: Array<{ def: StoveDef; pan: RAPIER.Collider; firedAt: number }> = [];
  /** The bales a stove has set alight. */
  private readonly singed = new Set<Bale>();
  private nextPin = 1;
  private riding = false;
  /** Each crate, while it hangs. */
  private readonly boxes: Array<{ def: CrateDef; collider: RAPIER.Collider | null; whole: boolean }> = [];
  /** The sky's own clock, which runs before he is let go as well as after. */
  sky = 0;
  /** How many things each place in the sky has let go, and when the last of them came down on something. */
  private readonly dropped: number[] = [];
  private readonly downAt: number[] = [];
  private readonly falling: Array<{ id: number; column: number; kind: number; x: number; y: number }> = [];
  private nextPot = 1;
  private readonly ground: RAPIER.RigidBody;
  private readonly casks: Array<{
    def: BarrelDef;
    body: RAPIER.RigidBody;
    collider: RAPIER.Collider;
    pan: RAPIER.Collider;
    crates: RAPIER.Collider | null;
    state: "chocked" | "rolling" | "sunk";
    trod: boolean;
  }> = [];
  /** Rails that carry a barrel and nothing else: they are in nobody's way but a barrel's. */
  private readonly rails = new Set<number>();
  /** Somewhere the hook is slow to come to: a seat, a dumbwaiter's car, the bucket under a barrel's run. */
  private waiting = false;
  /** The padded seats: he sinks into one and stays put. And the cushions he only wallows across. */
  private readonly seats = new Set<number>();
  /** The balls that stand in for the weight of a plank or a wheel: they touch nothing, and are in nothing's way. */
  private readonly weights = new Set<number>();
  private readonly cushions = new Set<number>();
  private inSeat = false;
  /** In a wind tower's wind, with it blowing. */
  private aloft = false;
  private wasAloft = false;
  private bobAt = -10;
  /** Seconds he has been in a cage. */
  private snared = 0;
  private flungAt = -1;
  /** Where he was when he last got anywhere, and when. */
  private anchor = { x: 0, y: 0 };
  private readonly live: Bale[] = [];
  private readonly coming: Incoming[] = [];
  private nextId = 1;
  /** The bales that were lying in the room when he came to it. */
  private readonly lying = new Set<number>();
  private last = { x: 0, y: 0 };
  private softUntil = -1;
  private strawUntil = -1;
  private knockUntil = -1;
  private warned = false;
  private homeAt = -1;
  /** How hard things fall here; and how much longer everything takes for it, the hook's patience included. */
  private readonly g: number;
  private readonly slow: number;
  /** How much longer the hook waits here than in the kitchen: the slowness of the house, and what the house's own clock asks. */
  private readonly forbear: number;

  constructor(level: LevelDef = LARDER, carry: Carry | null = null) {
    this.level = level;
    this.balesLeft = carry ? carry.bales : level.bales;
    this.brought = carry ? carry.bales : -1;
    if (carry) {
      this.cracks = Math.min(SHELL, Math.max(0, carry.cracks));
      this.gilt = carry.gilt;
    }
    this.g = G * (level.gravity ?? 1);
    this.slow = 1 / Math.sqrt(level.gravity ?? 1);
    this.forbear = this.slow * (level.patience ?? 1);
    this.world = new RAPIER.World({ x: 0, y: -this.g, z: 0 });
    this.world.timestep = STEP;

    const ground = this.world.createRigidBody(RAPIER.RigidBodyDesc.fixed());
    this.ground = ground;
    for (const block of level.blocks) {
      const collider = this.world.createCollider(
        RAPIER.ColliderDesc.cuboid(block.w / 2, block.h / 2, 1)
          .setTranslation(block.x, block.y, 0)
          .setRotation(quat(block.turn))
          .setFriction(block.soft ? 1 : 0.8)
          .setRestitution(0),
        ground,
      );
      if (block.soft) this.soft.add(collider.handle);
    }

    for (const def of level.seesaws) {
      // No joint: the plank cannot move at all, only turn, and it is weighted to turn about
      // its pivot. A steady torque stands in for the heavy seat end and holds that end down.
      const rest = -def.side * def.tip;
      const body = this.world.createRigidBody(
        RAPIER.RigidBodyDesc.dynamic()
          .setTranslation(def.x, def.y, 0)
          .setRotation(quat(rest))
          .enabledTranslations(false, false, false)
          .enabledRotations(false, false, true)
          .setCanSleep(false)
          .setCcdEnabled(true),
      );
      // All its weight is a ball on the pivot that touches nothing, so it turns about the pivot.
      this.weights.add(this.world.createCollider(RAPIER.ColliderDesc.ball(PLANK_BALL).setDensity(PLANK_DENSITY).setCollisionGroups(0), body).handle);
      // The bale arm is bare board; the seat arm is padded, flush with it, so nothing stands
      // between him and the low end of the seat; and a lip keeps him on it.
      this.world.createCollider(
        RAPIER.ColliderDesc.cuboid(def.load / 2, 0.06, 0.9)
          .setTranslation((-def.side * def.load) / 2, 0, 0)
          .setDensity(0)
          .setFriction(0.9)
          .setRestitution(0),
        body,
      );
      const pad = this.world.createCollider(
        RAPIER.ColliderDesc.cuboid(def.seat / 2, 0.06, 0.9)
          .setTranslation((def.side * def.seat) / 2, 0, 0)
          .setDensity(0)
          .setFriction(1)
          .setRestitution(0),
        body,
      );
      this.soft.add(pad.handle);
      let lip: RAPIER.Collider | null = null;
      if (def.pass) {
        // Nothing to keep him on it: he goes off the low end unless he is thrown first.
        this.cushions.add(pad.handle);
      } else {
        lip = this.world.createCollider(
          RAPIER.ColliderDesc.cuboid(0.06, 0.2, 0.9)
            .setTranslation(def.side * (def.seat - 0.06), 0.3, 0)
            .setDensity(0)
            .setFriction(1)
            .setRestitution(0),
          body,
        );
        this.soft.add(lip.handle);
        this.seats.add(pad.handle);
      }
      body.addTorque({ x: 0, y: 0, z: -def.side * (def.pass ? PASS_BIAS : PLANK_BIAS) }, true);
      this.planks.push({ body, def, hit: 0, up: false, spin: 0, lip, threw: -1 });
    }

    for (const def of level.wheels) {
      // Like a plank, the wheel cannot move, only turn; and all its weight is a ball on the axle.
      const body = this.world.createRigidBody(
        RAPIER.RigidBodyDesc.dynamic()
          .setTranslation(def.x, def.y, 0)
          .enabledTranslations(false, false, false)
          // With a shelf jammed in it, it cannot even turn.
          .enabledRotations(false, false, !def.jam)
          .setCanSleep(false)
          .setCcdEnabled(true)
          .setAngularDamping(WHEEL_DRAG),
      );
      this.weights.add(this.world.createCollider(RAPIER.ColliderDesc.ball(WHEEL_BALL).setDensity(WHEEL_DENSITY).setCollisionGroups(0), body).handle);
      const wood = [this.world.createCollider(RAPIER.ColliderDesc.ball(def.drum).setDensity(0).setFriction(0.6).setRestitution(0), body)];
      // One paddle stands straight up to begin with, so he cannot roll over the top of a dry wheel.
      const inner = def.drum * 0.6;
      for (let index = 0; index < def.paddles; index += 1) {
        const turn = Math.PI / 2 + (index / def.paddles) * Math.PI * 2;
        const mid = (inner + def.r) / 2;
        wood.push(
          this.world.createCollider(
            RAPIER.ColliderDesc.cuboid((def.r - inner) / 2, 0.06, 0.8)
              .setTranslation(Math.cos(turn) * mid, Math.sin(turn) * mid, 0)
              .setRotation(quat(turn))
              .setDensity(0)
              // Slippery: between two rough paddles he wedged, and went all the way round.
              .setFriction(0.2)
              .setFrictionCombineRule(RAPIER.CoefficientCombineRule.Min)
              .setRestitution(0),
            body,
          ),
        );
      }
      const pan = this.plate(def.pan);
      let jam: RAPIER.Collider | null = null;
      if (def.jam) {
        const board = def.jam.plank;
        const turn = Math.atan2(board.y1 - board.y0, board.x1 - board.x0);
        jam = this.world.createCollider(
          RAPIER.ColliderDesc.cuboid(Math.hypot(board.x1 - board.x0, board.y1 - board.y0) / 2, PLANK_THICK / 2, 1)
            .setTranslation((board.x0 + board.x1) / 2 + (Math.sin(turn) * PLANK_THICK) / 2, (board.y0 + board.y1) / 2 - (Math.cos(turn) * PLANK_THICK) / 2, 0)
            .setRotation(quat(turn))
            .setFriction(0.8)
            .setRestitution(0),
          ground,
        );
      }
      this.mills.push({ body, def, pan, wood, openAt: -1, wet: false, jam, match: def.jam ? this.plate(def.jam.pan) : null });
    }

    for (const def of level.tanks) {
      const pan = this.plate(def.pan);
      this.cisterns.push({ def, pan, openAt: -1, wet: false, level: def.floor, rising: false, plug: null, over: null, bob: 0, wash: null, under: false, aboard: false, rode: false });
    }

    for (const def of level.doors) {
      // The leaves are clockwork: nothing he does can turn them or stop them.
      const body = this.world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(def.x, def.y, 0));
      // The leaves are quilted, like the seat of a see-saw: he drops in on them and is not hurt.
      this.soft.add(this.world.createCollider(RAPIER.ColliderDesc.ball(0.3).setFriction(0.3).setRestitution(0), body).handle);
      for (let leaf = 0; leaf < 4; leaf += 1) {
        const turn = Math.PI / 4 + leaf * QUARTER;
        const mid = (0.2 + def.r) / 2;
        const quilt = this.world.createCollider(
          RAPIER.ColliderDesc.cuboid((def.r - 0.2) / 2, 0.07, 0.8)
            .setTranslation(Math.cos(turn) * mid, Math.sin(turn) * mid, 0)
            .setRotation(quat(turn))
            .setFriction(0.3)
            .setFrictionCombineRule(RAPIER.CoefficientCombineRule.Min)
            .setRestitution(0),
          body,
        );
        this.soft.add(quilt.handle);
      }
      // The drum: a ring of short staves, with a slot left in the top and three lots that open.
      const ring = def.r + 0.06 + DOOR_WALL / 2;
      const shutters: Record<Exclude<Port, "top">, RAPIER.Collider[]> = { right: [], bottom: [], left: [] };
      for (let from = -184; from < 176; from += 6) {
        const mid = from + 3;
        if (Math.abs(mid - 90) < DOOR_SLOT) continue;
        const turn = (mid * Math.PI) / 180;
        const stave = this.world.createCollider(
          RAPIER.ColliderDesc.cuboid(DOOR_WALL / 2, ring * Math.tan((3 * Math.PI) / 180) + 0.02, 0.8)
            .setTranslation(def.x + Math.cos(turn) * ring, def.y + Math.sin(turn) * ring, 0)
            .setRotation(quat(turn))
            .setFriction(0.5)
            .setRestitution(0),
          ground,
        );
        // The lips of the slot are padded: he comes in off the shelf at a run, and meets one of them.
        if (Math.abs(mid - 90) < DOOR_SLOT + 13) this.soft.add(stave.handle);
        for (const port of ["right", "bottom", "left"] as const) {
          if (mid > SHUTTER[port][0] && mid < SHUTTER[port][1]) shutters[port].push(stave);
        }
      }
      const pan = this.plate(def.pan);
      this.gates.push({ body, def, pan, shutters, state: "still", turned: 0, wound: 0, target: -1, braked: false, open: null, at: null, out: false, barred: Boolean(def.bar) });
    }

    for (const def of level.lifts) {
      // The shaft: a wall either side of the car, with ways through. Smooth, so that he slides up and down them.
      const foot = def.floor - 0.35;
      for (const side of [-1, 1] as const) {
        const gaps = def.openings.filter((opening) => opening.side === side).sort((a, b) => a.y0 - b.y0);
        let from = foot;
        for (const span of [...gaps, { y0: def.head, y1: def.head }]) {
          if (span.y0 > from + 0.02) {
            this.world.createCollider(
              RAPIER.ColliderDesc.cuboid(0.075, (span.y0 - from) / 2, 1)
                .setTranslation(def.x + side * (def.half + 0.105), (from + span.y0) / 2, 0)
                .setFriction(0.1)
                .setFrictionCombineRule(RAPIER.CoefficientCombineRule.Min)
                .setRestitution(0),
              ground,
            );
          }
          from = span.y1;
        }
      }
      // The car goes where the bales send it, and nothing he does can move it.
      const car = this.world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(def.x, def.floor, 0));
      // Its floor is quilted, and falls to the side he leaves by; its roof is bare board, and falls the other way.
      const pad = this.world.createCollider(
        RAPIER.ColliderDesc.cuboid(def.half, 0.1, 0.8)
          .setTranslation(0, -0.1, 0)
          .setRotation(quat(-def.side * LIFT_TILT))
          .setFriction(0.6)
          .setRestitution(0),
        car,
      );
      this.soft.add(pad.handle);
      const roof = this.world.createCollider(
        RAPIER.ColliderDesc.cuboid(def.half, 0.1, 0.8)
          .setTranslation(0, def.tall - 0.1, 0)
          .setRotation(quat(def.side * LIFT_TILT))
          .setFriction(0.8)
          .setRestitution(0),
        car,
      );
      // Doors to the car and rails to its roof go up and down with it, so that he is never
      // rubbed against the shaft: against a corner of that, a rising floor would have him out like a pip.
      const doors: Array<{ collider: RAPIER.Collider; side: 1 | -1; above: boolean; open: boolean }> = [];
      for (const side of [-1, 1] as const) {
        const door = this.world.createCollider(
          RAPIER.ColliderDesc.cuboid(0.04, (def.tall - 0.2) / 2, 0.8).setTranslation(side * (def.half - 0.04), (def.tall - 0.2) / 2, 0).setFriction(0.3).setRestitution(0),
          car,
        );
        this.soft.add(door.handle);
        doors.push({ collider: door, side, above: false, open: false });
        const rail = this.world.createCollider(RAPIER.ColliderDesc.cuboid(0.04, 0.3, 0.8).setTranslation(side * (def.half - 0.04), def.tall + 0.3, 0).setFriction(0.3).setRestitution(0), car);
        doors.push({ collider: rail, side, above: true, open: false });
      }
      // Its pan goes up and down with the car, so it is the same plate on a body of its own.
      const pan = this.world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(def.pan.x, def.pan.y, 0));
      const plate = this.plate({ x: 0, y: 0, w: def.pan.w }, pan);
      const gates = def.gates.map((each) => {
        const gate = this.world.createCollider(
          RAPIER.ColliderDesc.cuboid(0.05, 0.9, 0.8)
            .setTranslation(def.x + each.side * (def.half + 0.13), def.floor + each.floor * def.storey + 0.95, 0)
            .setFriction(0.3)
            .setRestitution(0),
          ground,
        );
        gate.setEnabled(each.floor !== 0);
        return gate;
      });
      this.hoists.push({ def, car, roof, doors, pan, plate, gates, y: def.floor, speed: 0, floor: 0, moving: false, up: [], down: [], aboard: false, over: false });
    }

    this.charges = level.mines.map((def) => ({ def, live: true }));
    for (const def of level.hearths) this.fires.push({ def, bale: null });
    for (const def of level.kettles) {
      // The lid: padded, with a lip on its far side. He comes down into it off the end of a shelf.
      const far = Math.sign(def.toss.x) || 1;
      const pad = this.world.createCollider(RAPIER.ColliderDesc.cuboid(def.w / 2, 0.06, 0.9).setTranslation(def.x, def.y - 0.06, 0).setFriction(1).setRestitution(0), ground);
      const lip = this.world.createCollider(RAPIER.ColliderDesc.cuboid(0.06, 0.2, 0.9).setTranslation(def.x + far * (def.w / 2 - 0.06), def.y + 0.2, 0).setFriction(1).setRestitution(0), ground);
      this.soft.add(pad.handle);
      this.soft.add(lip.handle);
      this.seats.add(pad.handle);
      this.boilers.push({ def, blewFor: -1, blewAt: -1 });
    }
    for (const def of level.jellies) {
      const top = slab(def.x - (Math.cos(def.turn) * def.w) / 2, def.y - (Math.sin(def.turn) * def.w) / 2, def.x + (Math.cos(def.turn) * def.w) / 2, def.y + (Math.sin(def.turn) * def.w) / 2, 0.6, "bare");
      const collider = this.world.createCollider(
        RAPIER.ColliderDesc.cuboid(top.w / 2, top.h / 2, 0.9).setTranslation(top.x, top.y, 0).setRotation(quat(top.turn)).setFriction(1).setRestitution(0),
        ground,
      );
      this.soft.add(collider.handle);
      this.jells.push({ def, collider, set: false, threw: -1, again: 0 });
    }
    for (const def of level.pies) {
      const crust = this.world.createCollider(RAPIER.ColliderDesc.cuboid(def.w / 2, 0.06, 0.9).setTranslation(def.x, def.y - 0.06, 0).setFriction(1).setRestitution(0), ground);
      this.soft.add(crust.handle);
      this.seats.add(crust.handle);
      const pan = this.plate(def.pan);
      this.pasties.push({ def, crust, pan, openAt: -1 });
    }
    for (const def of level.gloves) this.fists.push({ def, readyAt: 0, hitAt: -1, told: true });
    for (const def of level.traps) this.decoys.push({ def, sprungAt: -1, by: null, inside: 0 });
    for (const def of level.fans) {
      // A wind tower is a drum on the floor: something to land on, and to lay a bale on.
      if (def.up) this.world.createCollider(RAPIER.ColliderDesc.cuboid(0.78, WIND_TOWER / 2, 0.9).setTranslation(def.x, def.y - WIND_TOWER / 2, 0).setFriction(0.8).setRestitution(0), ground);
      this.blowers.push({ def, choked: def.pan !== undefined, pan: def.pan ? this.plate(def.pan) : null, until: -1, load: null });
    }
    for (const def of level.toasters) {
      // Its floor is the wires, and its two walls are iron.
      const wall = 0.2;
      for (const [x0, y0, x1, y1] of [
        [def.x - def.w / 2 - wall, def.floor - 0.6, def.x + def.w / 2 + wall, def.floor],
        [def.x - def.w / 2 - wall, def.floor, def.x - def.w / 2, def.rim],
        [def.x + def.w / 2, def.floor, def.x + def.w / 2 + wall, def.rim],
      ] as const) {
        this.world.createCollider(RAPIER.ColliderDesc.cuboid((x1 - x0) / 2, (y1 - y0) / 2, 1).setTranslation((x0 + x1) / 2, (y0 + y1) / 2, 0).setFriction(0.8).setRestitution(0), ground);
      }
      this.racks.push({ def, bale: null, popAt: -1 });
    }
    for (const def of level.cannons) {
      const length = Math.hypot(def.muzzle.x - def.breech.x, def.muzzle.y - def.breech.y);
      const u = { x: (def.muzzle.x - def.breech.x) / length, y: (def.muzzle.y - def.breech.y) / length };
      const n = { x: -u.y, y: u.x };
      const turn = Math.atan2(u.y, u.x);
      const half = def.bore / 2;
      const thick = 0.25;
      // Two staves and a breech plate. The one he lies on and the plate behind him are wadded.
      const stave = (side: 1 | -1, soft: boolean): void => {
        const mid = { x: (def.breech.x + def.muzzle.x) / 2 - u.x * 0.2 + n.x * side * (half + thick / 2), y: (def.breech.y + def.muzzle.y) / 2 - u.y * 0.2 + n.y * side * (half + thick / 2) };
        const collider = this.world.createCollider(
          RAPIER.ColliderDesc.cuboid(length / 2 + 0.2, thick / 2, 1).setTranslation(mid.x, mid.y, 0).setRotation(quat(turn)).setFriction(soft ? 1 : 0.8).setRestitution(0),
          ground,
        );
        this.bores.add(collider.handle);
        if (soft) this.soft.add(collider.handle);
      };
      stave(-1, true);
      stave(1, false);
      const plate = this.world.createCollider(
        RAPIER.ColliderDesc.cuboid(thick / 2, half + thick, 1)
          .setTranslation(def.breech.x - u.x * (0.4 + thick / 2), def.breech.y - u.y * (0.4 + thick / 2), 0)
          .setRotation(quat(turn))
          .setFriction(1)
          .setRestitution(0),
        ground,
      );
      this.bores.add(plate.handle);
      this.soft.add(plate.handle);
      this.guns.push({ def, pan: this.plate(def.pan), u, length, ball: true, firedAt: -1 });
    }
    for (const def of level.tilts ?? []) {
      const rest = Math.atan(def.slope);
      const body = this.world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(def.x, def.y, 0).setRotation(quat(rest)));
      const pad = this.world.createCollider(
        RAPIER.ColliderDesc.cuboid((def.left + def.right) / 2, def.thick / 2, 1)
          .setTranslation((def.right - def.left) / 2, -def.thick / 2, 0)
          .setFriction(1)
          .setRestitution(0),
        body,
      );
      this.soft.add(pad.handle);
      this.rockers.push({ def, body, turn: rest, laden: false, since: 0 });
    }
    for (const def of level.stoves ?? []) this.ovens.push({ def, pan: this.plate(def.pan), firedAt: -1 });
    for (const def of level.darts ?? []) {
      this.darters.push({ def, pan: this.plate(def.pan), u: { x: Math.cos(def.aim), y: Math.sin(def.aim) }, firedAt: -1 });
    }
    for (const def of level.balloons ?? []) {
      const collider = this.world.createCollider(RAPIER.ColliderDesc.ball(def.r).setTranslation(def.x, def.y, 0).setFriction(0.6).setRestitution(BALLOON_BOUNCE), ground);
      this.soft.add(collider.handle);
      this.rubber.add(collider.handle);
      let load: RAPIER.Collider | null = null;
      if (def.bale) {
        load = this.world.createCollider(RAPIER.ColliderDesc.cuboid(BALE_W / 2, BALE_H / 2, 0.4).setTranslation(def.x, def.y - def.r - (def.drop ?? BALLOON_DROP), 0).setRotation(quat(def.tilt ?? 0)).setFriction(1).setRestitution(0), ground);
        this.soft.add(load.handle);
        this.rubber.add(load.handle);
      }
      this.bladders.push({ def, collider, load });
    }
    for (const def of level.kegs) {
      const board = def.plank;
      const turn = Math.atan2(board.y1 - board.y0, board.x1 - board.x0);
      const plank = this.world.createCollider(
        RAPIER.ColliderDesc.cuboid(Math.hypot(board.x1 - board.x0, board.y1 - board.y0) / 2, PLANK_THICK / 2, 1)
          .setTranslation((board.x0 + board.x1) / 2 + (Math.sin(turn) * PLANK_THICK) / 2, (board.y0 + board.y1) / 2 - (Math.cos(turn) * PLANK_THICK) / 2, 0)
          .setRotation(quat(turn))
          .setFriction(0.8)
          .setRestitution(0),
        ground,
      );
      this.powder.push({ def, pan: this.plate(def.pan), plank, litAt: -1 });
    }
    for (const def of level.crates) {
      const collider = def.wicker ? null : this.world.createCollider(RAPIER.ColliderDesc.cuboid(def.half, def.half, 1).setTranslation(def.x, def.y, 0).setFriction(0.8).setRestitution(0), ground);
      this.boxes.push({ def, collider, whole: true });
    }
    // A pail is nothing in the world until a bale is on it: a room with one in it and no straw
    // spent on it goes, to the step, as the room without it does.
    for (const def of level.pails) this.tippers.push({ def, from: -1, load: null, done: false });
    for (const def of level.cats) this.mousers.push({ def, state: "asleep", since: 0, wokeAt: -1, x: def.x, y: def.y, from: { x: def.x, y: def.y }, prey: null });
    for (let column = 0; column < level.skies.length; column += 1) {
      this.dropped.push(0);
      this.downAt.push(-1);
    }
    for (const def of level.barrels) {
      // It stands until its chock is knocked out. It is heavy, and it is not soft.
      const body = this.world.createRigidBody(
        RAPIER.RigidBodyDesc.fixed().setTranslation(def.x, def.y, 0).enabledTranslations(true, true, false).enabledRotations(false, false, true).setCanSleep(false).setCcdEnabled(true),
      );
      const collider = this.world.createCollider(RAPIER.ColliderDesc.ball(def.r).setDensity(2).setFriction(0.9).setRestitution(0).setCollisionGroups(0x0003ffff), body);
      // The rails over the gap are for it alone: he and his bales go down between them.
      const rail = slab(def.rails.x0, def.rails.y0, def.rails.x1, def.rails.y1, 0.2, "iron");
      this.rails.add(
        this.world.createCollider(
          RAPIER.ColliderDesc.cuboid(rail.w / 2 + 0.05, rail.h / 2, 1).setTranslation(rail.x, rail.y, 0).setRotation(quat(rail.turn)).setFriction(0.9).setRestitution(0).setCollisionGroups(0x00020002),
          ground,
        ).handle,
      );
      const pan = this.plate(def.pan);
      const crates = this.world.createCollider(
        RAPIER.ColliderDesc.cuboid((def.crates.x1 - def.crates.x0) / 2, (def.crates.y1 - def.crates.y0) / 2, 1)
          .setTranslation((def.crates.x0 + def.crates.x1) / 2, (def.crates.y0 + def.crates.y1) / 2, 0)
          .setFriction(0.8)
          .setRestitution(0),
        ground,
      );
      this.casks.push({ def, body, collider, pan, crates, state: "chocked", trod: false });
    }

    for (const def of level.flaps) {
      const board = slab(def.x0, def.y0, def.x1, def.y1, 0.16, "wood");
      const collider = this.world.createCollider(
        RAPIER.ColliderDesc.cuboid(board.w / 2, board.h / 2, 1).setTranslation(board.x, board.y, 0).setRotation(quat(board.turn)).setFriction(0.8).setRestitution(0),
        ground,
      );
      this.valves.push({ def, collider, open: false });
    }

    this.eggBody = this.world.createRigidBody(
      RAPIER.RigidBodyDesc.dynamic()
        .setTranslation(level.start.x, level.start.y, 0)
        .enabledTranslations(true, true, false)
        .enabledRotations(false, false, true)
        .setCanSleep(false)
        .setCcdEnabled(true)
        .setAngularDamping(0.15),
    );
    const hull = RAPIER.ColliderDesc.convexHull(eggPoints());
    if (!hull) throw new Error("no hull for the egg");
    // He and his bales are of one kind, which the rails of a barrel run let through.
    this.eggCollider = this.world.createCollider(hull.setDensity(1).setFriction(0.8).setRestitution(0.05).setCollisionGroups(0x0005ffff), this.eggBody);
    this.eggBody.setGravityScale(0, false);
    this.last = { x: 0, y: 0 };
    // The sky is falling before he is let go, and what falls has to find the shelves: one step,
    // in which nothing moves, tells the world where everything is.
    if (level.skies.length > 0) this.world.step();
    // Last, when everything a bale can come down on is there: the bales that are lying in the room already.
    for (const def of level.laid ?? []) {
      const id = this.nextId;
      this.nextId += 1;
      this.lying.add(id);
      this.land({ id, x: def.x, y: def.y, turn: def.turn ?? 0, at: 0 }, true);
    }
  }

  dispose(): void {
    this.world.free();
  }

  get over(): boolean {
    return this.phase !== "ready" && this.phase !== "run";
  }

  get egg(): Pose & { vx: number; vy: number } {
    const p = this.eggBody.translation();
    const v = this.eggBody.linvel();
    return { x: p.x, y: p.y, turn: turnOf(this.eggBody.rotation()), vx: v.x, vy: v.y };
  }

  /** `burnt` is how far gone a bale on embers is: 0 not alight, 1 ash. `gnawed` is how far the mice have got with it: 0 not started, 1 gone. */
  /** How many bales the room has given him so far: what he started with, and what has come out of crates. */
  get balesHad(): number {
    return (this.brought >= 0 ? this.brought : this.level.bales) + this.gained;
  }

  /** The Great Egg Run: what he has is what he brought. */
  get carried(): boolean {
    return this.brought >= 0;
  }

  /**
   * Bales that are still bales: lying in the room, not alight, and not what a machine is
   * running on. In the Great Egg Run these are forked back on to the cart when he is on the roost.
   */
  get salvage(): number {
    const used = new Set<Bale | null>([...this.blowers.map((fan) => fan.load), ...this.racks.map((rack) => rack.bale), ...this.tippers.map((pail) => pail.load)]);
    return this.live.filter((bale) => bale.lit < 0 && !used.has(bale) && !this.lying.has(bale.id)).length;
  }

  /** What he takes down to the next room. */
  get carry(): Carry {
    return { cracks: this.cracks, bales: this.balesLeft + this.salvage, gilt: this.gilt };
  }

  /** Each pail: whether a bale has tipped it, whether it is pouring yet, and whether it has done its work and is empty. */
  get pails(): Array<{ def: PailDef; tipped: boolean; pouring: boolean; done: boolean }> {
    return this.tippers.map((pail) => ({ def: pail.def, tipped: pail.from >= 0, pouring: pail.from >= 0 && this.time >= pail.from && !pail.done, done: pail.done }));
  }

  get bales(): Array<Pose & { id: number; burnt: number; gnawed: number; stuck: boolean }> {
    return this.live.map((bale) => {
      const p = bale.body.translation();
      return {
        id: bale.id,
        x: p.x,
        y: p.y,
        turn: turnOf(bale.body.rotation()),
        burnt: bale.lit < 0 ? 0 : Math.min(1, (this.time - bale.lit) / BURN),
        gnawed: this.dark ? Math.min(1, (this.time - Math.max(bale.born, this.darkAt)) / GNAW) : 0,
        stuck: bale.stuck,
      };
    });
  }

  /** The light is out: from when he knocks the switch until he is out of the room or done for. */
  get dark(): boolean {
    return this.darkAt >= 0 && this.phase === "run";
  }

  /** How long ago the light went out: -1 if it has not. */
  get darkFor(): number {
    return this.darkAt < 0 ? -1 : this.time - this.darkAt;
  }

  /** Each fan: whether it is stopped, by a bale in its mouth or by having run down; and how long one that was wound has left. */
  get fans(): Array<{ def: FanDef; choked: boolean; left: number }> {
    return this.blowers.map((fan) => ({ def: fan.def, choked: fan.choked, left: fan.pan ? Math.max(0, fan.until - this.time) : 0 }));
  }

  /** Each toaster: how long the bale in it has to go before it pops, or -1 with none in it. */
  get toasters(): Array<{ def: ToasterDef; left: number }> {
    return this.racks.map((rack) => ({ def: rack.def, left: rack.bale ? Math.max(0, rack.popAt - this.time) : -1 }));
  }

  /** Each dart gun, and when it last went off. */
  get dartGuns(): Array<{ def: DartDef; fired: number }> {
    return this.darters.map((gun) => ({ def: gun.def, fired: gun.firedAt }));
  }

  /** Darts in the air, and the ones stuck where they stopped. */
  get darts(): Array<{ id: number; x: number; y: number; turn: number; riding: boolean }> {
    return this.pins.map((pin) => ({ id: pin.id, x: pin.x, y: pin.y, turn: Math.atan2(pin.u.y, pin.u.x), riding: pin.riding }));
  }

  get stuckDarts(): Array<{ x: number; y: number; turn: number }> {
    return this.spent;
  }

  /** Each balloon, and whether it is still one. */
  /** Each see-saw floor: how it lies now, radians (more than nothing is left end down). */
  get tilts(): Array<{ def: TiltDef; turn: number; laden: boolean }> {
    return this.rockers.map((each) => ({ def: each.def, turn: each.turn, laden: each.laden }));
  }

  /** Each stove: how much of its breath of fire is left, 1 to 0. */
  get stoves(): Array<{ def: StoveDef; flame: number }> {
    return this.ovens.map((each) => ({ def: each.def, flame: each.firedAt < 0 ? 0 : Math.max(0, 1 - (this.time - each.firedAt) / FLAME) }));
  }

  get balloons(): Array<{ def: BalloonDef; whole: boolean }> {
    return this.bladders.map((each) => ({ def: each.def, whole: each.collider !== null }));
  }

  /** Each cannon: whether its ball is still in it, whether he is, and when it last went off. */
  get cannons(): Array<{ def: CannonDef; ball: boolean; aboard: boolean; fired: number }> {
    return this.guns.map((gun) => ({ def: gun.def, ball: gun.ball, aboard: this.bored(gun), fired: gun.firedAt }));
  }

  /** Cannon balls in the air. */
  get balls(): Array<{ id: number; x: number; y: number }> {
    return this.shots.map((shot) => ({ id: shot.id, x: shot.x, y: shot.y }));
  }

  /** Each keg: how long its fuse has been burning (before it is lit, -1), and whether it has gone off and taken its plank. */
  get kegs(): Array<{ def: KegDef; lit: number; gone: boolean }> {
    return this.powder.map((cask) => ({ def: cask.def, lit: cask.litAt < 0 ? -1 : Math.min(FUSE, this.time - cask.litAt), gone: cask.plank === null }));
  }

  /** Each wall of treacle, and how far down it has run: the height of its front. */
  get treacles(): Array<{ def: TreacleDef; front: number }> {
    return this.level.treacles.map((def) => ({ def, front: this.front(def, this.time) }));
  }

  /** Each crate, and whether it still hangs. */
  get crates(): Array<{ def: CrateDef; whole: boolean }> {
    return this.boxes.map((crate) => ({ def: crate.def, whole: crate.whole }));
  }

  /** Bales on their way in: where each will be, and how far along (0 thrown, 1 there). */
  get incoming(): Array<{ id: number; x: number; y: number; turn: number; k: number }> {
    return this.coming.map((bale) => ({ id: bale.id, x: bale.x, y: bale.y, turn: bale.turn, k: 1 - Math.max(0, bale.at - this.time) / BALE_FLIGHT }));
  }

  get seesaws(): Array<Pose & { def: SeesawDef }> {
    return this.planks.map((plank) => {
      const p = plank.body.translation();
      return { x: p.x, y: p.y, turn: turnOf(plank.body.rotation()), def: plank.def };
    });
  }

  /** `flow` is how far the water has got from the cistern to the wheel: 0 shut, 1 there. */
  /** `jammed` is whether the shelf is still stuck in it. */
  get wheels(): Array<Pose & { def: WheelDef; open: boolean; flow: number; wet: boolean; jammed: boolean }> {
    return this.mills.map((mill) => ({
      x: mill.def.x,
      y: mill.def.y,
      turn: turnOf(mill.body.rotation()),
      def: mill.def,
      open: mill.openAt >= 0,
      flow: mill.openAt < 0 ? 0 : Math.min(1, (this.time - mill.openAt) / RACE),
      wet: mill.wet,
      jammed: mill.jam !== null,
    }));
  }

  /** `turn` is how far the leaves have gone round; `open` the shutter that has been let up, once it has stopped. */
  get doors(): Array<Pose & { def: DoorDef; turning: boolean; braked: boolean; open: Port | null; stopped: boolean; barred: boolean }> {
    return this.gates.map((gate) => ({
      x: gate.def.x,
      y: gate.def.y,
      turn: 0 - gate.turned,
      def: gate.def,
      turning: gate.state === "turning",
      braked: gate.braked,
      open: gate.open,
      stopped: gate.state === "stopped",
      barred: gate.barred,
    }));
  }

  /** The flaps, and whether each is standing open to let him up through it. */
  /** `level` is the top of the water; `over` the way it is running out, once it has got that high. */
  get tanks(): Array<{ def: TankDef; open: boolean; flow: number; wet: boolean; level: number; plugged: boolean; over: "spout" | "weir" | null }> {
    return this.cisterns.map((tank) => ({
      def: tank.def,
      open: tank.openAt >= 0,
      flow: tank.openAt < 0 ? 0 : Math.min(1, (this.time - tank.openAt) / RACE),
      wet: tank.wet,
      level: tank.level,
      plugged: tank.plug !== null,
      over: tank.over,
    }));
  }

  get lifts(): Array<{ def: LiftDef; y: number; floor: number; moving: boolean; pan: number; up: number; down: number; gate: boolean; gates: boolean[]; aboard: boolean; over: boolean; doors: Array<{ side: 1 | -1; above: boolean; open: boolean }> }> {
    return this.hoists.map((hoist) => ({
      def: hoist.def,
      y: hoist.y,
      floor: hoist.floor,
      moving: hoist.moving,
      pan: hoist.def.pan.y - (hoist.def.pan.step * (hoist.y - hoist.def.floor)) / hoist.def.storey,
      up: hoist.up.length,
      down: hoist.down.length,
      gate: !hoist.gates[0]!.isEnabled(),
      gates: hoist.gates.map((gate) => !gate.isEnabled()),
      aboard: hoist.aboard,
      over: hoist.over,
      doors: hoist.doors.map((door) => ({ side: door.side, above: door.above, open: door.open })),
    }));
  }

  /** Each tray of embers, and how much is left of the bale burning in it: 1 just alight, 0 none. */
  get hearths(): Array<{ def: HearthDef; left: number }> {
    return this.fires.map((fire) => ({ def: fire.def, left: fire.bale ? Math.max(0, 1 - (this.time - fire.bale.lit) / BURN) : 0 }));
  }

  /** Each kettle: how near the boil (0 cold, 1 about to go), and how long since it blew (-1 never). */
  get kettles(): Array<{ def: KettleDef; heat: number; blew: number; on: boolean }> {
    const p = this.eggBody.translation();
    return this.boilers.map((boiler) => {
      const bale = this.fires[boiler.def.hearth]?.bale;
      const heat = bale && bale.id !== boiler.blewFor ? Math.min(1, (this.time - bale.lit) / BOIL) : 0;
      const def = boiler.def;
      return { def, heat, blew: boiler.blewAt < 0 ? -1 : this.time - boiler.blewAt, on: Math.abs(p.x - def.x) < def.w / 2 + 0.15 && p.y > def.y && p.y < def.y + 1.8 };
    });
  }

  /** Each jelly: whether a bale has stopped it, and how long since it last threw (-1 never). */
  get jellies(): Array<{ def: JellyDef; set: boolean; threw: number }> {
    return this.jells.map((jelly) => ({ def: jelly.def, set: jelly.set, threw: jelly.threw < 0 ? -1 : this.time - jelly.threw }));
  }

  /** Each pie: how long it has been open (-1 shut), and whether he is on its crust. */
  get pies(): Array<{ def: PieDef; open: number; on: boolean }> {
    const p = this.eggBody.translation();
    return this.pasties.map((pie) => ({
      def: pie.def,
      open: pie.openAt < 0 ? -1 : this.time - pie.openAt,
      on: pie.openAt < 0 && Math.abs(p.x - pie.def.x) < pie.def.w / 2 && p.y > pie.def.y && p.y < pie.def.y + 1.6,
    }));
  }

  /** The blackbirds have him. */
  /** Each boxing glove: how far it is wound (1 is ready), and how long since it last hit anything (-1 if it never has). */
  get gloves(): Array<{ def: GloveDef; wound: number; hit: number }> {
    return this.fists.map((fist) => ({
      def: fist.def,
      wound: fist.hitAt < 0 ? 1 : Math.min(1, Math.max(0, 1 - (fist.readyAt - this.time) / WIND)),
      hit: fist.hitAt < 0 ? -1 : this.time - fist.hitAt,
    }));
  }

  /** Each egg trap: how long since it went (-1 if it has not), and for what. */
  get traps(): Array<{ def: TrapDef; sprung: number; by: "egg" | "bale" | null }> {
    return this.decoys.map((trap) => ({ def: trap.def, sprung: trap.sprungAt < 0 ? -1 : this.time - trap.sprungAt, by: trap.by }));
  }

  /** Each place in the sky: when, by the sky's clock, its last one came down on something (-1 before any has), and when it lets go the next. */
  get skies(): Array<{ def: SkyDef; last: number; next: number }> {
    return this.level.skies.map((def, column) => ({ def, last: this.downAt[column]!, next: def.first + this.dropped[column]! * def.every }));
  }

  /** What is in the air. */
  get pots(): Array<{ id: number; column: number; kind: number; x: number; y: number }> {
    return this.falling.map((pot) => ({ ...pot }));
  }

  /**
   * Each cat: what she is doing and for how long she has been, where her feet are, what she is
   * after, and how long she has been awake (-1 asleep).
   */
  get cats(): Array<{ def: CatDef; state: "asleep" | "awake" | "leap" | "fed" | "sat"; since: number; awake: number; x: number; y: number; prey: "egg" | "bale" | null }> {
    return this.mousers.map((cat) => ({
      def: cat.def,
      state: cat.state,
      since: this.time - cat.since,
      awake: cat.wokeAt < 0 ? -1 : this.time - cat.wokeAt,
      x: cat.x,
      y: cat.y,
      prey: cat.prey === null ? null : cat.prey === "egg" ? "egg" : "bale",
    }));
  }

  get flying(): boolean {
    return this.flight !== null;
  }

  get mines(): Array<{ def: MineDef; live: boolean }> {
    return this.charges.map((charge) => ({ def: charge.def, live: charge.live }));
  }

  get barrels(): Array<Pose & { def: BarrelDef; state: "chocked" | "rolling" | "sunk"; trod: boolean; crates: boolean }> {
    return this.casks.map((cask) => {
      const p = cask.body.translation();
      return { x: p.x, y: p.y, turn: turnOf(cask.body.rotation()), def: cask.def, state: cask.state, trod: cask.trod, crates: cask.crates !== null };
    });
  }

  get flaps(): Array<{ def: FlapDef; open: boolean }> {
    return this.valves.map((valve) => ({ def: valve.def, open: valve.open }));
  }

  /** He is in a cage. */
  get caged(): boolean {
    return this.snared > 0;
  }

  /** How far down the Queen's hook has come for him: 0 not let down yet, 1 it has him. */
  get hook(): number {
    if (this.phase === "caught") return 1;
    if (this.phase !== "run") return 0;
    const patience = (this.aloft ? HOVER_IDLE : this.waiting ? SEAT_IDLE : IDLE) * this.forbear;
    const warn = (this.aloft ? HOVER_WARN : this.waiting ? SEAT_WARN : IDLE_WARN) * this.forbear;
    return Math.max(0, Math.min(1, Math.max((this.idle - warn) / (patience - warn), this.snared / CAGE)));
  }

  drain(): GameEvent[] {
    const events = this.events;
    this.events = [];
    return events;
  }

  /** A step of time before he is let go: nothing moves but the sky. */
  wait(): void {
    if (this.phase !== "ready") return;
    this.rain();
  }

  /** Let him go. */
  start(): void {
    if (this.phase !== "ready") return;
    this.phase = "run";
    this.eggBody.setGravityScale(1, true);
    this.eggBody.setAngvel({ x: 0, y: 0, z: this.level.shove }, true);
    this.events.push({ type: "start" });
  }

  /** Where a tap at this point puts a bale: across to a socket if one is near, and up out of anything solid. */
  aim(x: number, y: number): { x: number; y: number; turn: number } {
    const level = this.level;
    const ax = Math.min(level.right - BALE_W / 2 - 0.02, Math.max(level.left + BALE_W / 2 + 0.02, x));
    const ay = Math.min(level.top - 1, Math.max(level.bottom + 1, y));
    for (const hoist of this.hoists) {
      // A dumbwaiter has two places for a bale, and both of them move: on its pan, and on its
      // roof. Anywhere in the shaft is taken to mean the roof.
      const def = hoist.def;
      const plate = hoist.pan.translation().y;
      if (Math.abs(x - def.pan.x) <= def.pan.w / 2 + 0.45 && y > def.pan.y - def.pan.step * def.floors - 0.8 && y < def.pan.y + 2.6) {
        return { x: def.pan.x, y: this.lifted(def.pan.x, plate + BALE_H / 2 + 0.03), turn: 0 };
      }
      if (Math.abs(x - def.x) <= def.half + 0.4 && y > def.floor - 0.4 && y < def.head) {
        return { x: def.x, y: this.lifted(def.x, hoist.y + def.tall + BALE_H / 2 + 0.12), turn: 0 };
      }
    }
    for (const charge of this.charges) {
      // A tap at a mine is a bale laid on its plate.
      const def = charge.def;
      if (!charge.live || Math.hypot(x - def.x, y - def.y - 0.35) > 0.85) continue;
      return { x: def.x - Math.sin(def.turn) * (BALE_H / 2 + 0.06), y: def.y + Math.cos(def.turn) * (BALE_H / 2 + 0.06), turn: def.turn };
    }
    for (const socket of level.sockets) {
      if (Math.abs(x - socket.x) > socket.reach || y < socket.y0 || y > socket.y1) continue;
      if (socket.seat && (socket.sure || this.free(socket.x, socket.seat.y, socket.seat.turn))) return { x: socket.x, y: socket.seat.y, turn: socket.seat.turn };
      return { x: socket.x, y: this.lifted(socket.x, ay), turn: 0 };
    }
    for (const mill of this.mills) {
      // A tap at the rocket under a jammed wheel's shelf, or at its pan, is a bale on the pan: while the rocket is there.
      const jam = mill.def.jam;
      if (!jam || !mill.jam) continue;
      const pan = Math.abs(x - jam.pan.x) < jam.pan.w / 2 + 0.3 && y > jam.pan.y - 0.5 && y < jam.pan.y + 1.5;
      if (pan || Math.hypot(x - jam.rocket.x, y - jam.rocket.y) < 0.6) return { x: jam.pan.x, y: jam.pan.y + BALE_H / 2 + 0.03, turn: 0 };
    }
    for (const cask of this.powder) {
      // A tap at a keg, or at its blasting box, is a bale on the box's handle: until that is done once.
      const def = cask.def;
      if (cask.litAt >= 0) continue;
      const box = Math.abs(x - def.pan.x) < def.pan.w / 2 + 0.3 && y > def.pan.y - 1.2 && y < def.pan.y + 1.6;
      if (box || Math.hypot(x - def.x, y - def.y) < 0.9) return { x: def.pan.x, y: def.pan.y + BALE_H / 2 + 0.03, turn: 0 };
    }
    for (const treacle of level.treacles) {
      // A tap at a tiled wall is a bale at the middle of that tile, if the treacle will have got
      // there by the time the bale does.
      if (x < treacle.x0 || x > treacle.x1 || y < treacle.y0 || y > treacle.y1) continue;
      const wide = (treacle.x1 - treacle.x0) / treacle.cols;
      const tall = (treacle.y1 - treacle.y0) / treacle.rows;
      const tx = treacle.x0 + (Math.min(treacle.cols - 1, Math.floor((x - treacle.x0) / wide)) + 0.5) * wide;
      const ty = treacle.y0 + (Math.min(treacle.rows - 1, Math.floor((y - treacle.y0) / tall)) + 0.5) * tall;
      const turn = -treacle.lean * STUCK_TURN;
      if (this.sticky(tx, ty, this.time + BALE_FLIGHT) && this.free(tx, ty, turn)) return { x: tx, y: ty, turn };
    }
    return { x: ax, y: this.lifted(ax, ay), turn: 0 };
  }

  /** How far down this treacle has run at this time: the height of its front. */
  private front(def: TreacleDef, at: number): number {
    return Math.max(def.y0, def.y1 - def.run * Math.max(0, at - def.after));
  }

  /** The treacle a bale arriving here at this time would stick in, if any. */
  private sticky(x: number, y: number, at: number): TreacleDef | undefined {
    if (this.phase === "ready") return undefined;
    return this.level.treacles.find((each) => x > each.x0 && x < each.x1 && y < each.y1 && y > this.front(each, at));
  }

  /** A gold pan: a plate a bale can lie on. Whatever it belongs to looks for the bale with `pressed`. */
  /**
   * The gold pan a bale sets a machine off from. It is one thing wherever it is: a plate this
   * big, with its top at the pan's height; `laid` says which bales are on it; and `pressed` is
   * the one a machine that uses its bales up has not had yet.
   */
  private plate(pan: { x: number; y: number; w: number }, on: RAPIER.RigidBody = this.ground): RAPIER.Collider {
    return this.world.createCollider(RAPIER.ColliderDesc.cuboid(pan.w / 2, 0.05, 0.6).setTranslation(pan.x, pan.y - 0.05, 0).setFriction(1).setRestitution(0), on);
  }

  /** Every bale that is touching this gold pan, oldest first. */
  private laid(pan: RAPIER.Collider): Bale[] {
    const on = new Set<number>();
    this.world.contactPairsWith(pan, (other) => {
      this.world.contactPair(pan, other, (manifold) => {
        if (manifold.numContacts() > 0) on.add(other.handle);
      });
    });
    return on.size === 0 ? [] : this.live.filter((bale) => on.has(bale.collider.handle));
  }

  /** The bale that has come down on this gold pan and not yet been counted, if there is one. */
  private pressed(pan: RAPIER.Collider): Bale | null {
    return this.laid(pan).find((bale) => !bale.spent) ?? null;
  }

  private free(x: number, y: number, turn = 0): boolean {
    // Nothing is thrown into the drum of a door: its leaves would have the bale in splinters.
    for (const gate of this.gates) {
      if (Math.hypot(x - gate.def.x, y - gate.def.y) < gate.def.r + DOOR_WALL + 0.3) return false;
    }
    const shape = new RAPIER.Cuboid(BALE_W / 2 - 0.03, BALE_H / 2 - 0.03, 0.5);
    return this.world.intersectionWithShape({ x, y, z: 0 }, quat(turn), shape, undefined, undefined, undefined, undefined, (collider) => !this.weights.has(collider.handle) && !this.rails.has(collider.handle)) === null;
  }

  private lifted(x: number, y: number): number {
    for (let up = 0; up <= 4.5; up += 0.1) {
      if (this.free(x, y + up)) return y + up;
    }
    return y + 4.5;
  }

  step(input: Input = {}): void {
    if (this.phase === "run" && input.bale) {
      if (this.balesLeft <= 0) {
        this.events.push({ type: "empty" });
      } else {
        const at = this.aim(input.bale.x, input.bale.y);
        const id = this.nextId;
        this.nextId += 1;
        this.balesLeft -= 1;
        this.coming.push({ id, x: at.x, y: at.y, turn: at.turn, at: this.time + BALE_FLIGHT });
        this.events.push({ type: "throw", id, x: at.x, y: at.y });
      }
    }

    for (let index = this.coming.length - 1; index >= 0; index -= 1) {
      const bale = this.coming[index]!;
      if (bale.at > this.time) continue;
      this.coming.splice(index, 1);
      this.land(bale);
    }

    const before = this.eggBody.linvel();
    this.last = { x: before.x, y: before.y };
    for (const bale of this.live) bale.fall = Math.max(0, -bale.body.linvel().y);
    this.drive();
    this.revolve();
    this.swing();
    this.flood();
    this.hoist();
    this.world.step();
    this.time += STEP;
    this.weigh();
    this.sluice();
    this.unjam();
    this.brake();
    this.stop();
    this.stow();
    this.trundle();
    this.spring();
    this.burn();
    this.wobble();
    this.flock();
    this.punch();
    this.bite();
    this.prowl();
    this.flick();
    this.gnaw();
    this.blow();
    this.toast();
    this.fire();
    this.teeter();
    this.stoke();
    this.shoot();
    this.fuse();
    this.rain();
    this.gather();
    this.pour();
    if (this.phase !== "run") return;

    this.feel();
    this.watch();
  }

  private land(bale: Incoming, hung = false): void {
    // Things move in half a second: if its place has been taken, it comes in on top. One that was hanging there is where it was.
    const y = hung || this.free(bale.x, bale.y, bale.turn) ? bale.y : this.lifted(bale.x, bale.y);
    const stuck = this.sticky(bale.x, y, this.time) !== undefined;
    // A bale aimed at an empty pail's lid is held there by the rim of it.
    const lid = this.tippers.find((pail) => pail.load === null && bale.turn === 0 && Math.abs(bale.x - pail.def.x) < 0.01 && Math.abs(y - lidOf(pail.def)) < 0.01);
    const body = this.world.createRigidBody(
      (stuck || lid ? RAPIER.RigidBodyDesc.fixed() : RAPIER.RigidBodyDesc.dynamic())
        .setTranslation(bale.x, y, 0)
        .setRotation(quat(bale.turn))
        .enabledTranslations(true, true, false)
        .enabledRotations(false, false, true)
        .setCcdEnabled(true)
        .setAngularDamping(0.6),
    );
    const collider = this.world.createCollider(
      RAPIER.ColliderDesc.cuboid(BALE_W / 2, BALE_H / 2, 0.4).setDensity(BALE_DENSITY).setFriction(1).setRestitution(0).setCollisionGroups(0x0001ffff),
      body,
    );
    this.soft.add(collider.handle);
    this.live.push({ id: bale.id, body, collider, fall: 0, spent: false, tank: false, washed: false, held: false, lit: -1, born: this.time, stuck });
    this.events.push({ type: "bale", id: bale.id, x: bale.x, y });
    if (stuck) this.events.push({ type: "stuck", id: bale.id, x: bale.x, y });
    if (lid) {
      const load = this.live[this.live.length - 1]!;
      load.spent = true;
      lid.load = load;
      lid.from = this.time + POUR_AFTER;
      this.events.push({ type: "tip", pours: lid.def.pours, x: lid.def.x, y: lid.def.y });
    }
  }

  /** A bale coming down on a plank: how fast it was falling is what the plank will throw with. */
  private weigh(): void {
    for (const bale of this.live) {
      if (bale.spent) continue;
      for (const plank of this.planks) {
        let on = false;
        this.world.contactPairsWith(bale.collider, (other) => {
          if (other.parent()?.handle !== plank.body.handle) return;
          this.world.contactPair(bale.collider, other, (manifold) => {
            if (manifold.numContacts() > 0) on = true;
          });
        });
        if (!on) continue;
        bale.spent = true;
        plank.hit = Math.max(plank.hit, bale.fall, 0.01);
        // A see-saw that is to be timed goes over at once, wherever on it he is sitting.
        // So does one that always throws alike: a bale set down gently would only lean on it.
        if (plank.def.pass || plank.def.throw !== undefined) {
          plank.body.setAngvel({ x: 0, y: 0, z: plank.def.side * SNAP }, true);
          // And its lip folds down out of his way, or coming round behind him it would bat him off line.
          plank.threw = this.time;
        }
      }
    }
  }

  /** A bale on a sluice pan lets the water in, and a moment later it is on the wheel. */
  private sluice(): void {
    for (const mill of this.mills) {
      if (mill.openAt < 0) {
        const on = this.laid(mill.pan).length > 0;
        if (!on) continue;
        mill.openAt = this.time;
        this.events.push({ type: "sluice", x: mill.def.pan.x, y: mill.def.pan.y });
      }
      if (!mill.wet && this.time >= mill.openAt + RACE) {
        mill.wet = true;
        mill.body.setAngularDamping(0);
        // Paddles running with water are a soft landing: he comes down in it with a splash.
        for (const collider of mill.wood) this.soft.add(collider.handle);
        this.events.push({ type: "water", x: mill.def.spout.x, y: mill.def.y + mill.def.r });
      }
    }
  }

  /**
   * A bale on the pan under a jammed wheel's shelf fires the rocket that is lashed to the shelf,
   * and is gone with it. The shelf goes at once, and the wheel is free: to turn with the water
   * if it is in, and to give under him if it is not. If he is on the shelf, he is thrown.
   */
  private unjam(): void {
    for (const mill of this.mills) {
      const jam = mill.def.jam;
      if (!jam || !mill.jam || !mill.match) continue;
      const bale = this.pressed(mill.match);
      if (!bale) continue;
      this.scrap(bale);
      const p = this.eggBody.translation();
      const board = jam.plank;
      const top = board.y0 + ((board.y1 - board.y0) * (p.x - board.x0)) / (board.x1 - board.x0);
      // His middle over the shelf, and near enough above it to be standing on it.
      const rode = this.phase === "run" && p.x > board.x0 && p.x < board.x1 && p.y > top && p.y < top + 1.1;
      this.world.removeCollider(mill.jam, true);
      mill.jam = null;
      mill.body.setEnabledRotations(false, false, true, true);
      this.events.push({ type: "rocket", rode, x: jam.rocket.x, y: jam.rocket.y });
      // Something has happened at last: the hook, which was on its way, starts again.
      this.idle = 0;
      this.warned = false;
      if (!rode) continue;
      this.eggBody.setLinvel({ x: -0.6, y: ROCKET_TOSS, z: 0 }, true);
      this.eggBody.setAngvel({ x: 0, y: 0, z: 9 }, true);
    }
  }

  /** The water pushes a wet wheel round. It pushes hard, but something wedged in the wheel can still hold it. */
  private drive(): void {
    for (const mill of this.mills) {
      if (!mill.wet) continue;
      const spin = mill.body.angvel().z;
      const want = -mill.def.way * WHEEL_TURN;
      const push = Math.min(WHEEL_PUSH * STEP, Math.max(-WHEEL_PUSH * STEP, want - spin));
      mill.body.setAngvel({ x: 0, y: 0, z: spin + push }, true);
    }
  }

  /** A door that is turning goes on turning, to the quarter after its brake went on. */
  private revolve(): void {
    for (const gate of this.gates) {
      if (gate.state !== "turning") continue;
      gate.turned += DOOR_TURN * STEP;
      if (gate.braked && gate.turned >= gate.target - 1e-9) {
        gate.turned = gate.target;
        gate.state = "stopped";
        gate.out = false;
        // Counted from where the leaves stood when he came in: the second time round that is not where they began.
        const port = PORTS[Math.round((gate.target - gate.wound) / QUARTER) % 4]!;
        gate.at = port;
        const shut = port === "top" || (gate.barred && gate.def.bar?.port === port);
        if (port !== "top" && !shut) {
          gate.open = port;
          for (const stave of gate.shutters[port]) stave.setEnabled(false);
        }
        this.events.push({ type: "port", port, shut, x: gate.def.x, y: gate.def.y });
      }
      gate.body.setNextKinematicRotation(quat(-gate.turned));
    }
  }

  /** A door starts to turn when he is well inside it, and a bale on its brake's pan stops it at the next quarter. */
  private brake(): void {
    const p = this.eggBody.translation();
    for (const gate of this.gates) {
      if (!gate.braked) {
        const on = this.laid(gate.pan).length > 0;
        if (on) {
          // Put on before he is in it, the brake stops it at the first quarter.
          gate.braked = true;
          gate.target = Math.max(gate.wound + QUARTER, Math.ceil((gate.turned + 0.03) / QUARTER) * QUARTER);
          this.events.push({ type: "brake", x: gate.def.pan.x, y: gate.def.pan.y });
        }
      }
      // Left to itself the clockwork runs down, and it runs down with him at the top.
      if (!gate.braked && gate.turned >= gate.wound + DOOR_LAPS * 4 * QUARTER - 0.03) {
        gate.braked = true;
        gate.target = gate.wound + DOOR_LAPS * 4 * QUARTER;
      }
      const far = Math.hypot(p.x - gate.def.x, p.y - gate.def.y);
      if (gate.state === "still" && this.phase === "run" && far < 0.95) {
        gate.state = "turning";
        this.events.push({ type: "turning", x: gate.def.x, y: gate.def.y });
      }
      // His weight on the treadle pulls the bar off its shutter; and if the door is standing
      // against that shutter, up it goes.
      const bar = gate.def.bar;
      if (gate.barred && bar && this.phase === "run" && p.x > bar.tread.x0 && p.x < bar.tread.x1 && p.y > bar.tread.y0 && p.y < bar.tread.y1) {
        gate.barred = false;
        this.events.push({ type: "unbar", x: (bar.tread.x0 + bar.tread.x1) / 2, y: bar.tread.y0 });
        if (gate.state === "stopped" && gate.at === bar.port) {
          gate.open = bar.port;
          for (const stave of gate.shutters[bar.port]) stave.setEnabled(false);
          this.events.push({ type: "port", port: bar.port, shut: false, x: gate.def.x, y: gate.def.y });
        }
      }
      // Out of the door and back in at the top: it is the same door, and it starts again. The
      // shutter comes down, the brake comes off, and what was on its pan goes with it.
      if (gate.state !== "stopped" || this.phase !== "run") continue;
      if (far > gate.def.r + DOOR_WALL + 0.5) gate.out = true;
      if (!gate.out || far >= 0.95) continue;
      if (gate.open && gate.open !== "top") for (const stave of gate.shutters[gate.open]) stave.setEnabled(true);
      gate.open = null;
      gate.at = null;
      gate.out = false;
      gate.braked = false;
      gate.target = -1;
      gate.wound = gate.turned;
      gate.state = "turning";
      for (const bale of this.laid(gate.pan)) {
        const at = bale.body.translation();
        this.events.push({ type: "release", id: bale.id, x: at.x, y: at.y });
        this.scrap(bale);
      }
      this.events.push({ type: "turning", x: gate.def.x, y: gate.def.y });
    }
  }

  /**
   * A dumbwaiter goes to the landing its bales make: one up for each on the pan, one down for
   * each on the roof. It does not set off while he is half in and half out of it.
   */
  private hoist(): void {
    const p = this.eggBody.translation();
    for (const hoist of this.hoists) {
      const def = hoist.def;
      const floor = Math.max(0, Math.min(def.floors, hoist.up.length - hoist.down.length));
      const want = def.floor + floor * def.storey;
      const out = Math.abs(p.x - def.x);
      const level = p.y > hoist.y - 0.2 && p.y < hoist.y + def.tall - 0.2;
      hoist.aboard = level && out < def.half - 0.3;
      hoist.over = out < def.half + 0.2 && p.y >= hoist.y + def.tall - 0.2 && p.y < hoist.y + def.tall + 1.5;
      const astride = level && out >= def.half - 0.3 && out < def.half + 0.38;
      const gap = want - hoist.y;
      const was = hoist.moving;
      if (Math.abs(gap) < 1e-4 || (astride && !hoist.moving)) {
        hoist.speed = 0;
        hoist.moving = false;
        if (Math.abs(gap) < 1e-4) hoist.y = want;
      } else {
        // It gets going over a moment, and eases in to the landing.
        const wish = Math.sign(gap) * Math.min(LIFT_SPEED, Math.abs(gap) * 6 + 0.3);
        hoist.speed += Math.max(-10 * STEP, Math.min(10 * STEP, wish - hoist.speed));
        const move = hoist.speed * STEP;
        hoist.y = Math.abs(move) >= Math.abs(gap) && Math.sign(move) === Math.sign(gap) ? want : hoist.y + move;
        hoist.moving = true;
      }
      hoist.floor = floor;
      if (was && !hoist.moving) this.events.push({ type: "landing", floor, x: def.x, y: hoist.y });
      hoist.car.setNextKinematicTranslation({ x: def.x, y: hoist.y, z: 0 });
      const plate = def.pan.y - (def.pan.step * (hoist.y - def.floor)) / def.storey;
      hoist.pan.setNextKinematicTranslation({ x: def.pan.x, y: plate, z: 0 });
      hoist.up.forEach((bale, index) => bale.body.setNextKinematicTranslation({ x: def.pan.x, y: plate + (index + 0.5) * (BALE_H + 0.01), z: 0 }));
      hoist.down.forEach((bale, index) => bale.body.setNextKinematicTranslation({ x: def.x, y: hoist.y + def.tall + 0.02 + (index + 0.5) * (BALE_H + 0.01), z: 0 }));
      for (const door of hoist.doors) {
        const sill = hoist.y + (door.above ? def.tall : 0);
        door.open = !hoist.moving && def.openings.some((opening) => opening.side === door.side && opening.y0 <= sill + 0.25 && opening.y1 >= sill + 1.3);
        // Shut, they are there for him alone: a bale for the roof is wider than the rails are apart.
        door.collider.setCollisionGroups(door.open ? 0 : 0x00040004);
      }
      // The gate at a landing is shut unless the car is standing there.
      hoist.gates.forEach((gate, index) => gate.setEnabled(Math.abs(hoist.y - (def.floor + def.gates[index]!.floor * def.storey)) > 0.04));
    }
  }

  /** A bale that comes down on a dumbwaiter's pan, or on its roof, is made fast there and counts. */
  private stow(): void {
    for (const hoist of this.hoists) {
      for (const bale of this.live) {
        if (bale.held) continue;
        const touches = (other: RAPIER.Collider): boolean => {
          let on = false;
          this.world.contactPair(bale.collider, other, (manifold) => {
            if (manifold.numContacts() > 0) on = true;
          });
          return on;
        };
        const way: 1 | -1 | 0 = touches(hoist.plate) || hoist.up.some((each) => touches(each.collider)) ? 1 : touches(hoist.roof) || hoist.down.some((each) => touches(each.collider)) ? -1 : 0;
        if (way === 0) continue;
        bale.held = true;
        bale.body.setBodyType(RAPIER.RigidBodyType.KinematicPositionBased, true);
        bale.body.setRotation(quat(way > 0 ? 0 : hoist.def.side * LIFT_TILT), true);
        (way > 0 ? hoist.up : hoist.down).push(bale);
        const at = bale.body.translation();
        this.events.push({ type: "hoist", way, id: bale.id, x: at.x, y: at.y });
      }
    }
  }

  /**
   * A barrel. A bale on its pan lets it go. It flattens straw, and him; on the treadle it
   * throws whoever is in the bucket; it goes through the crates; and the pit stops it.
   */
  private trundle(): void {
    const p = this.eggBody.translation();
    for (const cask of this.casks) {
      const def = cask.def;
      if (cask.state === "chocked") {
        const on = this.laid(cask.pan).length > 0;
        if (!on) continue;
        cask.state = "rolling";
        cask.body.setBodyType(RAPIER.RigidBodyType.Dynamic, true);
        this.events.push({ type: "roll", x: def.x, y: def.y });
        continue;
      }
      if (cask.state !== "rolling") continue;
      const at = cask.body.translation();
      const v = cask.body.linvel();
      const fast = Math.hypot(v.x, v.y) > BARREL_HURT;
      const touches = (other: RAPIER.Collider): boolean => {
        let on = false;
        this.world.contactPair(cask.collider, other, (manifold) => {
          if (manifold.numContacts() > 0) on = true;
        });
        return on;
      };
      if (fast) {
        for (const bale of [...this.live]) {
          if (!touches(bale.collider)) continue;
          const where = bale.body.translation();
          this.events.push({ type: "crush", id: bale.id, x: where.x, y: where.y });
          this.scrap(bale);
        }
        if (this.phase === "run" && touches(this.eggCollider)) {
          this.phase = "broken";
          this.cracks = SHELL + 1;
          this.events.push({ type: "flat", x: p.x, y: p.y });
          this.events.push({ type: "broken", x: p.x, y: p.y });
        }
      }
      // On the treadle: up comes the bucket, and out goes whoever is in it.
      if (!cask.trod && at.x > def.tread.x0 && at.x < def.tread.x1 && at.y > def.bucket.y1) {
        cask.trod = true;
        const inside = this.phase === "run" && p.x > def.bucket.x0 && p.x < def.bucket.x1 && p.y > def.bucket.y0 && p.y < def.bucket.y1;
        this.events.push({ type: "tread", threw: inside, x: (def.tread.x0 + def.tread.x1) / 2, y: at.y - def.r });
        if (inside) {
          this.eggBody.setTranslation({ x: (def.bucket.x0 + def.bucket.x1) / 2, y: p.y, z: 0 }, true);
          this.eggBody.setLinvel({ x: def.toss.x, y: def.toss.y, z: 0 }, true);
          this.eggBody.setAngvel({ x: 0, y: 0, z: 4 }, true);
          this.eggBody.setLinearDamping(0);
          this.idle = 0;
          this.warned = false;
          this.flungAt = this.time;
          this.softUntil = this.time + SOFT_GRACE * 2;
          this.events.push({ type: "fling", speed: Math.hypot(def.toss.x, def.toss.y) });
        }
      }
      // Through the crates as if they were not there.
      const crates = def.crates;
      if (cask.crates && at.x > crates.x0 - def.r - 0.12 && at.x < crates.x1 + def.r + 0.12 && at.y < crates.y1 + def.r && at.y > crates.y0 - def.r) {
        this.world.removeCollider(cask.crates, true);
        cask.crates = null;
        this.events.push({ type: "smash", x: (crates.x0 + crates.x1) / 2, y: (crates.y0 + crates.y1) / 2 });
      }
      // Over the pit it stops going along, and goes down; and at the bottom it stays.
      // (It is brought to the middle of it: a barrel to one side leaves a notch he would sit in.)
      if (Math.abs(at.x - def.pit.x) < 0.45 && at.y < def.pit.y + def.r + 0.3) {
        cask.body.setLinvel({ x: (def.pit.x - at.x) * 8, y: v.y, z: 0 }, true);
        if (at.y < def.pit.y - 0.3 && Math.abs(v.y) < 0.4) {
          cask.state = "sunk";
          cask.body.setBodyType(RAPIER.RigidBodyType.Fixed, true);
          // What is left of the crates comes down across the top of it: boards, flat, from one side of the pit to the other.
          this.world.createCollider(
            RAPIER.ColliderDesc.cuboid(def.pit.w / 2 + 0.12, 0.04, 1).setTranslation(def.pit.x, def.pit.y + 0.03, 0).setFriction(0.8).setRestitution(0),
            this.world.createRigidBody(RAPIER.RigidBodyDesc.fixed()),
          );
          this.events.push({ type: "bung", x: at.x, y: at.y });
        }
      }
    }
  }

  /** A mine goes off under him, or under a bale: and a bale is how it is got rid of. */
  private spring(): void {
    if (this.phase !== "run") return;
    const p = this.eggBody.translation();
    for (const charge of this.charges) {
      if (!charge.live) continue;
      const def = charge.def;
      const cos = Math.cos(def.turn);
      const sin = Math.sin(def.turn);
      const over = (at: { x: number; y: number }, reach: number, high: number): boolean => {
        const along = (at.x - def.x) * cos + (at.y - def.y) * sin;
        const up = (at.y - def.y) * cos - (at.x - def.x) * sin;
        return Math.abs(along) < def.w / 2 + reach && up > -0.1 && up < high;
      };
      if (over(p, 0.1, 0.75)) {
        charge.live = false;
        this.phase = "broken";
        this.cracks = SHELL + 1;
        this.events.push({ type: "blast", by: "egg", near: true, x: def.x, y: def.y });
        this.events.push({ type: "broken", x: p.x, y: p.y });
        return;
      }
      const bale = this.live.find((each) => !each.held && !each.tank && over(each.body.translation(), BALE_W / 2 - 0.2, 1));
      if (!bale) continue;
      charge.live = false;
      this.scrap(bale);
      // It still reaches a little way: near enough, and he is cracked and thrown.
      const away = { x: p.x - (def.x - sin * 0.3), y: p.y - (def.y + cos * 0.3) };
      const far = Math.hypot(away.x, away.y);
      const near = far < MINE_BLAST;
      this.events.push({ type: "blast", by: "bale", near, x: def.x, y: def.y });
      if (!near) continue;
      const v = this.eggBody.linvel();
      const push = far > 0.05 ? MINE_SHOVE / far : 0;
      this.eggBody.setLinvel({ x: v.x + away.x * push, y: v.y + (far > 0.05 ? away.y * push : MINE_SHOVE), z: 0 }, true);
      this.knockUntil = this.time + KNOCK_GRACE;
      if (this.gilt) {
        this.gilt = false;
        this.events.push({ type: "flake", x: p.x, y: p.y });
        continue;
      }
      this.cracks += 1;
      if (this.cracks > SHELL) {
        this.phase = "broken";
        this.events.push({ type: "broken", x: p.x, y: p.y });
        return;
      }
      this.events.push({ type: "crack", cracks: this.cracks, x: p.x, y: p.y });
    }
  }

  /** Straw on embers burns, and is a floor until it is ash. A fire under a kettle blows its lid off. */
  private burn(): void {
    const p = this.eggBody.translation();
    for (const fire of this.fires) {
      const def = fire.def;
      const cos = Math.cos(def.turn);
      const sin = Math.sin(def.turn);
      const place = (at: { x: number; y: number }): { along: number; up: number } => ({
        along: (at.x - def.x) * cos + (at.y - def.y) * sin,
        up: (at.y - def.y) * cos - (at.x - def.x) * sin,
      });
      if (fire.bale && !this.live.includes(fire.bale)) fire.bale = null;
      if (!fire.bale) {
        const bale = this.live.find((each) => {
          if (each.held || each.lit >= 0) return false;
          const q = place(each.body.translation());
          return Math.abs(q.along) < def.w / 2 && q.up > 0 && q.up < BALE_H / 2 + 0.2;
        });
        if (bale) {
          fire.bale = bale;
          bale.lit = this.time;
          this.events.push({ type: "kindle", id: bale.id, kettle: this.boilers.some((boiler) => this.fires[boiler.def.hearth] === fire), x: def.x, y: def.y });
        }
      } else if (this.time >= fire.bale.lit + BURN) {
        const at = fire.bale.body.translation();
        this.events.push({ type: "ash", id: fire.bale.id, x: at.x, y: at.y });
        this.scrap(fire.bale);
        fire.bale = null;
      }
      // On the embers themselves he is done.
      if (this.phase !== "run") continue;
      const q = place(p);
      if (Math.abs(q.along) < def.w / 2 && q.up > 0 && q.up < 0.72) {
        this.phase = "fried";
        this.events.push({ type: "toast", x: p.x, y: p.y });
        this.events.push({ type: "fried", x: def.x, y: def.y });
        return;
      }
    }
    for (const boiler of this.boilers) {
      const def = boiler.def;
      const bale = this.fires[def.hearth]?.bale;
      if (!bale || bale.id === boiler.blewFor || this.time < bale.lit + BOIL) continue;
      boiler.blewFor = bale.id;
      boiler.blewAt = this.time;
      const on = this.phase === "run" && Math.abs(p.x - def.x) < def.w / 2 + 0.15 && p.y > def.y && p.y < def.y + 1.8;
      this.events.push({ type: "blow", threw: on, x: def.x, y: def.y });
      if (on) this.launch({ x: def.x, y: Math.max(p.y, def.y + 0.55) }, def.toss);
    }
  }

  /** Thrown by a machine, from a place and at a speed that are always the same. */
  private launch(from: { x: number; y: number }, toss: { x: number; y: number }): void {
    this.eggBody.setTranslation({ x: from.x, y: from.y, z: 0 }, true);
    this.eggBody.setLinvel({ x: toss.x, y: toss.y, z: 0 }, true);
    this.eggBody.setAngvel({ x: 0, y: 0, z: -Math.sign(toss.x) * 4 }, true);
    this.eggBody.setLinearDamping(0);
    this.idle = 0;
    this.warned = false;
    this.flungAt = this.time;
    this.softUntil = this.time + SOFT_GRACE * 2;
    this.events.push({ type: "fling", speed: Math.hypot(toss.x, toss.y) });
  }

  /** A jelly throws whatever comes down on it, until a bale has sunk into it. */
  private wobble(): void {
    if (this.phase !== "run") return;
    const p = this.eggBody.translation();
    for (const jelly of this.jells) {
      if (jelly.set) continue;
      const def = jelly.def;
      const cos = Math.cos(def.turn);
      const sin = Math.sin(def.turn);
      const on = (at: { x: number; y: number }, reach: number, high: number): boolean => {
        const along = (at.x - def.x) * cos + (at.y - def.y) * sin;
        const up = (at.y - def.y) * cos - (at.x - def.x) * sin;
        return Math.abs(along) < def.w / 2 + reach && up > 0 && up < high;
      };
      const bale = this.live.find((each) => !each.held && on(each.body.translation(), 0.3, BALE_H / 2 + 0.15));
      if (bale) {
        jelly.set = true;
        this.events.push({ type: "set", id: bale.id, x: def.x, y: def.y });
        this.scrap(bale);
        continue;
      }
      // Only what is coming down on it: not what it has just thrown, still on its way up.
      const v = this.eggBody.linvel();
      if (this.flight || this.time < jelly.threw + 0.3 || v.y * cos - v.x * sin > 0.5 || !on(p, 0.1, 0.7)) continue;
      // One that keeps getting him back has had enough the third time, and splits.
      const index = this.jells.indexOf(jelly);
      jelly.again = this.lastJelly === index ? jelly.again + 1 : 1;
      this.lastJelly = index;
      if (jelly.again >= 3) {
        jelly.set = true;
        this.events.push({ type: "set", id: -1, x: def.x, y: def.y });
        continue;
      }
      jelly.threw = this.time;
      this.events.push({ type: "boing", x: def.x, y: def.y });
      this.launch({ x: def.x - sin * 0.6, y: def.y + cos * 0.6 }, def.toss);
    }
  }

  /** A bale on a pie's pan opens it, and the blackbirds take whoever is on the crust. */
  private flock(): void {
    const p = this.eggBody.translation();
    for (const pie of this.pasties) {
      const def = pie.def;
      if (pie.openAt >= 0) continue;
      const on = this.laid(pie.pan).length > 0;
      if (!on) continue;
      pie.openAt = this.time;
      if (pie.crust) {
        this.soft.delete(pie.crust.handle);
        this.seats.delete(pie.crust.handle);
        this.world.removeCollider(pie.crust, true);
        pie.crust = null;
      }
      const took = this.phase === "run" && Math.abs(p.x - def.x) < def.w / 2 && p.y > def.y && p.y < def.y + 1.6;
      this.events.push({ type: "birds", took, x: def.x, y: def.y });
      if (took) {
        this.flight = { def, from: { x: p.x, y: p.y }, at: this.time };
        this.eggBody.setGravityScale(0, true);
        this.eggBody.setLinearDamping(0);
      }
    }
    const flight = this.flight;
    if (!flight || this.phase !== "run") return;
    // Up and over, slow at each end.
    const k = Math.min(1, (this.time - flight.at) / FLOCK);
    const e = k * k * (3 - 2 * k);
    const { x, y } = along([flight.from, ...flight.def.way], e);
    this.eggBody.setTranslation({ x, y, z: 0 }, true);
    this.eggBody.setLinvel({ x: 0, y: 0, z: 0 }, true);
    this.eggBody.setAngvel({ x: 0, y: 0, z: Math.sin(this.time * 5) * 0.8 }, true);
    this.last = { x: 0, y: 0 };
    this.idle = 0;
    this.warned = false;
    this.softUntil = this.time + SOFT_GRACE * 2;
    if (k < 1) return;
    this.flight = null;
    this.eggBody.setGravityScale(1, true);
    this.events.push({ type: "drop", x, y });
  }

  /** A boxing glove hits whatever comes down in front of it, and is then a while winding back. */
  private punch(): void {
    const p = this.eggBody.translation();
    this.fists.forEach((fist, index) => {
      const def = fist.def;
      if (this.time < fist.readyAt) return;
      if (!fist.told) {
        fist.told = true;
        this.events.push({ type: "wound", glove: index, x: def.x, y: def.y });
      }
      const front = (at: { x: number; y: number }, slack: number): boolean => {
        const out = (at.x - def.x) * def.side;
        return out > def.near - slack && out < def.far + slack && Math.abs(at.y - def.y) < 0.4 + slack;
      };
      if (this.phase === "run" && !this.flight && front(p, 0)) {
        fist.readyAt = this.time + WIND;
        fist.hitAt = this.time;
        fist.told = false;
        this.events.push({ type: "punch", what: "egg", glove: index, x: def.from.x, y: def.from.y });
        this.launch(def.from, def.toss);
        return;
      }
      const bale = this.live.find((each) => !each.held && front(each.body.translation(), 0.2));
      if (!bale) return;
      const at = bale.body.translation();
      fist.readyAt = this.time + WIND;
      fist.hitAt = this.time;
      fist.told = false;
      this.events.push({ type: "punch", what: "bale", glove: index, x: at.x, y: at.y });
      this.scrap(bale);
    });
  }

  /**
   * The cat. Woken, she has the first bale that lands on her floor after that; and with none,
   * once she is up, she has him.
   */
  private prowl(): void {
    const p = this.eggBody.translation();
    for (const cat of this.mousers) {
      const def = cat.def;
      const within = (at: { x: number; y: number }): boolean => at.x > def.x0 && at.x < def.x1 && at.y > def.y0 && at.y < def.y1;
      const egg = this.phase === "run" && !this.flight && within(p);
      if (cat.state === "asleep") {
        if (this.phase !== "run" || (this.flungAt < 0 && !egg)) continue;
        cat.state = "awake";
        cat.since = this.time;
        cat.wokeAt = this.time;
        this.events.push({ type: "wake", x: cat.x, y: cat.y });
        continue;
      }
      if (cat.state === "awake") {
        const bale = this.live.find((each) => !each.held && each.born > cat.wokeAt - CAT_NAP && within(each.body.translation()));
        if (!bale && !(egg && this.time >= cat.wokeAt + CAT_STIR)) continue;
        cat.state = "leap";
        cat.since = this.time;
        cat.from = { x: cat.x, y: cat.y };
        cat.prey = bale ?? "egg";
        this.events.push({ type: "leap", at: bale ? "bale" : "egg", x: cat.x, y: cat.y });
        continue;
      }
      if (cat.state !== "leap" || cat.prey === null) continue;
      // She comes down where it is, not where it was.
      const gone = cat.prey !== "egg" && !this.live.includes(cat.prey);
      const at = gone ? { x: cat.x, y: cat.y } : cat.prey === "egg" ? p : cat.prey.body.translation();
      const part = Math.min(1, (this.time - cat.since) / CAT_LEAP);
      if (!gone) {
        cat.x = cat.from.x + (at.x - cat.from.x) * part;
        cat.y = cat.from.y + (at.y - cat.from.y) * part;
      }
      if (gone) {
        // What she was after has burst under her: she is where she is, and looking about again.
        cat.state = "awake";
        cat.prey = null;
        continue;
      }
      if (part < 1) continue;
      if (cat.prey !== "egg") {
        this.events.push({ type: "fetch", id: cat.prey.id, x: at.x, y: at.y });
        this.scrap(cat.prey);
        cat.state = "fed";
        cat.since = this.time;
        cat.prey = null;
        continue;
      }
      cat.since = this.time;
      cat.prey = null;
      if (!egg) {
        // He is off her floor before she is down: she sits and looks after him.
        cat.state = "sat";
        continue;
      }
      cat.state = "sat";
      this.events.push({ type: "pounce", x: p.x, y: p.y });
      this.phase = "broken";
      this.cracks = SHELL + 1;
      this.events.push({ type: "broken", x: p.x, y: p.y });
    }
  }

  /** An egg trap goes for whatever comes to rest in its nest: and then its bar is a lid on it. */
  private bite(): void {
    const p = this.eggBody.translation();
    for (const trap of this.decoys) {
      if (trap.sprungAt >= 0) continue;
      const def = trap.def;
      const within = (at: { x: number; y: number }): boolean => at.x > def.x0 && at.x < def.x1 && at.y > def.floor && at.y < Math.min(def.y0, def.y1) + 0.25;
      const egg = this.phase === "run" && within(p);
      if (egg && trap.inside === 0) this.events.push({ type: "lure", x: p.x, y: p.y });
      trap.inside = egg ? trap.inside + STEP : 0;
      const bale = this.live.find((each) => !each.held && within(each.body.translation()));
      if (!bale && trap.inside < TRAP_BEAT) continue;
      trap.sprungAt = this.time;
      trap.by = egg ? "egg" : "bale";
      const lid = slab(def.x0 - 0.02, def.y0, def.x1 + 0.02, def.y1, 0.14, "iron");
      this.world.createCollider(RAPIER.ColliderDesc.cuboid(lid.w / 2, lid.h / 2, 1).setTranslation(lid.x, lid.y, 0).setRotation(quat(lid.turn)).setFriction(0.8).setRestitution(0), this.ground);
      this.events.push({ type: "snap", by: trap.by, x: (def.x0 + def.x1) / 2, y: def.floor });
      if (bale) this.scrap(bale);
      if (!egg) continue;
      this.phase = "broken";
      this.cracks = SHELL + 1;
      this.events.push({ type: "broken", x: p.x, y: p.y });
    }
  }

  /** The switch: he has only to pass in front of it. */
  private flick(): void {
    if (this.phase !== "run" || this.darkAt >= 0) return;
    const p = this.eggBody.translation();
    for (const def of this.level.switches) {
      const out = (p.x - def.x) * def.side;
      if (out < 0 || out > def.reach || Math.abs(p.y - def.y) > def.tall) continue;
      this.darkAt = this.time;
      this.events.push({ type: "dark", x: def.x, y: def.y });
      return;
    }
  }

  /** Mice, in the dark: every bale there is, they have in `GNAW` seconds, wherever it is and whatever is on it. */
  private gnaw(): void {
    if (!this.dark) return;
    for (let index = this.live.length - 1; index >= 0; index -= 1) {
      const bale = this.live[index]!;
      if (this.time - Math.max(bale.born, this.darkAt) < GNAW) continue;
      const at = bale.body.translation();
      this.events.push({ type: "gnawed", id: bale.id, fan: this.blowers.some((fan) => this.mouthed(fan.def, at)), x: at.x, y: at.y });
      this.scrap(bale);
    }
  }

  /** Whether something at this place is in the mouth of this fan. */
  private mouthed(def: FanDef, at: { x: number; y: number }): boolean {
    if (def.up) return Math.abs(at.x - def.x) < 0.7 && at.y > def.y - 0.1 && at.y < def.y + 1.1;
    const out = (at.x - def.x) * def.side;
    return out > -0.2 && out < BALE_W + 0.2 && Math.abs(at.y - def.y) < 0.75;
  }

  /** A fan blows across the room, and he goes with it while he is in its wind. A bale in its mouth stops it. */
  private blow(): void {
    const p = this.eggBody.translation();
    this.aloft = false;
    for (const fan of this.blowers) {
      const def = fan.def;
      let choked: boolean;
      if (fan.pan) {
        // Clockwork: each bale on its pan is so many seconds of wind, and the winding uses it up.
        const bale = this.pressed(fan.pan);
        if (bale) {
          bale.spent = true;
          if (fan.load && this.live.includes(fan.load)) this.scrap(fan.load);
          fan.load = bale;
          fan.until = this.time + FAN_RUN;
        }
        choked = this.time >= fan.until;
        if (choked && fan.load) {
          if (this.live.includes(fan.load)) this.scrap(fan.load);
          fan.load = null;
        }
      } else {
        choked = this.live.some((bale) => this.mouthed(def, bale.body.translation()));
      }
      if (choked !== fan.choked) {
        fan.choked = choked;
        this.events.push({ type: "fan", on: !choked, wound: fan.pan !== null, x: def.x, y: def.y });
      }
      if (choked || this.phase !== "run") continue;
      if (def.up) {
        if (Math.abs(p.x - def.x) > def.tall || p.y < def.y) continue;
        // Over its mouth he is its to hold up, as far above its wind as it has thrown him.
        // Held down in its wind, under a bale say, he is not bobbing: he is stuck, and the hook is as quick there as anywhere.
        const rising = this.eggBody.linvel();
        if (Math.abs(rising.y) > 1) this.bobAt = this.time;
        if (this.time - this.bobAt < HOVER_PINNED) this.aloft = true;
        if (p.y > def.y + def.reach) continue;
        // It holds him over its mouth: what he had of going sideways is soon gone, unless something keeps blowing him.
        this.eggBody.setLinvel({ x: rising.x * (1 - UPDRAUGHT_HOLD * STEP), y: rising.y + UPDRAUGHT * STEP, z: 0 }, true);
        continue;
      }
      const out = (p.x - def.x) * def.side;
      if (out < 0 || out > def.reach || Math.abs(p.y - def.y) > def.tall) continue;
      const v = this.eggBody.linvel();
      this.eggBody.setLinvel({ x: v.x + def.side * FAN_BLOW * STEP, y: v.y, z: 0 }, true);
    }
  }

  /** A toaster pops `POP` seconds after a bale goes in, and throws whoever is on the bale straight up. */
  private toast(): void {
    const p = this.eggBody.translation();
    for (const rack of this.racks) {
      const def = rack.def;
      if (rack.bale && !this.live.includes(rack.bale)) rack.bale = null;
      if (!rack.bale) {
        const bale = this.live.find((each) => {
          const at = each.body.translation();
          return !each.spent && Math.abs(at.x - def.x) < def.w / 2 && at.y > def.floor && at.y < def.rim + 0.1 && Math.abs(each.body.linvel().y) < 0.5;
        });
        if (!bale) continue;
        bale.spent = true;
        rack.bale = bale;
        rack.popAt = this.time + POP;
        this.events.push({ type: "lever", id: bale.id, x: def.x, y: def.rim });
      }
      if (this.time < rack.popAt) continue;
      const took = this.phase === "run" && !this.flight && Math.abs(p.x - def.x) < def.w / 2 && p.y > def.floor && p.y < def.rim + 1.1;
      this.events.push({ type: "pop", took, x: def.x, y: def.rim });
      this.scrap(rack.bale);
      rack.bale = null;
      if (took) this.launch({ x: def.x, y: p.y }, { x: 0, y: POP_TOSS });
    }
  }

  /** Whether he is in the bore of this cannon. */
  private bored(gun: (typeof this.guns)[number]): boolean {
    if (this.phase !== "run") return false;
    const p = this.eggBody.translation();
    const dx = p.x - gun.def.breech.x;
    const dy = p.y - gun.def.breech.y;
    const along = dx * gun.u.x + dy * gun.u.y;
    const off = -dx * gun.u.y + dy * gun.u.x;
    return along > -0.6 && along < gun.length + 0.15 && Math.abs(off) < gun.def.bore / 2;
  }

  /**
   * A dart gun goes off when a bale comes down on its pan. Its dart goes straight, at one
   * speed, and nothing pulls it down. Balloons it pops; him it takes with it; and the first
   * solid thing stops it, straw too.
   */
  /** Where something is on a see-saw floor: how far along it from the pivot, and how far above its top face. */
  private onRocker(rocker: { def: TiltDef; turn: number }, at: { x: number; y: number }): { along: number; up: number } {
    const cos = Math.cos(rocker.turn);
    const sin = Math.sin(rocker.turn);
    return { along: (at.x - rocker.def.x) * cos + (at.y - rocker.def.y) * sin, up: (at.y - rocker.def.y) * cos - (at.x - rocker.def.x) * sin };
  }

  /** A see-saw floor goes over when there is a loose bale on its right half, and comes back when there is not. */
  private teeter(): void {
    for (const rocker of this.rockers) {
      const def = rocker.def;
      const now = this.live.some((bale) => {
        if (!bale.body.isDynamic() || bale.held) return false;
        const q = this.onRocker(rocker, bale.body.translation());
        return q.along > 0.3 && q.along < def.right && q.up > 0 && q.up < 0.8;
      });
      // A bale on its way past is not a bale on the floor: it has to have been there a moment.
      rocker.since = now === rocker.laden ? 0 : rocker.since + STEP;
      const laden = rocker.since >= TEETER_SURE ? now : rocker.laden;
      if (laden !== rocker.laden) {
        rocker.laden = laden;
        rocker.since = 0;
        this.events.push({ type: "teeter", laden, x: def.x, y: def.y });
        // What he was waiting for has happened, one way or the other: the hook starts again.
        this.idle = 0;
        this.warned = false;
      }
      const want = (laden ? -1 : 1) * Math.atan(def.slope);
      const most = TEETER * STEP;
      const next = rocker.turn + Math.max(-most, Math.min(most, want - rocker.turn));
      if (next === rocker.turn) continue;
      rocker.turn = next;
      rocker.body.setNextKinematicRotation(quat(next));
    }
  }

  /** A bale on a stove's pan is gone, and the stove breathes fire: what loose straw is in front of it is alight, and then ash. */
  private stoke(): void {
    for (const oven of this.ovens) {
      const fuel = this.pressed(oven.pan);
      if (fuel) {
        this.scrap(fuel);
        oven.firedAt = this.time;
        this.events.push({ type: "stoke", x: oven.def.x, y: oven.def.y });
      }
      if (oven.firedAt < 0 || this.time > oven.firedAt + FLAME) continue;
      const reach = oven.def.reach;
      for (const bale of this.live) {
        if (!bale.body.isDynamic() || bale.held || bale.lit >= 0) continue;
        const at = bale.body.translation();
        if (at.x < reach.x0 || at.x > reach.x1 || at.y < reach.y0 || at.y > reach.y1) continue;
        bale.lit = this.time;
        this.singed.add(bale);
        this.events.push({ type: "kindle", id: bale.id, kettle: false, x: at.x, y: at.y });
        // Something is being done about where he is: the hook starts again.
        this.idle = 0;
        this.warned = false;
      }
    }
    for (const bale of [...this.singed]) {
      if (!this.live.includes(bale)) {
        this.singed.delete(bale);
      } else if (this.time >= bale.lit + SINGE) {
        const at = bale.body.translation();
        this.events.push({ type: "ash", id: bale.id, x: at.x, y: at.y });
        this.scrap(bale);
        this.singed.delete(bale);
      }
    }
  }

  private shoot(): void {
    for (const gun of this.darters) {
      const bale = this.pressed(gun.pan);
      if (!bale) continue;
      this.scrap(bale);
      gun.firedAt = this.time;
      this.pins.push({ id: this.nextPin, x: gun.def.x, y: gun.def.y, u: gun.u, riding: false, far: 0 });
      this.nextPin += 1;
      this.events.push({ type: "dart", x: gun.def.x, y: gun.def.y });
    }
    if (this.pins.length === 0) return;
    const level = this.level;
    const solid = (collider: RAPIER.Collider): boolean =>
      collider.handle !== this.eggCollider.handle && !this.weights.has(collider.handle) && !this.rails.has(collider.handle) && !this.bores.has(collider.handle) && !this.rubber.has(collider.handle);
    for (let index = this.pins.length - 1; index >= 0; index -= 1) {
      const pin = this.pins[index]!;
      let stopped = false;
      // In two goes a step, so that nothing thin is stepped over.
      for (let part = 0; part < 2 && !stopped; part += 1) {
        const x = pin.x + (pin.u.x * DART * STEP) / 2;
        const y = pin.y + (pin.u.y * DART * STEP) / 2;
        // With him on its nose it is as wide as he is, near enough: but not until it has lifted him clear of where he sat.
        const wide = pin.riding && pin.far > DART_CLEAR ? 0.3 : 0.1;
        if (pin.riding) pin.far += (DART * STEP) / 2;
        const struck = this.world.intersectionWithShape({ x, y, z: 0 }, quat(0), new RAPIER.Ball(wide), undefined, undefined, undefined, undefined, solid);
        if (struck || x < level.left + wide || x > level.right - wide || y > level.top - wide || y < level.bottom) {
          stopped = true;
          // A dart with nobody on it knocks a loose bale flying, the way it was going. With him on it, it only stops there.
          const hit = struck && !pin.riding ? this.live.find((each) => each.collider.handle === struck.handle) : undefined;
          if (hit && hit.body.isDynamic() && !hit.held) {
            hit.body.setLinvel({ x: pin.u.x * DART_KNOCK, y: pin.u.y * DART_KNOCK, z: 0 }, true);
            hit.body.setAngvel({ x: 0, y: 0, z: 0 }, true);
            this.events.push({ type: "clout", id: hit.id, x, y });
          }
          break;
        }
        pin.x = x;
        pin.y = y;
        for (const balloon of this.bladders) {
          if (!balloon.collider || Math.hypot(x - balloon.def.x, y - balloon.def.y) > balloon.def.r + (pin.riding ? EGG.blunt : 0.1)) continue;
          this.world.removeCollider(balloon.collider, true);
          this.soft.delete(balloon.collider.handle);
          balloon.collider = null;
          // If it was the one he was sat on he is on his way again, and the hook starts afresh.
          const sat = this.eggBody.translation();
          if (Math.hypot(sat.x - balloon.def.x, sat.y - balloon.def.y) < balloon.def.r + 0.6) {
            this.idle = 0;
            this.warned = false;
          }
          if (balloon.load) {
            this.world.removeCollider(balloon.load, true);
            this.soft.delete(balloon.load.handle);
            balloon.load = null;
            const id = this.nextId;
            this.nextId += 1;
            this.land({ id, x: balloon.def.x, y: balloon.def.y - balloon.def.r - (balloon.def.drop ?? BALLOON_DROP), turn: balloon.def.tilt ?? 0, at: this.time }, true);
          }
          this.events.push({ type: "balloon", bale: balloon.def.bale === true, x: balloon.def.x, y: balloon.def.y });
        }
        const p = this.eggBody.translation();
        const going = this.eggBody.linvel();
        if (!pin.riding && !this.riding && !this.flight && this.phase === "run" && Math.hypot(going.x, going.y) < DART_CATCH && Math.hypot(x - p.x, y - p.y) < EGG.sharp + 0.1) {
          pin.riding = true;
          this.riding = true;
          this.eggBody.setGravityScale(0, true);
          this.eggBody.setLinearDamping(0);
          this.events.push({ type: "ride", x, y });
        }
      }
      if (pin.riding && this.phase === "run") {
        // He goes where it goes, and nothing he passes is a knock.
        this.eggBody.setTranslation({ x: pin.x, y: pin.y, z: 0 }, true);
        this.eggBody.setLinvel({ x: 0, y: 0, z: 0 }, true);
        this.eggBody.setAngvel({ x: 0, y: 0, z: 0 }, true);
        this.last = { x: 0, y: 0 };
        this.idle = 0;
        this.warned = false;
        this.softUntil = this.time + SOFT_GRACE * 2;
      }
      if (!stopped) continue;
      this.pins.splice(index, 1);
      this.spent.push({ x: pin.x, y: pin.y, turn: Math.atan2(pin.u.y, pin.u.x) });
      if (pin.riding) {
        this.riding = false;
        this.eggBody.setGravityScale(1, true);
        this.flungAt = this.time;
      }
      this.events.push({ type: "thunk", let: pin.riding, x: pin.x, y: pin.y });
    }
  }

  /**
   * A cannon goes off when a bale comes down on its pan, and the bale is gone with the bang.
   * The first time, it is the ball; after that, whoever is in the barrel, or nothing.
   */
  private fire(): void {
    const p = this.eggBody.translation();
    const end = (): void => {
      this.phase = "broken";
      this.cracks = SHELL + 1;
      this.events.push({ type: "broken", x: p.x, y: p.y });
    };
    for (const gun of this.guns) {
      const def = gun.def;
      const bale = this.pressed(gun.pan);
      if (!bale) continue;
      this.scrap(bale);
      gun.firedAt = this.time;
      const aboard = this.bored(gun);
      const from = { x: def.muzzle.x + gun.u.x * 0.5, y: def.muzzle.y + gun.u.y * 0.5 };
      if (gun.ball) {
        gun.ball = false;
        this.events.push({ type: "shot", what: "ball", x: from.x, y: from.y });
        this.shots.push({ id: this.nextShot, x: from.x, y: from.y, vx: gun.u.x * SHOT, vy: gun.u.y * SHOT });
        this.nextShot += 1;
        // In there with the ball, he goes out in front of it.
        if (aboard) end();
      } else if (aboard) {
        this.events.push({ type: "shot", what: "egg", x: from.x, y: from.y });
        this.launch(from, { x: gun.u.x * SHOT, y: gun.u.y * SHOT });
      } else {
        this.events.push({ type: "shot", what: "none", x: from.x, y: from.y });
      }
    }
    const round = new RAPIER.Ball(BALL_R * 0.8);
    for (let index = this.shots.length - 1; index >= 0; index -= 1) {
      const shot = this.shots[index]!;
      shot.vy -= this.g * STEP;
      shot.x += shot.vx * STEP;
      shot.y += shot.vy * STEP;
      // A crate is matchwood, and what was in it is the player's.
      for (const crate of this.boxes) {
        const box = crate.def;
        if (!crate.whole || Math.abs(shot.x - box.x) > box.half + BALL_R * 0.6 || Math.abs(shot.y - box.y) > box.half + BALL_R * 0.6) continue;
        if (crate.collider) this.world.removeCollider(crate.collider, true);
        crate.collider = null;
        crate.whole = false;
        this.balesLeft += box.bales;
        this.gained += box.bales;
        this.events.push({ type: "crate", bales: box.bales, by: "ball", x: box.x, y: box.y });
      }
      if (this.phase === "run" && !this.flight && Math.hypot(shot.x - p.x, shot.y - p.y) < BALL_R + EGG.wide) {
        end();
        continue;
      }
      const struck = this.world.intersectionWithShape(
        { x: shot.x, y: shot.y, z: 0 },
        quat(0),
        round,
        undefined,
        undefined,
        undefined,
        undefined,
        (collider) => collider.handle !== this.eggCollider.handle && !this.weights.has(collider.handle) && !this.rails.has(collider.handle) && !this.bores.has(collider.handle),
      );
      const bale = struck ? this.live.find((each) => each.collider.handle === struck.handle) : undefined;
      if (bale) {
        // Straw does not stop it.
        const at = bale.body.translation();
        this.events.push({ type: "holed", id: bale.id, x: at.x, y: at.y });
        this.scrap(bale);
        continue;
      }
      const level = this.level;
      if (!struck && shot.x > level.left - 1 && shot.x < level.right + 1 && shot.y > level.bottom - 1) continue;
      this.shots.splice(index, 1);
      this.events.push({ type: "thud", x: shot.x, y: shot.y });
    }
  }

  /**
   * The sky falls, in its own places and in its own time. A pot that comes down on a bale is the
   * end of both; one that comes down on him is the end of him.
   */
  private rain(): void {
    const level = this.level;
    if (level.skies.length === 0) return;
    this.sky += STEP;
    level.skies.forEach((def, column) => {
      while (this.sky >= def.first + this.dropped[column]! * def.every) {
        const count = this.dropped[column]!;
        this.dropped[column] = count + 1;
        this.falling.push({ id: this.nextPot, column, kind: (count + column * 2) % 4, x: def.x, y: level.top + 0.6 });
        this.nextPot += 1;
      }
    });
    const p = this.eggBody.translation();
    const ball = new RAPIER.Ball(POT_R * 0.8);
    for (let index = this.falling.length - 1; index >= 0; index -= 1) {
      const pot = this.falling[index]!;
      pot.y -= POT_FALL * STEP;
      let hit: "floor" | "bale" | "egg" | "pan" | null = null;
      const struck = this.world.intersectionWithShape(
        { x: pot.x, y: pot.y, z: 0 },
        quat(0),
        ball,
        undefined,
        undefined,
        undefined,
        undefined,
        (collider) => collider.handle !== this.eggCollider.handle && !this.weights.has(collider.handle) && !this.rails.has(collider.handle),
      );
      const bale = struck ? this.live.find((each) => each.collider.handle === struck.handle) : undefined;
      if (bale) {
        hit = "bale";
        this.scrap(bale);
      } else if (struck) {
        hit = "floor";
      } else if (this.phase === "run" && !this.flight && Math.hypot(pot.x - p.x, (pot.y - p.y) * 0.85) < POT_R + EGG.wide) {
        hit = "egg";
      } else if (level.pits.some((pit) => Math.abs(pot.x - pit.x) < pit.w / 2 + 0.2 && pot.y < pit.pan + 0.25 && pot.y > pit.pan - 0.6)) {
        hit = "pan";
      } else if (pot.y < level.bottom) {
        hit = "floor";
      }
      if (!hit) continue;
      this.falling.splice(index, 1);
      this.downAt[pot.column] = this.sky;
      this.events.push({ type: "pot", hit, column: pot.column, kind: pot.kind, x: pot.x, y: pot.y });
      if (hit !== "egg") continue;
      this.phase = "broken";
      this.cracks = SHELL + 1;
      this.events.push({ type: "broken", x: p.x, y: p.y });
    }
  }

  /** A bale that is no more: burst, or thrown off a brake. */
  /** A hamper is only withies and straw: he is through it without feeling it, and what was in it is the player's. */
  private gather(): void {
    if (this.phase !== "run") return;
    const p = this.eggBody.translation();
    for (const crate of this.boxes) {
      const box = crate.def;
      if (!box.wicker || !crate.whole || Math.abs(p.x - box.x) > box.half + 0.35 || Math.abs(p.y - box.y) > box.half + 0.45) continue;
      crate.whole = false;
      this.balesLeft += box.bales;
      this.gained += box.bales;
      this.events.push({ type: "crate", bales: box.bales, by: "egg", x: box.x, y: box.y });
    }
  }

  /** A pail that a bale has tipped pours, and what it pours does its work on him once: when he is under it and has a use for it. */
  private pour(): void {
    const p = this.eggBody.translation();
    for (const pail of this.tippers) {
      const def = pail.def;
      if (pail.done || pail.from < 0 || this.time < pail.from || this.phase !== "run") continue;
      if (Math.abs(p.x - def.x) > def.w / 2 || p.y > def.y || p.y < def.y - def.drop) continue;
      if (def.pours === "gold") {
        if (this.gilt) continue;
        this.gilt = true;
        this.events.push({ type: "gilt", x: p.x, y: p.y });
      } else {
        if (this.cracks === 0) continue;
        this.cracks -= 1;
        this.events.push({ type: "mend", cracks: this.cracks, x: p.x, y: p.y });
      }
      pail.done = true;
    }
  }

  /**
   * A keg's fuse is lit by a bale on its pan, which is gone with the spark; and when the fuse
   * has burnt down the keg goes off, and takes its plank with it. What is near is shaken:
   * a bale stuck to a wall comes off it, a loose one is thrown, and he is cracked and thrown.
   */
  private fuse(): void {
    for (const cask of this.powder) {
      const def = cask.def;
      if (cask.litAt < 0) {
        const bale = this.pressed(cask.pan);
        if (!bale) continue;
        this.scrap(bale);
        cask.litAt = this.time;
        // The handle is down, and stays down: what lands on it after this lands that much lower.
        cask.pan.setTranslationWrtParent({ x: def.pan.x, y: def.pan.y - 0.05 - PLUNGE, z: 0 });
        this.events.push({ type: "fuse", x: def.pan.x, y: def.pan.y });
        continue;
      }
      if (!cask.plank || this.time < cask.litAt + FUSE) continue;
      this.world.removeCollider(cask.plank, true);
      cask.plank = null;
      const thrown = (at: { x: number; y: number }, reach: number): { x: number; y: number } | null => {
        const away = { x: at.x - def.x, y: at.y - def.y };
        const far = Math.hypot(away.x, away.y);
        if (far > reach) return null;
        // Harder the nearer; and something right on it goes straight up.
        const push = (KEG_SHOVE * (1 - (0.6 * far) / reach)) / Math.max(far, 0.05);
        return far > 0.05 ? { x: away.x * push, y: away.y * push + 2 } : { x: 0, y: KEG_SHOVE };
      };
      for (const bale of this.live) {
        if (bale.held || bale.tank) continue;
        const at = bale.body.translation();
        const toss = thrown(at, KEG_SHAKE);
        if (!toss) continue;
        if (bale.stuck) {
          bale.stuck = false;
          bale.body.setBodyType(RAPIER.RigidBodyType.Dynamic, true);
          this.events.push({ type: "shaken", id: bale.id, x: at.x, y: at.y });
          // Off the wall, and no more than that.
          bale.body.setLinvel({ x: toss.x * 0.25, y: 1, z: 0 }, true);
          continue;
        }
        bale.body.setLinvel({ x: toss.x, y: toss.y, z: 0 }, true);
        bale.body.setAngvel({ x: 0, y: 0, z: -toss.x }, true);
      }
      const p = this.eggBody.translation();
      const toss = this.phase === "run" && !this.flight ? thrown(p, KEG_BLAST) : null;
      this.events.push({ type: "bang", near: toss !== null, x: def.x, y: def.y });
      if (!toss) continue;
      const v = this.eggBody.linvel();
      this.eggBody.setLinvel({ x: v.x + toss.x, y: Math.max(v.y, 0) + toss.y, z: 0 }, true);
      this.knockUntil = this.time + KNOCK_GRACE;
      if (this.gilt) {
        this.gilt = false;
        this.events.push({ type: "flake", x: p.x, y: p.y });
        continue;
      }
      this.cracks += 1;
      if (this.cracks > SHELL) {
        this.phase = "broken";
        this.events.push({ type: "broken", x: p.x, y: p.y });
        return;
      }
      this.events.push({ type: "crack", cracks: this.cracks, x: p.x, y: p.y });
    }
  }

  private scrap(bale: Bale): void {
    this.soft.delete(bale.collider.handle);
    this.world.removeRigidBody(bale.body);
    this.live.splice(this.live.indexOf(bale), 1);
  }

  /**
   * A flap lets him up and not down. It stands open while he is under it and on his way up,
   * and it is shut again as soon as he is clear above it.
   */
  /**
   * A cistern. The sluice lets the water in; it rises to the lowest way out and runs out there.
   * A bale in it floats, and he can ride one up: at the way out it leans and he rolls off. One
   * with nobody on it does not wait for him: the water takes it out.
   */
  private flood(): void {
    const p = this.eggBody.translation();
    for (const tank of this.cisterns) {
      const def = tank.def;
      if (tank.openAt < 0) {
        const on = this.laid(tank.pan).length > 0;
        if (on) {
          tank.openAt = this.time;
          this.events.push({ type: "sluice", x: def.pan.x, y: def.pan.y });
        }
      }
      if (tank.openAt >= 0 && !tank.wet && this.time >= tank.openAt + RACE) {
        tank.wet = true;
        this.events.push({ type: "water", x: def.tap.x, y: def.tap.y });
      }

      // A bale stood in the mouth of the spout stops it, and stays where it is put.
      const side = def.spout.side;
      const face = side > 0 ? def.x1 : def.x0;
      if (tank.plug && !this.live.includes(tank.plug)) tank.plug = null;
      if (!tank.plug) {
        for (const bale of this.live) {
          if (bale.washed) continue;
          const at = bale.body.translation();
          const v = bale.body.linvel();
          const out = (at.x - face) * side;
          if (out < 0.05 || out > 0.75 || at.y < def.spout.lip || at.y > def.spout.top || Math.hypot(v.x, v.y) > 0.6) continue;
          tank.plug = bale;
          bale.body.setBodyType(RAPIER.RigidBodyType.Fixed, true);
          this.events.push({ type: "plug", id: bale.id, x: at.x, y: at.y });
          break;
        }
      }

      // The water comes up to the lowest way out, and no further.
      const out: "spout" | "weir" = tank.plug ? "weir" : "spout";
      const cap = (tank.plug ? def.weir : def.spout.lip) + 0.12;
      const before = tank.level;
      if (tank.wet) tank.level = tank.level < cap ? Math.min(cap, tank.level + RISE * STEP) : Math.max(cap, tank.level - RISE * 2 * STEP);
      tank.rising = tank.level !== before;
      const full = tank.wet && tank.level === cap;
      if (full && tank.over !== out) {
        tank.over = out;
        this.events.push({ type: "spill", over: out, x: out === "weir" ? (side > 0 ? def.x0 : def.x1) : face, y: cap });
      }
      if (!full) tank.over = null;

      // What is afloat: the top one rides at the top of the water, any others under it.
      const inside = this.live.filter((bale) => {
        if (bale.washed || bale === tank.plug) return false;
        const at = bale.body.translation();
        return at.x > def.x0 && at.x < def.x1 && at.y > def.floor && at.y < Math.max(def.weir, tank.level) + BALE_H;
      });
      for (const bale of inside) bale.tank = true;
      const afloat = inside.filter((bale) => bale.body.translation().y < tank.level + 0.35).sort((a, b) => b.body.translation().y - a.body.translation().y);
      const raft = afloat[0];
      const middle = (def.x0 + def.x1) / 2;
      const top = raft ? raft.body.translation().y + BALE_H / 2 : def.floor;
      tank.aboard = raft !== undefined && p.x > def.x0 - 0.2 && p.x < def.x1 + 0.2 && p.y > top - 0.2 && p.y < top + 1.5;
      // Towards the way out is down: he rolls off it and out.
      const way = out === "spout" ? side : -side;
      const lean = full && tank.aboard ? -way * RAFT_LEAN : 0;
      afloat.forEach((bale, under) => {
        const at = bale.body.translation();
        const want = tank.level - FLOAT_DEEP - under * (BALE_H + 0.02);
        if (want < def.floor + BALE_H / 2 + under * (BALE_H + 0.02)) return;
        const turn = turnOf(bale.body.rotation());
        const lay = under === 0 ? lean : 0;
        bale.body.setLinvel({ x: (middle - at.x) * 6, y: Math.max(-3, Math.min(1.6, (want - at.y) * 10)), z: 0 }, true);
        bale.body.setRotation(quat(turn + Math.max(-1.2 * STEP, Math.min(1.2 * STEP, lay - turn))), true);
        bale.body.setAngvel({ x: 0, y: 0, z: 0 }, true);
      });

      // Nobody on it, and the water running out past it: after a moment it goes too.
      if (tank.wash) {
        const going = tank.wash;
        if (this.time >= going.until || !this.live.includes(going.bale)) tank.wash = null;
        else going.bale.body.setLinvel({ x: going.way * 2.6, y: this.time < going.until - 0.75 ? 2.2 : 0, z: 0 }, true);
      }
      if (full && tank.aboard) tank.rode = true;
      tank.bob = full && raft && !tank.aboard && !tank.wash && !tank.rode ? tank.bob + STEP : 0;
      if (raft && tank.bob >= WASH) {
        const at = raft.body.translation();
        raft.washed = true;
        raft.tank = false;
        tank.wash = { bale: raft, until: this.time + 1, way };
        tank.bob = 0;
        this.events.push({ type: "wash", id: raft.id, over: out, x: at.x, y: at.y });
      }

      // Water is soft, and an egg does not float: he goes down in it slowly.
      const wading = tank.wet && tank.level > def.floor + 0.15 && p.x > def.x0 && p.x < def.x1 && p.y - 0.45 < tank.level && p.y > def.floor;
      if (wading) this.softUntil = Math.max(this.softUntil, this.time + 0.2);
      const under = wading && p.y < tank.level - 0.05;
      if (under) {
        const v = this.eggBody.linvel();
        this.eggBody.setLinvel({ x: v.x * 0.9, y: Math.max(v.y, -1.5), z: 0 }, true);
        if (!tank.under) this.events.push({ type: "splash", x: p.x, y: tank.level });
      }
      tank.under = under;
    }
  }

  private swing(): void {
    const p = this.eggBody.translation();
    const v = this.eggBody.linvel();
    for (const valve of this.valves) {
      const { x0, y0, x1, y1 } = valve.def;
      const within = p.x > Math.min(x0, x1) - 0.3 && p.x < Math.max(x0, x1) + 0.3;
      const top = y0 + ((y1 - y0) * (p.x - x0)) / (x1 - x0);
      if (!valve.open) {
        if (within && p.y < top - 0.25 && p.y > top - 2.5 && v.y > 2) valve.open = true;
      } else if (!within || p.y > top + 0.66 || (p.y < top - 0.25 && v.y <= 0)) {
        valve.open = false;
      }
      valve.collider.setEnabled(!valve.open);
    }
  }

  /** A plank goes no further than its stops, and when the seat end comes up against its stop, that is what throws him. */
  private stop(): void {
    for (const plank of this.planks) {
      const turn = turnOf(plank.body.rotation());
      const tip = plank.def.tip;
      const spin = plank.body.angvel().z;
      if (Math.abs(turn) > tip) {
        plank.body.setRotation(quat(Math.sign(turn) * tip), true);
        if (Math.sign(spin) === Math.sign(turn)) plank.body.setAngvel({ x: 0, y: 0, z: 0 }, true);
      }
      // The stop may be the far end meeting the floor a hair short of the limit: either counts.
      const raised = turn * plank.def.side;
      if (raised < 0) plank.up = false;
      if (!plank.up && raised >= tip - 0.04) {
        plank.up = true;
        const coming = Math.max(spin * plank.def.side, plank.spin);
        if (this.phase === "run") this.fling(plank.def, plank.hit > 0 ? (plank.def.throw ?? plank.hit * FLING_GAIN) : coming);
        if (plank.hit > 0 && plank.def.throw !== undefined && plank.lip) {
          // One with a seat that always throws alike stops dead when it has thrown.
          plank.body.setRotation(quat(plank.def.side * tip), true);
          plank.body.setAngvel({ x: 0, y: 0, z: 0 }, true);
        }
        plank.hit = 0;
      }
      // (Its groups, not setEnabled: a collider switched off on a moving body keeps its contacts.)
      plank.lip?.setCollisionGroups(this.time > plank.threw + 0.7 ? 0xffffffff : 0);
      plank.spin = spin * plank.def.side;
    }
  }

  /** The seat end has come up against its stop: whoever is in the seat goes. */
  private fling(def: SeesawDef, power: number): void {
    if (power < FLING_LEAST) return;
    const p = this.eggBody.translation();
    const turn = def.side * def.tip;
    const dx = p.x - def.x;
    const dy = p.y - def.y;
    const along = (dx * Math.cos(turn) + dy * Math.sin(turn)) * def.side;
    const above = -dx * Math.sin(turn) + dy * Math.cos(turn);
    // Off the end of a cushion with no lip he is already on his way down: the plank comes up past him.
    if (along < 0.1 || along > def.seat + 0.5 || above < 0 || above > 1.6) return;
    // One that always throws alike may throw harder than a falling bale ever could.
    const speed = def.throw ?? Math.min(FLING_TOP, power);
    this.eggBody.setLinvel({ x: -def.side * Math.sin(def.cast) * speed, y: Math.cos(def.cast) * speed, z: 0 }, true);
    this.eggBody.setAngvel({ x: 0, y: 0, z: def.side * Math.min(6, speed * 0.6) }, true);
    this.eggBody.setLinearDamping(0);
    // One that always throws alike throws from the middle of its seat, wherever in it he had got to.
    if (def.throw !== undefined && !def.pass) {
      this.eggBody.setTranslation({ x: def.x + def.side * (def.seat - 0.5) * Math.cos(def.tip), y: p.y, z: 0 }, true);
    }
    // He is going somewhere now: the hook that was coming for him has to start again.
    this.idle = 0;
    this.warned = false;
    this.flungAt = this.time;
    this.softUntil = this.time + SOFT_GRACE * 2;
    this.events.push({ type: "fling", speed });
  }

  /**
   * On a cushion with no lip he goes outward at a crawl, whatever he was doing before: it has
   * him as soon as he is over it, so that one who comes in fast does not skip half of it.
   */
  private wallow(): void {
    const p = this.eggBody.translation();
    for (const mat of this.level.mats) {
      if (p.x < Math.min(mat.x0, mat.x1) - 0.05 || p.x > Math.max(mat.x0, mat.x1) + 0.05) continue;
      const fall = (mat.y1 - mat.y0) / (mat.x1 - mat.x0);
      const above = p.y - (mat.y0 + fall * (p.x - mat.x0));
      if (above < 0.2 || above > 0.85) continue;
      // Towards its low end.
      const way = (mat.y1 > mat.y0 ? -1 : 1) * Math.sign(mat.x1 - mat.x0);
      const v = this.eggBody.linvel();
      this.eggBody.setLinvel({ x: way * mat.crawl, y: Math.min(v.y, 0.5), z: 0 }, true);
      this.eggBody.setAngvel({ x: 0, y: 0, z: (-way * mat.crawl) / EGG.wide }, true);
      this.softUntil = Math.max(this.softUntil, this.time + SOFT_GRACE);
    }
    // A see-saw floor is a feather bed too, and down is whichever end is down.
    for (const rocker of this.rockers) {
      const q = this.onRocker(rocker, p);
      if (q.along < -rocker.def.left - 0.05 || q.along > rocker.def.right + 0.05 || q.up < 0.2 || q.up > 0.85 || Math.abs(rocker.turn) < 0.04) continue;
      const way = rocker.turn > 0 ? -1 : 1;
      const v = this.eggBody.linvel();
      this.eggBody.setLinvel({ x: way * rocker.def.crawl, y: Math.min(v.y, 0.5), z: 0 }, true);
      this.eggBody.setAngvel({ x: 0, y: 0, z: (-way * rocker.def.crawl) / EGG.wide }, true);
      this.softUntil = Math.max(this.softUntil, this.time + SOFT_GRACE);
    }
    // A bale stuck in treacle is sticky on top as well: he goes down it at a crawl, and off its low end.
    for (const bale of this.live) {
      if (!bale.stuck) continue;
      const at = bale.body.translation();
      const turn = turnOf(bale.body.rotation());
      const along = (p.x - at.x) * Math.cos(turn) + (p.y - at.y) * Math.sin(turn);
      const up = (p.y - at.y) * Math.cos(turn) - (p.x - at.x) * Math.sin(turn);
      if (Math.abs(along) > BALE_W / 2 + 0.05 || up < BALE_H / 2 + 0.2 || up > BALE_H / 2 + 0.85) continue;
      const way = -Math.sign(turn);
      const v = this.eggBody.linvel();
      this.eggBody.setLinvel({ x: way * STICKY, y: Math.min(v.y, 0.5), z: 0 }, true);
      this.eggBody.setAngvel({ x: 0, y: 0, z: (-way * STICKY) / EGG.wide }, true);
      this.softUntil = Math.max(this.softUntil, this.time + SOFT_GRACE);
    }
    // A jelly with a bale in it has him as a feather bed would, and lets him off its low side.
    for (const jelly of this.jells) {
      if (!jelly.set) continue;
      const def = jelly.def;
      const along = (p.x - def.x) * Math.cos(def.turn) + (p.y - def.y) * Math.sin(def.turn);
      const up = (p.y - def.y) * Math.cos(def.turn) - (p.x - def.x) * Math.sin(def.turn);
      if (Math.abs(along) > def.w / 2 + 0.05 || up < 0.2 || up > 0.85) continue;
      const way = -Math.sign(def.turn);
      const v = this.eggBody.linvel();
      this.eggBody.setLinvel({ x: way * JELLY_CRAWL, y: Math.min(v.y, 0.5), z: 0 }, true);
      this.eggBody.setAngvel({ x: 0, y: 0, z: (-way * JELLY_CRAWL) / EGG.wide }, true);
      this.softUntil = Math.max(this.softUntil, this.time + SOFT_GRACE);
    }
    for (const plank of this.planks) {
      const def = plank.def;
      if (!def.pass) continue;
      const turn = turnOf(plank.body.rotation());
      const dx = p.x - def.x;
      const dy = p.y - def.y;
      const along = (dx * Math.cos(turn) + dy * Math.sin(turn)) * def.side;
      const above = -dx * Math.sin(turn) + dy * Math.cos(turn);
      if (along < -0.05 || along > def.seat + 0.1 || above < 0 || above > 1) continue;
      const v = this.eggBody.linvel();
      this.eggBody.setLinvel({ x: def.side * CRAWL * Math.cos(turn), y: Math.min(v.y, 0.5), z: 0 }, true);
      this.eggBody.setAngvel({ x: 0, y: 0, z: (-def.side * CRAWL) / EGG.wide }, true);
      this.softUntil = Math.max(this.softUntil, this.time + SOFT_GRACE);
    }
  }

  /** What he is touching that is soft, if anything; and which bales. */
  private touching(): { soft: boolean; seat: boolean; cushion: boolean; bales: Bale[] } {
    let soft = false;
    let seat = false;
    let cushion = false;
    const bales: Bale[] = [];
    this.world.contactPairsWith(this.eggCollider, (other) => {
      if (!this.soft.has(other.handle)) return;
      let contact = false;
      this.world.contactPair(this.eggCollider, other, (manifold) => {
        if (manifold.numContacts() > 0) contact = true;
      });
      if (!contact) return;
      soft = true;
      if (this.seats.has(other.handle)) seat = true;
      if (this.cushions.has(other.handle)) cushion = true;
      const bale = this.live.find((candidate) => candidate.collider.handle === other.handle);
      if (bale) bales.push(bale);
    });
    return { soft, seat, cushion, bales };
  }

  /** The one rule: a sharp change in his velocity is a knock, unless what did it was soft. */
  private feel(): void {
    const v = this.eggBody.linvel();
    const p = this.eggBody.translation();
    // Gravity's own share of the change is not a knock.
    const jolt = Math.hypot(v.x - this.last.x, v.y - this.last.y + this.g * STEP);
    const touch = this.touching();
    if (touch.soft) this.softUntil = Math.max(this.softUntil, this.time + SOFT_GRACE);
    // A padded seat holds him: he does not rock about in it.
    const held = touch.seat && this.time > this.flungAt + 0.5;
    this.inSeat = held;
    this.eggBody.setLinearDamping(held ? 4 : 0);
    this.eggBody.setAngularDamping(held ? 6 : 0.15);
    // A cushion with no lip to it only slows him: he wallows across it and off the end.
    if (this.time > this.flungAt + 0.5) this.wallow();
    if (jolt < CRACK) return;

    if (this.time <= this.softUntil) {
      this.events.push({ type: "soft", jolt, x: p.x, y: p.y });
      for (const bale of jolt >= BURST ? touch.bales.filter((each) => !each.tank && !each.held && !this.lying.has(each.id)) : []) {
        const at = bale.body.translation();
        this.events.push({ type: "burst", id: bale.id, x: at.x, y: at.y });
        this.scrap(bale);
        this.burst += 1;
        this.strawUntil = this.time + STRAW_GRACE;
      }
      return;
    }
    // A bale that burst under him a moment ago: he comes down on the floor in the middle of its straw.
    if (this.time <= this.strawUntil) {
      this.strawUntil = -1;
      this.events.push({ type: "soft", jolt, x: p.x, y: p.y });
      return;
    }
    if (this.time < this.knockUntil) return;
    this.knockUntil = this.time + KNOCK_GRACE;
    this.worst = Math.max(this.worst, jolt);
    this.events.push({ type: "knock", jolt, x: p.x, y: p.y });
    if (this.gilt) {
      // The gilt takes it, whatever it was, and is gone.
      this.gilt = false;
      this.events.push({ type: "flake", x: p.x, y: p.y });
      return;
    }
    this.cracks += jolt >= BREAK ? SHELL + 1 : 1;
    if (this.cracks > SHELL) {
      this.phase = "broken";
      this.events.push({ type: "broken", x: p.x, y: p.y });
    } else {
      this.events.push({ type: "crack", cracks: this.cracks, x: p.x, y: p.y });
    }
  }

  /** Where he has got to: the nest, a pan, or nowhere for too long. */
  private watch(): void {
    if (this.phase !== "run") return;
    const p = this.eggBody.translation();
    const v = this.eggBody.linvel();
    const level = this.level;

    // A loose bale that falls in a pan that burns them is gone, in smoke.
    for (const pit of level.pits) {
      if (!pit.burns) continue;
      for (const bale of [...this.live]) {
        if (!bale.body.isDynamic() || bale.held || bale.tank) continue;
        const at = bale.body.translation();
        if (Math.abs(at.x - pit.x) > pit.w / 2 + 0.25 || at.y > pit.y - 0.2 || at.y < pit.pan - 0.4) continue;
        this.events.push({ type: "scorch", id: bale.id, x: pit.x, y: pit.pan });
        this.scrap(bale);
      }
    }

    for (const pit of level.pits) {
      // Once he is down the hole he is in the pan: there is nowhere else the flue goes.
      // Under a pan that hangs in the air he is only passing by.
      if (Math.abs(p.x - pit.x) < pit.w / 2 + 0.1 && p.y < pit.y - 0.35 && p.y > pit.pan - 0.4) {
        this.phase = "fried";
        this.events.push({ type: "fried", x: pit.x, y: pit.pan });
        return;
      }
    }

    for (const rack of this.racks) {
      // Down in a toaster with no toast in it, he is on the wires.
      const def = rack.def;
      if (rack.bale || Math.abs(p.x - def.x) > def.w / 2 || p.y > def.floor + 0.85 || p.y < def.floor - 0.2) continue;
      this.phase = "fried";
      this.events.push({ type: "fried", x: def.x, y: def.floor });
      return;
    }

    const nest = level.nest;
    if (p.x > nest.x0 && p.x < nest.x1 && p.y > nest.y0 && p.y < nest.y1) {
      if (this.homeAt < 0) this.homeAt = this.time + 0.5;
      if (this.time >= this.homeAt) {
        this.phase = "home";
        this.events.push({ type: "home" });
        return;
      }
    } else {
      this.homeAt = -1;
    }

    // In a cage there is nothing to wait for: the hook is on its way down as he goes in.
    void v;
    // A pie with no crust and no birds in it is one more.
    const dished = this.pasties.some((pie) => pie.openAt >= 0 && !this.flight && Math.abs(p.x - pie.def.x) < pie.def.w / 2 && p.y > pie.def.y - pie.def.deep && p.y < pie.def.y + 0.35);
    if (dished || level.cages.some((cage) => p.x > cage.x0 && p.x < cage.x1 && p.y > cage.y0 && p.y < cage.y1)) {
      if (this.snared === 0) this.events.push({ type: "caged", x: p.x, y: p.y });
      this.snared += STEP;
      if (this.snared >= CAGE) {
        this.phase = "caught";
        this.events.push({ type: "caught" });
        return;
      }
    } else {
      this.snared = 0;
    }

    // Standing still, or rocking on the spot: either way he is getting nowhere. A door that is
    // carrying him round is taking him somewhere, however little he moves in it.
    const carried =
      this.gates.some((gate) => gate.state === "turning" && Math.hypot(p.x - gate.def.x, p.y - gate.def.y) < gate.def.r) ||
      this.cisterns.some((tank) => tank.aboard && tank.rising) ||
      this.hoists.some((hoist) => hoist.moving && (hoist.aboard || hoist.over)) ||
      this.flight !== null ||
      this.riding;
    // In a dumbwaiter's car, or in the bucket under a barrel's run, the hook is as slow to come as it is to a see-saw's seat.
    this.waiting =
      this.inSeat ||
      // In a wheel that is jammed, too: it is going nowhere until the rocket has gone.
      this.mills.some((mill) => mill.jam !== null && Math.hypot(p.x - mill.def.x, p.y - mill.def.y) < mill.def.r) ||
      this.hoists.some((hoist) => hoist.aboard) ||
      this.guns.some((gun) => this.bored(gun)) ||
      // In front of a dart gun he is waiting to be shot: anywhere along its line, however far off the gun is.
      this.darters.some((gun) => {
        const along = (p.x - gun.def.x) * gun.u.x + (p.y - gun.def.y) * gun.u.y;
        return along > -0.5 && Math.abs((p.x - gun.def.x) * gun.u.y - (p.y - gun.def.y) * gun.u.x) < 0.9;
      }) ||
      // On a see-saw floor that a bale is holding down he is waiting for the bale to be got rid of.
      this.rockers.some((rocker) => {
        if (!rocker.laden) return false;
        const q = this.onRocker(rocker, p);
        return q.along > -rocker.def.left && q.along < rocker.def.right + 0.5 && q.up > 0 && q.up < 1.6;
      }) ||
      // On a bale that was lying in the room he is waiting for it to be shot out from under him.
      this.live.some((bale) => {
        if (!this.lying.has(bale.id)) return false;
        const at = bale.body.translation();
        return Math.abs(p.x - at.x) < BALE_W / 2 + 0.3 && p.y > at.y && p.y < at.y + 1.3;
      }) ||
      // And sat on a balloon he is waiting for it to be popped.
      this.bladders.some((balloon) => balloon.collider !== null && Math.hypot(p.x - balloon.def.x, p.y - balloon.def.y) < balloon.def.r + 0.6) ||
      this.casks.some((cask) => p.x > cask.def.bucket.x0 && p.x < cask.def.bucket.x1 && p.y > cask.def.bucket.y0 && p.y < cask.def.bucket.y1);
    // Let down out of a wind tower's wind he is on his way again: the hook that was coming for him there starts afresh.
    if (this.wasAloft && !this.aloft) {
      this.idle = 0;
      this.warned = false;
      this.anchor = { x: p.x, y: p.y };
    }
    this.wasAloft = this.aloft;
    // Bobbing in a wind tower's wind is not getting anywhere: only going sideways out of it is.
    const still = !carried && (this.aloft ? Math.abs(p.x - this.anchor.x) < STILL : Math.hypot(p.x - this.anchor.x, p.y - this.anchor.y) < STILL);
    if (!still) this.anchor = { x: p.x, y: p.y };
    this.idle = still ? this.idle + STEP : 0;
    if (!still) this.warned = false;
    if (this.idle >= (this.aloft ? HOVER_WARN : this.waiting ? SEAT_WARN : IDLE_WARN) * this.forbear && !this.warned) {
      this.warned = true;
      this.events.push({ type: "warn" });
    }
    if (this.idle >= (this.aloft ? HOVER_IDLE : this.waiting ? SEAT_IDLE : IDLE) * this.forbear) {
      this.phase = "caught";
      this.events.push({ type: "caught" });
    }
  }

  /** Stars: there; there without a crack; there with bales to spare. */
  get stars(): number {
    if (this.phase !== "home") return 0;
    return 1 + (this.cracks === 0 ? 1 : 0) + (this.balesLeft >= this.level.spare ? 1 : 0);
  }
}
