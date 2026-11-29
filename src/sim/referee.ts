import { BALE_FLIGHT, Game, type GameEvent, type LevelDef } from "./kitchen";

/**
 * The referee: a player with no hands and no eyes, for any room at all. It is given a room and
 * nothing else: no script written for that room. It finds out for itself whether the room can
 * be got through without a crack, with how few bales, and how long there is to throw each one.
 *
 * It plays the way a person learns a room. Let him go and see what becomes of him; then try a
 * bale in every place a bale might matter, at every moment up to that, and keep the tries that
 * got him furthest; then do the same again from each of those. A room whose answer it cannot
 * find that way is a room that asks for something to be done with nothing to show for it, and
 * that is worth knowing about a room too.
 */

/** A bale thrown: when (seconds after he is let go), where, and what it was thrown at. */
export interface Tap {
  at: number;
  x: number;
  y: number;
  what: string;
}

/** What first went wrong in a go: a crack, or the end of him, or the hook; and when and where. */
export interface Trouble {
  type: "crack" | "broken" | "fried" | "caught" | "stuck";
  at: number;
  x: number;
  y: number;
}

export interface Outcome {
  phase: Game["phase"];
  time: number;
  cracks: number;
  stars: number;
  balesLeft: number;
  /** Nothing, in a go that got him home without a crack. */
  trouble: Trouble | null;
  /** How far he had travelled when that happened: what the referee counts as getting somewhere. */
  reach: number;
  /** The machines that went off before it, in order: what makes two goes the same go or not. */
  did: string;
}

/** Things that happen in a room which are a machine doing something, and not him or a bale just landing. */
const QUIET = new Set(["start", "throw", "bale", "soft", "knock", "burst", "warn", "empty", "thud", "splash", "pot", "crack", "broken", "fried", "caught", "home"]);

/** One go at a room with these bales thrown. With `whole`, it is played to the end; without, it stops at the first thing to go wrong. */
export function play(level: LevelDef, taps: Tap[], whole = false, limit = 60): Outcome {
  const game = new Game(level);
  const left = [...taps].sort((a, b) => a.at - b.at);
  let trouble: Trouble | null = null;
  let reach = 0;
  let before = game.egg;
  const did: string[] = [];
  game.start();
  while (!game.over && game.time < limit && (whole || !trouble)) {
    const due = left[0] && left[0].at <= game.time ? left.shift() : undefined;
    game.step(due ? { bale: { x: due.x, y: due.y } } : {});
    const egg = game.egg;
    if (!trouble) reach += Math.hypot(egg.x - before.x, egg.y - before.y);
    before = egg;
    for (const event of game.drain() as GameEvent[]) {
      if (!QUIET.has(event.type) && !trouble) did.push(event.type);
      if (trouble) continue;
      if (event.type === "crack" || event.type === "broken" || event.type === "fried") trouble = { type: event.type, at: game.time, x: event.x, y: event.y };
      if (event.type === "caught") trouble = { type: "caught", at: game.time, x: egg.x, y: egg.y };
    }
  }
  if (!trouble && game.phase !== "home") trouble = { type: "stuck", at: game.time, x: before.x, y: before.y };
  const outcome: Outcome = { phase: game.phase, time: game.time, cracks: game.cracks, stars: game.stars, balesLeft: game.balesLeft, trouble, reach, did: did.join(" ") };
  game.dispose();
  return outcome;
}

type Spot = Omit<Tap, "at">;

