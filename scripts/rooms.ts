/**
 * A drawing of rooms in section with the way the scripted player takes him through them: the
 * blocks, the gold pans, the places a tap snaps to, every bale thrown and when, and his path
 * with the time marked on it every half second. It is for finding room for something new.
 *
 *   npx tsx scripts/rooms.ts all [key ...]    the ordinary house, or just those rooms
 *   npx tsx scripts/rooms.ts run [key ...]    the Great Egg Run's rooms, with a bale on every pail
 *
 * It writes rooms.html beside it; heights are as if every room stood where the Larder does.
 */
import { writeFileSync } from "node:fs";
import { Game, LEVELS, RUN_LEVELS, LARDER, loadPhysics } from "../src/sim/kitchen";
import { LETS, PLANS, pilot, tipping } from "../src/sim/pilot";
await loadPhysics();
const S = 38;
const levels = process.argv[2] === "run" ? RUN_LEVELS : LEVELS;
let html = `<body style="background:#222;color:#ddd;font:12px sans-serif;margin:0">`;
const only = process.argv.slice(3);
for (const level of levels) {
  if (only.length && !only.includes(level.key)) continue;
  const down = LARDER.top - level.top;
  const X = (x: number) => (x + 5) * S;
  const Y = (y: number) => (32 - (y + down)) * S;
  let svg = `<svg width="${10 * S}" height="${20 * S}" style="background:#333;margin:6px">`;
  for (const b of level.blocks) {
    const fill = b.soft ? "#c9a544" : b.look === "wall" ? "#555" : b.look === "iron" ? "#223" : "#8a7a6a";
    svg += `<rect x="${-b.w / 2 * S}" y="${-b.h / 2 * S}" width="${b.w * S}" height="${b.h * S}" fill="${fill}" stroke="#000" stroke-width="0.5" transform="translate(${X(b.x)},${Y(b.y)}) rotate(${(-b.turn * 180) / Math.PI})"/>`;
  }
  for (let gx = -4; gx <= 4; gx++) svg += `<text x="${X(gx)}" y="${Y(31.6 - down) }" fill="#9cf" font-size="10" text-anchor="middle">${gx}</text><line x1="${X(gx)}" y1="${Y(31 - down)}" x2="${X(gx)}" y2="${Y(13 - down)}" stroke="#9cf" stroke-opacity="0.12"/>`;
  for (let gy = 14; gy <= 31; gy++) svg += `<text x="${X(-4.9)}" y="${Y(gy - down) + 3}" fill="#9cf" font-size="10">${gy}</text><line x1="${X(-4)}" y1="${Y(gy - down)}" x2="${X(4)}" y2="${Y(gy - down)}" stroke="#9cf" stroke-opacity="0.12"/>`;
  const pan = (p: { x: number; y: number; w: number }, c = "#fd3") => `<rect x="${X(p.x - p.w / 2)}" y="${Y(p.y)}" width="${p.w * S}" height="5" fill="${c}"/>`;
  for (const list of [level.wheels, level.doors, level.tanks, level.barrels, level.pies, level.fans, level.toasters] as Array<Array<{ pan?: { x: number; y: number; w: number } }>>) for (const each of list) if (each.pan) svg += pan(each.pan);
  for (const c of level.crates) svg += `<rect x="${X(c.x - c.half)}" y="${Y(c.y + c.half)}" width="${c.half * 2 * S}" height="${c.half * 2 * S}" fill="none" stroke="#fa4" stroke-width="2"/>`;
  for (const s of level.pails) svg += `<rect x="${X(s.x - s.w / 2)}" y="${Y(s.y)}" width="${s.w * S}" height="${s.drop * S}" fill="${s.pours === "gold" ? "#fd3" : "#fff"}" fill-opacity="0.25" stroke="#fd3"/>`;
  for (const s of level.sockets) svg += `<rect x="${X(s.x - s.reach)}" y="${Y(s.y1)}" width="${s.reach * 2 * S}" height="${(s.y1 - s.y0) * S}" fill="none" stroke="#6f6" stroke-opacity="0.4" stroke-dasharray="3"/>`;
  svg += `<rect x="${X(level.nest.x0)}" y="${Y(level.nest.y1)}" width="${(level.nest.x1 - level.nest.x0) * S}" height="${(level.nest.y1 - level.nest.y0) * S}" fill="none" stroke="#f6f"/>`;
  const game = new Game(level, process.argv[2] === "run" ? { cracks: 1, bales: 9, gilt: false } : null); const log: string[] = [];
  const moment = LETS[level.key];
  for (let step = 0; moment && !moment(game) && step < 1200; step += 1) game.wait();
  game.drain(); game.start();
  const hands = pilot(process.argv[2] === "run" ? tipping(level, PLANS[level.key]!()) : PLANS[level.key]!());
  let pts = ""; let n = 0;
  while (!game.over && game.time < 45) {
    game.step(hands(game));
    for (const e of game.drain()) if (e.type !== "throw") { if (["crate","tip","mend","gilt","flake","crack"].includes(e.type)) log.push(`${e.type}@${game.time.toFixed(2)}`); } else svg += `<circle cx="${X(e.x)}" cy="${Y(e.y)}" r="6" fill="none" stroke="#f55" stroke-width="2"/><text x="${X(e.x) + 8}" y="${Y(e.y)}" fill="#f88" font-size="10">${game.time.toFixed(1)}</text>`;
    const e = game.egg;
    pts += `${X(e.x)},${Y(e.y)} `;
    if (n++ % 30 === 0) svg += `<text x="${X(e.x) + 5}" y="${Y(e.y) - 4}" fill="#fff" font-size="9">${game.time.toFixed(1)}</text><circle cx="${X(e.x)}" cy="${Y(e.y)}" r="2" fill="#fff"/>`;
  }
  for (const b of game.bales) svg += `<rect x="${-0.8 * S}" y="${-0.3 * S}" width="${1.6 * S}" height="${0.6 * S}" fill="#fd3" fill-opacity="0.5" transform="translate(${X(b.x)},${Y(b.y)}) rotate(${(-b.turn * 180) / Math.PI})"/>`;
  svg += `<polyline points="${pts}" fill="none" stroke="#fff" stroke-width="1.5"/><text x="60" y="14" fill="#fff" font-size="13">${level.key} ${game.phase} cracks ${game.cracks} ${log.join(' ')}</text></svg>`;
  html += svg;
  console.log(level.key, game.phase, game.time.toFixed(1), 'cracks', game.cracks, 'gilt', game.gilt, 'left', game.balesLeft, 'salvage', game.salvage, log.join(' '));
  game.dispose();
}
writeFileSync("rooms.html", html);
