/**
 * How the game is played, a card at a time: a small drawing, a few words under it, and arrows
 * to go back and forth.
 *
 * The cards are shown in two places. A phone turned on its side cannot show a house that is
 * all height, so that is when there is time to read: the left of the screen says to turn it
 * back, and the right is these cards. And the front card has a button that opens them upright.
 * What used to be three paragraphs on the front card is here instead.
 *
 * The drawings are in the cards' own hand: ink line, vellum, and the three colours.
 */
import type { Tower } from "./sim/towers";

export interface GuideCard {
  art: string;
  title: string;
  line: string;
}

const INK = "#1d1512";
const SHELL = "#fbf3dc";
const GOLD = "#e9ac22";
const STRAW = "#ecc352";
const RED = "#cf3420";
const BLUE = "#24439a";

const draw = (inside: string, box = "0 0 120 120"): string =>
  `<svg viewBox="${box}" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inside}</svg>`;

/** The Egg King: his shell, his crown, and a face that is not enjoying this. */
const egg = (x: number, y: number, size = 1, turn = 0, more = ""): string =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size})">` +
  `<path d="M0 -30C16 -30 22 -6 22 6C22 20 12 28 0 28C-12 28 -22 20 -22 6C-22 -6 -16 -30 0 -30Z" fill="${SHELL}"/>` +
  `<path d="M-13 -23l1 -14l7 8l5 -11l5 11l7 -8l1 14z" fill="${GOLD}"/>` +
  `<circle cx="-7" cy="-2" r="2.2" fill="${INK}" stroke="none"/><circle cx="7" cy="-2" r="2.2" fill="${INK}" stroke="none"/>` +
  `<path d="M-6 11q6 -5 12 0"/>${more}</g>`;

/** A bale of straw, bound twice. */
const bale = (x: number, y: number, turn = 0, size = 1): string =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size})">` +
  `<rect x="-24" y="-13" width="48" height="26" rx="3" fill="${STRAW}"/>` +
  `<path d="M-11 -13v26M11 -13v26"/><path d="M-19 -5h4M-3 3h6M15 -4h4M-2 -7h4" stroke-width="2"/></g>`;

const star = (x: number, y: number, size = 1): string =>
  `<path transform="translate(${x} ${y}) scale(${size})" d="M0 -15L4.4 -4.8L15 -4.6L6.7 2.2L9.3 13L0 6.8L-9.3 13L-6.7 2.2L-15 -4.6L-4.4 -4.8Z" fill="${GOLD}"/>`;