/** Every place in a room that is made for a bale: its gold pans, the places a tap snaps to, and what a bale does something to. */
export function spots(level: LevelDef): Spot[] {
  const found: Spot[] = [];
  const pan = (what: string, at: { x: number; y: number } | undefined): void => {
    if (at) found.push({ what, x: at.x, y: at.y + 0.4 });
  };
  level.wheels.forEach((each, index) => {
    pan(`sluice ${index}`, each.pan);
    pan(`rocket ${index}`, each.jam?.pan);
  });
  level.doors.forEach((each, index) => pan(`brake ${index}`, each.pan));
  level.tanks.forEach((each, index) => pan(`tap ${index}`, each.pan));
  level.lifts.forEach((each, index) => {
    pan(`hoist ${index}`, each.pan);
    found.push({ what: `lift roof ${index}`, x: each.x, y: each.floor + each.tall + 0.6 });
  });
  level.barrels.forEach((each, index) => pan(`chock ${index}`, each.pan));
  level.pies.forEach((each, index) => pan(`pie ${index}`, each.pan));
  level.fans.forEach((each, index) => (each.pan ? pan(`fan ${index}`, each.pan) : found.push({ what: `fan mouth ${index}`, x: each.up ? each.x : each.x + each.side * 0.5, y: each.up ? each.y + 0.4 : each.y })));
  level.cannons.forEach((each, index) => pan(`cannon ${index}`, each.pan));
  (level.darts ?? []).forEach((each, index) => pan(`dart gun ${index}`, each.pan));
  level.kegs.forEach((each, index) => pan(`plunger ${index}`, each.pan));
  level.sockets.forEach((each, index) => {
    if (each.seat) found.push({ what: `socket ${index}`, x: each.x, y: each.seat.y });
    else for (const [name, y] of [["low", each.y0 + 0.4], ["mid", (each.y0 + each.y1) / 2], ["high", each.y1 - 0.3]] as const) found.push({ what: `socket ${index} ${name}`, x: each.x, y });
  });
  level.seesaws.forEach((each, index) => {
    for (const up of [1.2, 2.6, 4]) found.push({ what: `see-saw ${index} from ${up}`, x: each.x - each.side * each.load * 0.55, y: each.y + up });
  });
  level.mines.forEach((each, index) => found.push({ what: `mine ${index}`, x: each.x, y: each.y + 0.35 }));
  level.jellies.forEach((each, index) => found.push({ what: `jelly ${index}`, x: each.x, y: each.y + 0.3 }));
  level.toasters.forEach((each, index) => found.push({ what: `toaster ${index}`, x: each.x, y: each.floor + 0.4 }));
  level.hearths.forEach((each, index) => found.push({ what: `embers ${index}`, x: each.x, y: each.y + 0.4 }));
  level.gloves.forEach((each, index) => found.push({ what: `glove ${index}`, x: each.x + (each.side * (each.near + each.far)) / 2, y: each.y }));
  level.traps.forEach((each, index) => found.push({ what: `trap ${index}`, x: (each.x0 + each.x1) / 2, y: each.floor + 0.4 }));
  level.cats.forEach((each, index) => found.push({ what: `cat ${index}`, x: each.x - 0.2, y: each.y + 0.5 }));
  level.treacles.forEach((each, index) => {
    const wide = (each.x1 - each.x0) / each.cols;
    const tall = (each.y1 - each.y0) / each.rows;
    for (let col = 0; col < each.cols; col += 1) for (let row = 0; row < each.rows; row += 1) found.push({ what: `tile ${index}:${col},${row}`, x: each.x0 + (col + 0.5) * wide, y: each.y0 + (row + 0.5) * tall });
  });
  return found;
}

/** Places a bale might help that the room does not mark: under him where he came to grief, and a little to either side. */
function under(trouble: Trouble): Spot[] {
  if (trouble.type === "caught" || trouble.type === "stuck") return [];
  return [0, -0.6, 0.6].map((off) => ({ what: `catch ${(trouble.x + off).toFixed(1)},${trouble.y.toFixed(1)}`, x: trouble.x + off, y: trouble.y }));
}

interface Node {
  taps: Tap[];
  outcome: Outcome;
}

const clean = (outcome: Outcome): boolean => outcome.phase === "home" && outcome.cracks === 0;
const round = (value: number, to: number): number => Math.round(value / to) * to;
/** Two goes that came to the same grief in the same place at about the same time, by the same machines, are one go. */
const sign = (outcome: Outcome): string => (outcome.trouble ? `${outcome.trouble.type} ${round(outcome.trouble.at, 0.5)} ${round(outcome.trouble.x, 0.5)} ${round(outcome.trouble.y, 0.5)} | ${outcome.did}` : `home ${outcome.cracks}`);

