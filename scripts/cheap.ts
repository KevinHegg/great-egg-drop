/**
 * Is there a cheap way through a tower room: one bale, or two? Every place the referee knows
 * a bale might matter, on a grid of times. Slower and blunter than the referee, and it asks
 * the question the referee's greedy search cannot answer when it finds no way at all.
 *
 *   npx tsx scripts/cheap.ts windy low-flue [until=18] [fine=0.25] [coarse=1]
 */
import { loadPhysics } from "../src/sim/kitchen";
import { play, spots, type Tap } from "../src/sim/referee";
import { TOWERS } from "../src/sim/towers";
await loadPhysics();
const [house = "windy", key, until = "18", fine = "0.25", coarse = "1"] = process.argv.slice(2);
const level = TOWERS[house]!.levels.find((each) => each.key === key)!;
const places = spots(level);
console.log(`${level.name}: ${places.map((p) => p.what).join(", ")}`);
const times = (step: number): number[] => Array.from({ length: Math.floor(Number(until) / step) }, (_, i) => 0.1 + i * step);
const ones: string[] = [];
for (const place of places) for (const at of times(Number(fine))) {
  const out = play(level, [{ at, x: place.x, y: place.y, what: place.what }], true, 40);
  if (out.phase === "home") ones.push(`${place.what}@${at.toFixed(2)} cracks ${out.cracks}`);
}
console.log(`one bale home: ${ones.length}`, ones.slice(0, 20).join("; "));
const twos = new Map<string, { n: number; first: string; whole: number }>();
const grid = times(Number(coarse));
for (const a of places) for (const b of places) for (const ta of grid) for (const tb of grid) {
  if (a === b && tb <= ta) continue;
  if (a !== b && places.indexOf(b) < places.indexOf(a)) continue;
  const taps: Tap[] = [{ at: ta, x: a.x, y: a.y, what: a.what }, { at: tb, x: b.x, y: b.y, what: b.what }];
  const out = play(level, taps, true, 40);
  if (out.phase !== "home") continue;
  const name = `${a.what} + ${b.what}`;
  const got = twos.get(name) ?? { n: 0, first: `${ta.toFixed(1)}, ${tb.toFixed(1)}`, whole: 0 };
  got.n += 1; if (out.cracks === 0) got.whole += 1;
  twos.set(name, got);
}
console.log(`two bales home: ${twos.size} pairs of places`);
for (const [name, got] of twos) console.log(`  ${name}: ${got.n} times on the grid (${got.whole} whole), first at ${got.first}`);
