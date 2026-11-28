// Makes a page for every score there is to beat, in dist/beat/<score>/, after the game is built.
//
// A shared link is shown as a card drawn from what the page at the link says of itself, and a
// page on a site of plain files says the same thing whatever is on the end of its address. So
// a challenge to beat 3,325 is a link to a page of its own. Each is the game itself, whole,
// and not a page that sends the visitor on to the game: what draws the card might follow it
// there and draw the game's card instead. Only the lines that say what the page is are changed.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { BEAT, beatPage, beatTitle } from "../src/share-link";

const dist = new URL("../dist/", import.meta.url).pathname;
const game = readFileSync(`${dist}index.html`, "utf8");

/** One thing in the page for another: it has to be there, and only once. */
function swap(page: string, was: RegExp, now: string, what: string): string {
  const found = page.match(new RegExp(was.source, "g"))?.length ?? 0;
  if (found !== 1) throw new Error(`${what}: looked for one in the built page and found ${found}`);
  return page.replace(was, now);
}
const meta = (page: string, name: string, content: string): string => swap(page, new RegExp(`(<meta property="${name}" content=")[^"]*(")`), `$1${content}$2`, name);

const home = /<meta property="og:url" content="([^"]+)"/.exec(game)?.[1];
// Where the game is served from, as its own script is asked for: a page in a folder has to ask from the top.
const base = /src="([^"]*)assets\//.exec(game)?.[1];
if (!home || !base) throw new Error("the built page does not say where it lives");

let made = 0;
for (let score = BEAT.step; score <= BEAT.top; score += BEAT.step) {
  const folder = beatPage(score);
  if (!folder) throw new Error(`no page for ${score}`);
  let page = game;
  page = meta(page, "og:title", beatTitle(score));
  page = meta(page, "og:description", `A friend got ${score.toLocaleString("en")} on the Great Egg Run: fifteen rooms, fifteen eggs, and all you can do is throw straw. Your turn.`);
  page = meta(page, "og:url", `${home}${folder}`);
  page = meta(page, "og:image", `${home}share/challenge.png`);
  page = meta(page, "og:video", `${home}share/challenge.mp4`);
  page = meta(page, "og:video:secure_url", `${home}share/challenge.mp4`);
  for (const older of ["streets/", "gauntlet/"]) page = swap(page, new RegExp(`href="${older}"`), `href="${base}${older}"`, older);
  mkdirSync(`${dist}${folder}`, { recursive: true });
  writeFileSync(`${dist}${folder}index.html`, page);
  made += 1;
}
console.log(`${made} pages to beat, in dist/beat/`);
