/**
 * How wide is the moment for a throw? One throw of an answer is slid over a span of times, a
 * quarter of a second at a go, with the others held: H is home whole, c home cracked, k the
 * hook, f fried, b broken.
 *
 *   npx tsx scripts/windows.ts low-wind "3,27@1|3,14.6@7.5|3,14.6@9;1;5;12"
 *
 * Each row is "x,y@time|x,y@time|...;which;from;to", with heights as if the room stood at the
 * top. A time of "+1.5" is that long after the throw being slid.
 */
import { loadPhysics } from "../src/sim/kitchen";
import { play } from "../src/sim/referee";
import { TOWERS } from "../src/sim/towers";
await loadPhysics();
const [key, ...rows] = process.argv.slice(2);
// Whichever tower the room is in.
const T = Object.values(TOWERS).find((each) => each.levels.some((room) => room.key === key))!;
const level = T.levels.find((each) => each.key === key)!;
const down = T.levels[0]!.top - level.top;
// Each row: "x,y@t|x,y@t|...;vary=i;from;to" : the throws, which one to slide, and over what times. A time of "+d" is d after the varied one.
for (const row of rows) {
  const [list, which, from, to] = row.split(";");
  const base = list!.split("|").map((item) => { const [where, at] = item.split("@"); const [x, y] = where!.split(",").map(Number); return { x: x!, y: y! - down, at: at! }; });
  let line = "";
  for (let t = Number(from); t <= Number(to) + 1e-9; t += 0.25) {
    const taps = base.map((tap, index) => ({ x: tap.x, y: tap.y, what: "b", at: index === Number(which) ? t : tap.at.startsWith("+") ? t + Number(tap.at) : Number(tap.at) }));
    const out = play(level, taps, true, 60);
    line += out.phase === "home" ? (out.cracks ? "c" : "H") : (out.phase === "caught" ? "k" : out.phase[0]);
  }
  console.log(`${key} throw ${which} ${from}..${to}: ${line}`);
}
