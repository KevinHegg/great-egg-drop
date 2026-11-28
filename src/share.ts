/**
 * Sharing: an animated card, and under it a line of words with the game's address in it.
 *
 * A card is a GIF. Its first frame is drawn here, on the player's phone, so that it can say
 * their score and this game's address. Every frame after the first is only what moves in the
 * card's window, made once by `scripts/share-cards.mjs` and kept with the game in
 * `public/share/`: `<kind>.png` is the window as the animation starts, and `<kind>.bin` is the
 * colours the animation is in (256 of them, three bytes each) followed by the frames
 * themselves, already encoded. So a card is put together by encoding one frame and joining
 * the rest on to the end of it.
 */
import { CARD, FACES, drawCard, shareText, type CardKind, type CardSpec } from "./share-card";

export type { CardSpec } from "./share-card";

/** How long the first frame is shown, in milliseconds: the same for the tool that makes the rest. */
export const FIRST_DELAY = 60;
/** The colour that means "as it was in the frame before": never used in a first frame. */
export const SAME = 255;

const BASE = import.meta.env.BASE_URL;

/** The game's address, whole, for a message; and as it is written on a card. */
export const gameUrl = (): string => `${location.origin}${BASE}`;
export const gameLink = (): string => `${location.host}${BASE}`.replace(/\/$/, "");

/** Each pixel as the nearest of the palette's colours: exactly that colour, where the pixel is one of them. */
export async function indexed(rgba: Uint8ClampedArray | Uint8Array, palette: number[][]): Promise<Uint8Array> {
  const { nearestColorIndex } = await import("gifenc");
  const usable = palette.slice(0, SAME);
  const known = new Map<number, number>();
  usable.forEach(([r, g, b], index) => {
    const key = ((r ?? 0) << 16) | ((g ?? 0) << 8) | (b ?? 0);
    if (!known.has(key)) known.set(key, index);
  });
  const out = new Uint8Array(rgba.length / 4);
  for (let pixel = 0; pixel < out.length; pixel += 1) {
    const r = rgba[pixel * 4]!;
    const g = rgba[pixel * 4 + 1]!;
    const b = rgba[pixel * 4 + 2]!;
    const key = (r << 16) | (g << 8) | b;
    let index = known.get(key);
    if (index === undefined) {
      index = nearestColorIndex(usable, [r, g, b]);
      known.set(key, index);
    }
    out[pixel] = index;
  }
  return out;
}

/** The start of a card's GIF: its header, its colours and its first frame. The frames made beforehand follow it. */
export async function opening(first: Uint8Array, palette: number[][]): Promise<Uint8Array> {
  const { GIFEncoder } = await import("gifenc");
  const gif = GIFEncoder();
  gif.writeFrame(first, CARD.w, CARD.h, { palette, delay: FIRST_DELAY, repeat: 0, dispose: 1 });
  return gif.bytes();
}

function picture(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`no picture at ${url}`));
    image.src = url;
  });
}

/** Make a card: the animation that is kept with the game, under a first frame drawn for this player. */
export async function makeCard(spec: CardSpec): Promise<File> {
  const kind: CardKind = spec.kind;
  const [scene, kept] = await Promise.all([
    picture(`${BASE}share/${kind}.png`),
    fetch(`${BASE}share/${kind}.bin`).then((answer) => {
      if (!answer.ok) throw new Error(`no animation for the ${kind} card`);
      return answer.arrayBuffer();
    }),
    // The card's own faces, or it is drawn in whatever the phone has instead.
    Promise.all(FACES.map((face) => document.fonts.load(face))).catch(() => []),
  ]);
  const bytes = new Uint8Array(kept);
  const palette: number[][] = [];
  for (let index = 0; index < 256; index += 1) palette.push([bytes[index * 3]!, bytes[index * 3 + 1]!, bytes[index * 3 + 2]!]);
  const rest = bytes.subarray(768);

  const canvas = document.createElement("canvas");
  canvas.width = CARD.w;
  canvas.height = CARD.h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("no canvas to draw the card on");
  drawCard(ctx, spec, scene);
  const first = await indexed(ctx.getImageData(0, 0, CARD.w, CARD.h).data, palette);
  const head = await opening(first, palette);
  const whole = new Uint8Array(head.length + rest.length);
  whole.set(head, 0);
  whole.set(rest, head.length);
  return new File([whole], kind === "invite" ? "the-great-egg-drop.gif" : "great-egg-run-score.gif", { type: "image/gif" });
}

const made = new Map<string, Promise<File>>();

/**
 * Have a card ready before it is asked for. A phone will only open its share sheet in answer
 * to a tap, and not long after one: a card made at the tap might come too late.
 */
export function prepare(spec: CardSpec): Promise<File> {
  const key = JSON.stringify(spec);
  let card = made.get(key);
  if (!card) {
    card = makeCard(spec);
    made.set(key, card);
    card.catch(() => made.delete(key));
  }
  return card;
}

/**
 * How a share ended: sent on its way; called off by the player; not allowed this time, because
 * the tap was too long ago by the time the card was ready ("again": the next tap will do it);
 * or, where there is no share sheet at all, the card saved to the device and the words copied.
 */
export type Shared = "shared" | "cancelled" | "again" | "saved" | "failed";

/** With `plainly`, the share sheet is not tried at all: for a browser that has one and will not open it. */
export async function share(spec: CardSpec, plainly = false): Promise<Shared> {
  // A challenge's address carries the score, so that the game can say what there is to beat.
  const text = shareText(spec, spec.kind === "challenge" && spec.score ? `${gameUrl()}?beat=${spec.score}` : gameUrl());
  let card: File | null = null;
  try {
    card = await prepare(spec);
  } catch {
    card = null;
  }
  const refused = (error: unknown): Shared | null => {
    const name = error instanceof Error ? error.name : "";
    if (name === "AbortError") return "cancelled";
    if (name === "NotAllowedError") return "again";
    return null;
  };
  if (!plainly && typeof navigator.share === "function") {
    if (card && typeof navigator.canShare === "function" && navigator.canShare({ files: [card] })) {
      try {
        // The address is in the words and not given as a link of its own: with a picture, some
        // phones send one or the other.
        await navigator.share({ files: [card], text });
        return "shared";
      } catch (error) {
        const how = refused(error);
        if (how) return how;
      }
    }
    try {
      await navigator.share({ text });
      return "shared";
    } catch (error) {
      const how = refused(error);
      if (how) return how;
    }
  }
  // No share sheet: the card is saved where downloads go, and the words are put on the clipboard.
  let done = false;
  if (card) {
    const url = URL.createObjectURL(card);
    const link = document.createElement("a");
    link.href = url;
    link.download = card.name;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    done = true;
  }
  try {
    await navigator.clipboard.writeText(text);
    done = true;
  } catch {
    // Nothing to copy to.
  }
  return done ? "saved" : "failed";
}
