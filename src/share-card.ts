/**
 * The share cards, drawn. There are two: an invitation to the game, and a challenge to beat a
 * score in the Great Egg Run. Each is a small card with one small scene in a window: a part of
 * the game standing for the whole of it, so that a few seconds of it is a small file.
 *
 * This is not part of the game: only the tool that makes the cards (`share-build.ts`) draws
 * them. A card is the picture a shared link is shown with, and what is under it there, the
 * page's name and address, is not drawn here. So a challenge's card does not say the score:
 * the name of its page does (`share-link.ts`).
 */
import { LEVELS, RUN_EGGS, RUN_STOCK } from "./sim/kitchen";

export type CardKind = "invite" | "challenge";

export const CARD = { w: 400, h: 500 };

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
 * Draw a card. `link` is the game's address as it is written at the foot: no `https://`, no
 * slash at the end. `scene` is the picture for its window, of any size, or nothing for a window
 * left empty. The card is drawn `CARD` big: to have it bigger, scale the canvas first.
 */
export function drawCard(ctx: CanvasRenderingContext2D, kind: CardKind, link: string, scene: CanvasImageSource | null): void {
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
  line(ctx, [[kind === "challenge" ? "YOUR TURN. PLAY FREE IN YOUR BROWSER" : "PLAY FREE IN YOUR BROWSER", "#cfc3a6"]], w / 2, foot + 19, `600 12px ${UI}`, 2.2);
  // A long address is written smaller, so that it always fits.
  let size = 21;
  ctx.font = `700 ${size}px ${UI}`;
  while (size > 12 && ctx.measureText(link).width + link.length * 0.6 > w - 44) {
    size -= 1;
    ctx.font = `700 ${size}px ${UI}`;
  }
  line(ctx, [[link, GOLD]], w / 2, foot + 41, `700 ${size}px ${UI}`, 0.6);

  // The window, and the scene in it.
  const win = WINDOW[kind];
  ctx.save();
  rounded(ctx, win.x, win.y, win.w, win.h, 6);
  ctx.clip();
  ctx.fillStyle = "#f6deb0";
  ctx.fillRect(win.x, win.y, win.w, win.h);
  if (scene) ctx.drawImage(scene, win.x, win.y, win.w, win.h);
  ctx.restore();
  rounded(ctx, win.x, win.y, win.w, win.h, 6);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.stroke();

  if (kind === "invite") {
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
    line(ctx, [["Beat ", INK], ["my score", VERMILION]], w / 2, 79, `700 46px ${DISPLAY}`);
    line(ctx, counted(`${LEVELS.length} rooms · ${RUN_EGGS} eggs · ${RUN_STOCK} bales of straw`), w / 2, 369, `700 17px ${UI}`, 0.9);
    line(ctx, [["Can you beat it?", INK]], w / 2, 404, `700 26px ${DISPLAY}`);
  }
  ctx.restore();
}