export interface Verdict {
  /** The bales that get him home without a crack, each with how long there is to throw it; or nothing, if no way was found. */
  plan: Array<Tap & { from: number; to: number }> | null;
  /** The shortest of those: a way through with less than `ROOM` to throw some bale of it is a fluke, not an answer. */
  tightest: number;
  /** A way through with fewer bales that is a fluke, if one turned up: a hole in the room. */
  fluke: Array<Tap & { from: number; to: number }> | null;
  /** How he ends with nothing done, and how many goes the referee had at the room. */
  alone: Outcome;
  goes: number;
  /** With a plan: how long he is on his way, and how many bales are left of the room's. */
  time: number;
  left: number;
  /** Without one: the furthest it got him. */
  nearest: Node | null;
}

/** How long there has to be to throw a bale for a player to be able to: less is a fluke. */
export const ROOM = 0.75;

type Timed = Array<Tap & { from: number; to: number }>;

/**
 * Find a way through a room. `every` is how finely the moment of a throw is tried, and `keep`
 * how many half-answers are carried forward at each bale.
 */
export function referee(level: LevelDef, options: { every?: number; keep?: number; say?: (line: string) => void } = {}): Verdict {
  const { every = 0.4, keep = 6, say } = options;
  let goes = 0;
  const go = (taps: Tap[], whole = false): Outcome => {
    goes += 1;
    return play(level, taps, whole);
  };
  const named = (taps: Tap[]): string => taps.map((tap) => `${tap.what} at ${tap.at.toFixed(2)}`).join(", ") || "nothing";

  /** A way through, with every bale that can be left out left out, and how long there is to throw each of the rest. */
  const timed = (through: Tap[]): Timed => {
    let taps = [...through].sort((a, b) => a.at - b.at);
    for (let index = taps.length - 1; index >= 0; index -= 1) {
      const without = taps.filter((_, each) => each !== index);
      if (clean(go(without, true))) taps = without;
    }
    const works = (index: number, at: number): boolean => clean(go(taps.map((tap, each) => (each === index ? { ...tap, at } : tap)), true));
    return taps.map((tap, index) => {
      let from = tap.at;
      let to = tap.at;
      while (from - 0.1 >= 0 && works(index, round(from - 0.1, 0.01))) from = round(from - 0.1, 0.01);
      while (to - tap.at < 15 && works(index, round(to + 0.1, 0.01))) to = round(to + 0.1, 0.01);
      return { ...tap, from, to };
    });
  };
  const tightest = (plan: Timed): number => Math.min(...plan.map((tap) => tap.to - tap.from));

  const alone = go([]);
  const marked = spots(level);
  let beam: Node[] = [{ taps: [], outcome: alone }];
  let nearest: Node = beam[0]!;
  let best: Timed | null = clean(alone) ? [] : null;
  let fluke: Timed | null = null;
  const seen = new Set<string>();

  for (let bale = 1; bale <= level.bales && !best; bale += 1) {
    const next = new Map<string, Node[]>();
    for (const node of beam) {
      const trouble = node.outcome.trouble;
      if (!trouble) continue;
      const stem = node.taps.map((tap) => `${tap.what}@${tap.at}`).join("|");
      for (const spot of [...marked, ...under(trouble)]) {
        // A bale thrown after it has gone wrong is no use; one thrown as it does may be.
        for (let at = 0.05; at <= trouble.at; at += every) {
          const taps = [...node.taps, { ...spot, at: round(at, 0.01) }];
          const key = taps.map((tap) => `${tap.what}@${tap.at}`).sort().join("|");
          if (seen.has(key)) continue;
          seen.add(key);
          const outcome = go(taps);
          // The same grief as before is no progress, however the bale was thrown.
          if (!clean(outcome) && sign(outcome) === sign(node.outcome)) continue;
          const group = `${stem} + ${spot.what} ${sign(outcome)}`;
          next.set(group, [...(next.get(group) ?? []), { taps, outcome }]);
        }
      }
    }
    // Of all the moments a bale does the same thing, the one in the middle is the one to keep;
    // and a thing it does at one moment only is a fluke, and comes after everything that is not.
    const groups = [...next.values()].map((nodes) => ({ node: nodes[Math.floor(nodes.length / 2)]!, wide: nodes.length }));
    const homes = groups.filter((group) => clean(group.node.outcome)).sort((a, b) => b.wide - a.wide);
    for (const home of homes.slice(0, 4)) {
      const plan = timed(home.node.taps);
      const room = tightest(plan);
      say?.(`bale ${bale}: home by ${named(plan)}; tightest ${room.toFixed(1)} s`);
      if (room >= ROOM) {
        if (!best || room > tightest(best)) best = plan;
      } else if (!fluke || room > tightest(fluke)) fluke = plan;
    }
    if (best) break;
    // Furthest first; and no two that ended the same way, so the handful kept is a handful of different ideas.
    const ranked = groups.filter((group) => !clean(group.node.outcome)).sort((a, b) => Number(b.wide > 1) - Number(a.wide > 1) || b.node.outcome.reach - a.node.outcome.reach);
    const kept: Node[] = [];
    const ends = new Set<string>();
    for (const { node } of ranked) {
      const end = sign(node.outcome);
      if (ends.has(end)) continue;
      ends.add(end);
      kept.push(node);
      if (kept.length >= keep) break;
    }
    if (kept.length === 0) break;
    const furthest = [...kept].sort((a, b) => b.outcome.reach - a.outcome.reach)[0]!;
    if (furthest.outcome.reach > nearest.outcome.reach) nearest = furthest;
    say?.(`bale ${bale}: ${goes} goes so far; furthest ${furthest.outcome.reach.toFixed(1)} m (${named(furthest.taps)}) then ${furthest.outcome.trouble?.type}`);
    beam = kept;
  }

  if (!best) return { plan: fluke, tightest: fluke ? tightest(fluke) : 0, fluke: null, alone, goes, time: fluke ? go(fluke, true).time : 0, left: fluke ? level.bales - fluke.length : 0, nearest: fluke ? null : nearest };
  const last = go(best, true);
  return { plan: best, tightest: tightest(best), fluke, alone, goes, time: last.time, left: last.balesLeft, nearest: null };
}

