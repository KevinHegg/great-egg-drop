/**
 * The referee's verdict on rooms it has been told nothing about.
 *
 *   npx tsx scripts/referee.ts larder mill        those rooms of the kitchen
 *   npx tsx scripts/referee.ts tower=windy        every room of another tower
 */
import { LEVELS, loadPhysics, type LevelDef } from "../src/sim/kitchen";
import { referee, report } from "../src/sim/referee";

await loadPhysics();
const args = process.argv.slice(2);
const tower = args.find((arg) => arg.startsWith("tower="))?.slice(6);
let rooms: LevelDef[] = LEVELS;
if (tower) rooms = ((await import("../src/sim/towers")) as { TOWERS: Record<string, { levels: LevelDef[] }> }).TOWERS[tower]?.levels ?? [];
const keys = args.filter((arg) => !arg.includes("="));
const loud = args.includes("loud=1");
for (const level of rooms) {
  if (keys.length > 0 && !keys.includes(level.key)) continue;
  const began = performance.now();
  const verdict = referee(level, loud ? { say: (line) => console.log(`  .. ${line}`) } : {});
  console.log(report(level, verdict));
  console.log(`  (${((performance.now() - began) / 1000).toFixed(1)} s of thinking)\n`);
}
