/**
 * The share cards, drawn. There are two: an invitation to the game, and a challenge to beat a
 * score in the Great Egg Run. Each is a small card with one small scene in a window: a part of
 * the game standing for the whole of it, so that the animation is a few hundred kilobytes and
 * not a few thousand.
 *
 * Everything on a card but the scene in its window is drawn here, on a canvas, by the same code
 * on the player's phone as in the tool that makes the animations (`share-build.ts`). So what a
 * card says can be the player's own score and the game's own address, and the frames that move
 * can be made once and kept with the game.
 */

export type CardKind = "invite" | "challenge";

export interface CardSpec {
  kind: CardKind;
  /** The game's address as it is written at the foot of the card: no `https://`, no slash at the end. */
  link: string;
  /** A challenge: what the run scored, the rooms it got through, and (for a whole house) the eggs and bales left. */
  score?: number;
  rooms?: number;
  eggs?: number;
  bales?: number;
}

export const CARD = { w: 400, h: 500 };
export const ROOMS = 15;

/** Where the window with the scene in it is, on each card. */
export const WINDOW: Record<CardKind, { x: number; y: number; w: number; h: number }> = {
  invite: { x: 25, y: 27, w: 180, h: 392 },
  challenge: { x: 22, y: 92, w: 356, h: 250 },
};

export const INK = "#1d1512";
export const VELLUM = "#f1e4c2";
export const LAPIS = "#24439a";
export const VERMILION = "#cf3420";
export const GOLD = "#e9ac22";
export const DARK = "#33261f";
export const DISPLAY = '"Almendra", Georgia, serif';
export const UI = '"Barlow Condensed", "Arial Narrow", sans-serif';

/** The faces a card is written in: they have to be loaded before a canvas can draw with them. */
export const FACES = [`700 46px ${DISPLAY}`, `400 19px ${DISPLAY}`, `700 13px ${UI}`, `600 12px ${UI}`];

export type Part = [text: string, colour: string];

const some = (count: number, one: string): string => `${count.toLocaleString("en")} ${one}${count === 1 ? "" : "s"}`;

/** What a challenge says under its window: the whole of a house got to the bottom of, or how far a run got. */
export function tally(spec: CardSpec): string {
  const rooms = Math.max(0, Math.min(ROOMS, spec.rooms ?? 0));
  if (rooms < ROOMS) return `${rooms} of ${ROOMS} rooms got through`;
  return `All ${ROOMS} rooms · ${some(spec.eggs ?? 0, "egg")} left · ${some(spec.bales ?? 0, "bale")} left`;
}

/** The words that go with a card: they end with the address, so that it is what sits under the picture. */
export function shareText(spec: CardSpec, url: string): string {
  if (spec.kind === "invite") return `The Great Egg Drop: the Egg King falls, and all you can do is throw straw. ${url}`;
  const score = (spec.score ?? 0).toLocaleString("en");
  return `I scored ${score} on the Great Egg Run (${tally(spec).toLowerCase()}). Can you beat it? ${url}`;
}