const ART = {
  fall: draw(`<path d="M6 40h28M86 84h28"/><path d="M44 8v12M60 3v12M76 8v12" stroke-width="2.5"/>${egg(60, 58, 1, 10)}<path d="M60 96v16M52 105l8 8l8 -8"/>`),
  tap: draw(
    `<path d="M10 108Q22 14 76 58" stroke-dasharray="1 8"/>${bale(40, 40, -24, 0.8)}` +
      `<circle cx="84" cy="76" r="6" fill="${BLUE}" stroke="none"/><circle cx="84" cy="76" r="15" stroke="${BLUE}"/><circle cx="84" cy="76" r="25" stroke="${BLUE}" stroke-dasharray="3 7"/>`,
  ),
  shell: draw(
    `${egg(60, 66, 1.05, -6, `<path d="M3 -22l-6 9l8 6l-7 8l5 6" stroke="${RED}"/>`)}` +
      `<path d="M10 100h100"/><path d="M20 100l-6 9M40 100l-6 9M60 100l-6 9M80 100l-6 9M100 100l-6 9" stroke-width="2"/><path d="M26 82l-12 -6M94 82l12 -6M22 92h-12M98 92h12" stroke="${RED}"/>`,
  ),
  hook: draw(
    `<path d="M70 2v36q0 22 -17 22q-15 0 -15 -15" stroke-width="5"/><path d="M38 45l-6 4" stroke-width="5"/>` +
      `${egg(74, 86, 0.72)}<path d="M40 108h70"/><circle cx="22" cy="84" r="2.5" fill="${INK}" stroke="none"/><circle cx="34" cy="84" r="2.5" fill="${INK}" stroke="none"/><circle cx="46" cy="84" r="2.5" fill="${INK}" stroke="none"/>`,
  ),
  roost: draw(
    `<path d="M14 84q46 34 92 0z" fill="${STRAW}"/><path d="M28 92l8 6M52 98l8 4M78 98l-6 5M94 92l-8 6" stroke-width="2"/>` +
      `${egg(42, 68, 0.62)}` +
      `<path d="M62 78q-4 -26 16 -28q4 -14 15 -10q9 4 5 14q10 10 2 24z" fill="#c8693a"/>` +
      `<path d="M84 38q1 -8 6 -5q3 -5 7 0q5 0 3 6" fill="${RED}"/><path d="M100 50l9 3l-9 4z" fill="${GOLD}"/><circle cx="92" cy="48" r="1.8" fill="${INK}" stroke="none"/><path d="M68 62q-12 -4 -14 -16" />`,
  ),
  pan: draw(
    `${bale(60, 48)}<rect x="24" y="64" width="72" height="9" rx="2" fill="${GOLD}"/><path d="M60 73v20"/><path d="M44 93h32v14h-32z" fill="${SHELL}"/>` +
      `<path d="M20 44l-12 -7M100 44l12 -7M16 58h-12M104 58h12" stroke="${RED}"/><path d="M60 8v14M53 16l7 7l7 -7"/>`,
  ),
  stars: draw(`${star(26, 66, 1.35)}${star(60, 46, 1.75)}${star(94, 66, 1.35)}<path d="M26 98h68" stroke-width="2" stroke-dasharray="1 7"/>`),
  run: draw(
    `${bale(46, 60, 0, 0.72)}${bale(80, 60, 0, 0.72)}${bale(63, 41, 0, 0.72)}<path d="M20 44v30h88v-30"/><path d="M20 50l-14 -10"/>` +
      `<circle cx="42" cy="88" r="11" fill="${SHELL}"/><circle cx="88" cy="88" r="11" fill="${SHELL}"/><circle cx="42" cy="88" r="2" fill="${INK}"/><circle cx="88" cy="88" r="2" fill="${INK}"/>` +
      `${egg(34, 24, 0.36)}${egg(96, 22, 0.36)}`,
  ),
  darts: draw(
    `<circle cx="78" cy="38" r="24" fill="${RED}"/><path d="M78 62l-4 6h8z" fill="${RED}"/><path d="M78 68q-8 14 2 26q6 8 0 16" stroke-width="2"/><path d="M68 28q4 -8 12 -8" stroke="${SHELL}" stroke-width="2.5"/>` +
      `<path d="M8 92l40 -40" stroke-width="4"/><path d="M48 52l-13 3l10 10z" fill="${INK}"/><path d="M8 92l-2 -12M8 92l12 2" stroke="${BLUE}" stroke-width="4"/>`,
  ),
  windy: draw(
    `<circle cx="34" cy="60" r="26" fill="${SHELL}"/><path d="M34 60q-4 -22 10 -22q4 14 -10 22zM34 60q20 10 12 22q-14 -4 -12 -22zM34 60q-18 12 -24 0q10 -10 24 0z" fill="${BLUE}"/><circle cx="34" cy="60" r="4" fill="${INK}"/>` +
      `<path d="M70 40h30q10 0 10 -8q0 -7 -7 -7M70 60h40M70 80h26q10 0 10 8q0 7 -7 7" stroke="${BLUE}"/>`,
  ),
};

/** What says to turn the phone back: one phone, going from on its side to upright, with him in it. */
export const TURN_ART = draw(
  `<g class="phone"><rect x="34" y="8" width="52" height="104" rx="9" fill="#f1e4c2"/><path d="M52 16h16" stroke-width="2.5"/>${egg(60, 66, 0.7)}</g>` +
    `<path d="M14 52q4 -30 30 -40M36 4l8 8l-10 5" stroke="#f1e4c2"/>`,
);

/** The cards, in the order they are read. In a tower, its own law comes straight after the one thing he can do. */
export function guideCards(tower: Tower | null, eggs: number, points: { room: number; egg: number; bale: number }): GuideCard[] {
  const house = tower ? "tower" : "kitchen";
  const cards: GuideCard[] = [
    { art: ART.fall, title: "He falls by himself", line: `The Egg King drops through the ${house}, room by room. You never steer him.` },
    { art: ART.tap, title: "Tap, and straw lands there", line: "Tap anywhere and a bale is thrown to that spot, a moment later. Straw is soft. Nothing else is." },
  ];
  if (tower) cards.push({ art: tower.key === "darts" ? ART.darts : ART.windy, title: tower.name, line: tower.how.replace(/\s*Tap, and a bale lands there a moment later\.$/, "") });
  cards.push(
    { art: ART.shell, title: "Mind his shell", line: "A hard knock cracks him. He can carry two cracks. The third, or one great fall, is the end of him." },
    { art: ART.hook, title: "Keep him moving", line: "If he sits still for long, the Queen's hook comes down and takes him." },
    { art: ART.roost, title: "Get him to the roost", line: "A hen keeps a roost at the bottom of each room. Once he is on it he is safe, and a fall further down only sends him back that far." },
    { art: ART.pan, title: "Gold pans work the machines", line: "A bale dropped on a gold pan sets off whatever the pan belongs to: a gun, a fan, a brake." },
    { art: ART.stars, title: "Three stars a room", line: "One for getting him through. One for not a crack on him. One for straw to spare." },
    {
      art: ART.run,
      title: "The Great Egg Run",
      line: `${eggs} eggs and one cart of straw, down every room in one go. ${points.room} a room. At the bottom, ${points.egg} for each egg left and ${points.bale} for each bale left.`,
    },
  );
  return cards;
}
