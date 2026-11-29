/**
 * One go at a room of a tower, event by event: `npx tsx scripts/trace.ts windy low-fall 1.2:3,21 ...`
 * Throws are "time:x,y", with heights as if the room stood at the top of the house.
 */
import { Game, loadPhysics, type GameEvent } from "../src/sim/kitchen";
import { TOWERS } from "../src/sim/towers";

await loadPhysics();
const [tower = "windy", key = "", ...rest] = process.argv.slice(2);
const levels = TOWERS[tower]!.levels;
const level = levels.find((each) => each.key === key) ?? levels[0]!;
const down = levels[0]!.top - level.top;
const every = Number(rest.find((arg) => arg.startsWith("every="))?.slice(6) ?? 0.25);
const throws = rest.filter((arg) => arg.includes(":")).map((arg) => {
  const [at, where] = arg.split(":");
  const [x, y] = (where ?? "0,0").split(",").map(Number);
  return { at: Number(at), x: x ?? 0, y: (y ?? 0) - down, done: false };
});
const game = new Game(level);
const say = (event: GameEvent): string => Object.entries(event).map(([name, value]) => (typeof value === "number" ? `${name}=${(name === "y" ? value + down : value).toFixed(2)}` : `${value}`)).join(" ");
game.start();
let next = 0;
while (!game.over && game.time < 40) {
  const due = throws.find((item) => !item.done && item.at <= game.time);
  if (due) due.done = true;
  game.step(due ? { bale: { x: due.x, y: due.y } } : {});
  for (const event of game.drain()) console.log(game.time.toFixed(2).padStart(6), say(event));
  if (game.time >= next) {
    const egg = game.egg;
    const straw = rest.includes("bales=1") ? "  bales " + game.bales.map((bale) => `${bale.x.toFixed(2)},${(bale.y + down).toFixed(2)}`).join(" ") : "";
    console.log(game.time.toFixed(2).padStart(6), `  egg ${egg.x.toFixed(2)}, ${(egg.y + down).toFixed(2)}  v ${egg.vx.toFixed(2)}, ${egg.vy.toFixed(2)}${straw}`);
    next += every;
  }
}
console.log(`${game.phase} at ${game.time.toFixed(2)}s, cracks ${game.cracks}, bales left ${game.balesLeft}, stars ${game.stars}`);