export function rounded(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * A line of words in more than one colour, with its letters spaced: drawn a letter at a time,
 * since not every phone's canvas can space letters for itself. `align` is where `x` is on it.
 */
export function line(ctx: CanvasRenderingContext2D, parts: Part[], x: number, y: number, font: string, spacing = 0, align: "left" | "center" = "center"): void {
  ctx.font = font;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  let width = 0;
  for (const [text] of parts) for (const letter of text) width += ctx.measureText(letter).width + spacing;
  width -= spacing;
  let at = align === "center" ? x - width / 2 : x;
  for (const [text, colour] of parts) {
    ctx.fillStyle = colour;
    if (spacing === 0) {
      ctx.fillText(text, at, y);
      at += ctx.measureText(text).width;
      continue;
    }
    for (const letter of text) {
      ctx.fillText(letter, at, y);
      at += ctx.measureText(letter).width + spacing;
    }
  }
}

/** A line with its numbers picked out in vermilion. */
function counted(text: string): Part[] {
  return text
    .toUpperCase()
    .split(/(\d[\d,]*)/)
    .filter(Boolean)
    .map((piece) => [piece, /^\d/.test(piece) ? VERMILION : INK] as Part);
}

/**
 * Draw a card. `scene` is the picture for its window, the window's own size, or nothing for a
 * window left empty.
 */
export function drawCard(ctx: CanvasRenderingContext2D, spec: CardSpec, scene: CanvasImageSource | null): void {
  const { w, h } = CARD;
  ctx.save();
  ctx.fillStyle = DARK;
  ctx.fillRect(0, 0, w, h);

  // The card: vellum, inked round, with a gold line inside the ink.
  rounded(ctx, 9.5, 9.5, w - 19, h - 19, 10);
  ctx.fillStyle = VELLUM;
  ctx.fill();
  rounded(ctx, 14, 14, w - 28, h - 28, 7);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  ctx.stroke();

  // The foot of it: where to play.
  const foot = 438;
  ctx.save();
  rounded(ctx, 9.5, 9.5, w - 19, h - 19, 10);
  ctx.clip();
  ctx.fillStyle = INK;
  ctx.fillRect(0, foot, w, h - foot);
  ctx.restore();
  rounded(ctx, 9.5, 9.5, w - 19, h - 19, 10);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.stroke();
  line(ctx, [[spec.kind === "challenge" ? "YOUR TURN. PLAY FREE IN YOUR BROWSER" : "PLAY FREE IN YOUR BROWSER", "#cfc3a6"]], w / 2, foot + 19, `600 12px ${UI}`, 2.2);
  // A long address is written smaller, so that it always fits.
  let size = 21;
  ctx.font = `700 ${size}px ${UI}`;
  while (size > 12 && ctx.measureText(spec.link).width + spec.link.length * 0.6 > w - 44) {
    size -= 1;
    ctx.font = `700 ${size}px ${UI}`;
  }
  line(ctx, [[spec.link, GOLD]], w / 2, foot + 41, `700 ${size}px ${UI}`, 0.6);

  // The window, and the scene in it.
  const win = WINDOW[spec.kind];
  ctx.save();
  rounded(ctx, win.x, win.y, win.w, win.h, 6);
  ctx.clip();
  ctx.fillStyle = "#f6deb0";
  ctx.fillRect(win.x, win.y, win.w, win.h);
  if (scene) ctx.drawImage(scene, win.x, win.y);
  ctx.restore();
  rounded(ctx, win.x, win.y, win.w, win.h, 6);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.stroke();

  if (spec.kind === "invite") {
    const left = win.x + win.w + 17;
    line(ctx, [["FIFTEEN ROOMS.", LAPIS]], left, 118, `700 13px ${UI}`, 1.8, "left");
    line(ctx, [["ONE FALLING KING.", LAPIS]], left, 135, `700 13px ${UI}`, 1.8, "left");
    const title = `700 50px ${DISPLAY}`;
    line(ctx, [["T", VERMILION], ["he", INK]], left, 190, title, 0, "left");
    line(ctx, [["Great", INK]], left, 236, title, 0, "left");
    line(ctx, [["Egg", INK]], left, 282, title, 0, "left");
    line(ctx, [["Drop", INK]], left, 328, title, 0, "left");
    line(ctx, [["All you can do is", INK]], left, 368, `400 19px ${DISPLAY}`, 0, "left");
    line(ctx, [["throw straw.", INK]], left, 391, `400 19px ${DISPLAY}`, 0, "left");
  } else {
    line(ctx, [["THE GREAT EGG DROP · A CHALLENGE", LAPIS]], w / 2, 37, `700 13px ${UI}`, 1.8);
    line(ctx, [["Beat ", INK], [(spec.score ?? 0).toLocaleString("en"), VERMILION]], w / 2, 79, `700 46px ${DISPLAY}`);
    line(ctx, counted(tally(spec)), w / 2, 369, `700 17px ${UI}`, 0.9);
    line(ctx, [["Can you beat it?", INK]], w / 2, 404, `700 26px ${DISPLAY}`);
  }
  ctx.restore();
}