/** The verdict, in words. */
export function report(level: LevelDef, verdict: Verdict): string {
  const lines = [`${level.name}: ${level.bales} bales, ${level.spare} to spare for the third star`];
  const fate = verdict.alone.trouble;
  lines.push(`  left alone: ${fate ? `${fate.type} at ${fate.at.toFixed(1)} s` : "home"}`);
  const list = (plan: Timed): void => {
    for (const tap of plan) {
      const open = tap.to - tap.from;
      lines.push(`    ${tap.what.padEnd(22)} any time from ${tap.from.toFixed(1)} to ${tap.to.toFixed(1)} s (${open.toFixed(1)} s${open < ROOM ? ": TIGHT" : ""})`);
    }
  };
  if (!verdict.plan) {
    lines.push(`  NO WAY FOUND in ${verdict.goes} goes.`);
    const near = verdict.nearest;
    if (near) lines.push(`  furthest: ${near.taps.map((tap) => `${tap.what} at ${tap.at}`).join(", ") || "nothing"} -> ${near.outcome.trouble?.type} at ${near.outcome.trouble?.at.toFixed(1)} s`);
    return lines.join("\n");
  }
  lines.push(`  home without a crack in ${verdict.time.toFixed(1)} s with ${verdict.plan.length} bales (${verdict.left} left), found in ${verdict.goes} goes${verdict.tightest < ROOM ? ": A FLUKE ONLY" : ""}`);
  list(verdict.plan);
  const stars = verdict.left >= level.spare ? 3 : 2;
  lines.push(`  ${stars} stars${stars < 3 ? ": NO SPARE" : ""}; a bale takes ${BALE_FLIGHT} s to land`);
  if (verdict.fluke) {
    lines.push(`  and a fluke with ${verdict.fluke.length}:`);
    list(verdict.fluke);
  }
  return lines.join("\n");
}
