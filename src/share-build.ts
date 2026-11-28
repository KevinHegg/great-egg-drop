/**
 * The making of the share cards' animations. This is not part of the game: nothing in the game
 * imports it. `scripts/share-cards.mjs` opens the game from the dev server in a browser a
 * thousand pixels wide, loads this, and writes what `build()` gives back into `public/share/`.
 *
 * Each animation is one small scene from a real room, played by the scripted player and seen by
 * a camera that does not move (in a window that wide the whole room is in view, so it has no
 * need to). Because nothing moves but him and the straw, a frame need only keep what is
 * different from the frame before it, and that is most of what makes the files small.
 */
import { GIFEncoder, quantize } from "gifenc";
import { CARD, DARK, DISPLAY, FACES, INK, LAPIS, UI, VELLUM, VERMILION, WINDOW, drawCard, line, rounded, type CardKind, type CardSpec } from "./share-card";
import { FIRST_DELAY, SAME, indexed, opening } from "./share";

interface Hooks {
  enter(index: number): void;
  drive(): void;
  step(seconds: number): unknown;
  eggRun(standing: unknown): void;
  game: { phase: string; time: number };
  stage: { app: { timeScale: number; render(): void } };
}

/** The window the game has to be open in for the crops below to be where they are. */
const VIEW = { w: 1000, h: 1100 };
const TICK = 0.06;

/** What of the room is shown, in that window's pixels; and how big it is drawn. */
interface Crop {
  x: number;
  y: number;
  w: number;
  h: number;
}

function grab(hooks: Hooks, crop: Crop, out: { w: number; h: number }): HTMLCanvasElement {
  const stage = document.querySelector<HTMLCanvasElement>("#stage canvas");
  if (!stage) throw new Error("no stage to take a picture of");
  if (stage.clientWidth !== VIEW.w || stage.clientHeight !== VIEW.h) throw new Error(`the window has to be ${VIEW.w} by ${VIEW.h}, and is ${stage.clientWidth} by ${stage.clientHeight}`);
  // Drawn and copied in the same breath: the picture is gone from the canvas once the browser has shown it.
  hooks.stage.app.render();
  const scale = stage.width / stage.clientWidth;
  const canvas = document.createElement("canvas");
  canvas.width = out.w;
  canvas.height = out.h;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(stage, crop.x * scale, crop.y * scale, crop.w * scale, crop.h * scale, 0, 0, out.w, out.h);
  return canvas;
}

/** The camera is not to be jogged by a knock: a shake would move every pixel of the frame. */
function steady(hooks: Hooks): void {
  hooks.stage.app.timeScale = 0;
  Object.defineProperty(hooks.stage, "shake", { get: () => 0, set: () => undefined, configurable: true });
}

interface Reel {
  scenes: HTMLCanvasElement[];
  delays: number[];
  /** A bigger picture of the best moment, for the still that goes with a link. */
  still?: HTMLCanvasElement;
}

/** The catch: he tips off the larder shelf, a bale lands on the ledge under him, and he comes down in it. */
function theCatch(hooks: Hooks): Reel {
  const crop: Crop = { x: 470, y: 150, w: 300, h: 653 };
  hooks.enter(0);
  hooks.drive();
  steady(hooks);
  const all: HTMLCanvasElement[] = [];
  let still: HTMLCanvasElement | undefined;
  for (let frame = 0; frame <= 52; frame += 1) {
    hooks.step(TICK);
    all.push(grab(hooks, crop, WINDOW.invite));
    if (frame === 35) still = grab(hooks, crop, { w: 252, h: 549 });
  }
  // It opens on him in the air over the bale, for the places that show only a first frame;
  // waits on him sitting in the straw; and then goes round to the shelf again.
  const order = [...range(33, 52), ...range(14, 32)];
  return { scenes: order.map((frame) => all[frame]!), delays: order.map((frame) => (frame === 52 ? 1300 : 60)), still };
}

/** The nest: down the last ramp of the yard and in under the Empress Hen. */
function theNest(hooks: Hooks): Reel {
  const crop: Crop = { x: 392, y: 742, w: 415, h: 292 };
  hooks.eggRun({ room: 14, carry: { cracks: 0, bales: 20, gilt: false }, eggs: 15 });
  hooks.drive();
  steady(hooks);
  for (let waited = 0; waited < 900 && !(hooks.game.phase !== "ready" && hooks.game.time >= 8.4); waited += 1) hooks.step(0.1);
  const scenes: HTMLCanvasElement[] = [];
  for (let frame = 0; frame <= 44; frame += 1) {
    hooks.step(TICK);
    scenes.push(grab(hooks, crop, WINDOW.challenge));
  }
  // It opens with him already on the ramp, for the places that show only a first frame.
  const order = [...range(8, 44), ...range(0, 7)];
  return { scenes: order.map((frame) => scenes[frame]!), delays: order.map((frame) => (frame === 44 ? 2500 : 60)) };
}

const range = (from: number, to: number): number[] => Array.from({ length: to - from + 1 }, (_, index) => from + index);

interface Made {
  /** The window as the animation starts, in the animation's own colours. */
  scene: Uint8Array;
  /** Those colours, and every frame after the first. */
  kept: Uint8Array;
  /** The whole thing with a made-up score on it, to look at. */
  preview: Uint8Array;
}

async function animate(kind: CardKind, reel: Reel, sample: CardSpec): Promise<Made> {
  const { w, h } = CARD;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  // Drawn once and thrown away: a canvas does not draw its letters quite the same the first time as after.
  drawCard(ctx, sample, reel.scenes[0]!);
  ctx.getImageData(0, 0, w, h);
  const frames = reel.scenes.map((scene) => {
    drawCard(ctx, sample, scene);
    return ctx.getImageData(0, 0, w, h).data.slice();
  });
  // One set of colours for the whole animation, taken from frames all along it.
  const every = Math.max(1, Math.floor(frames.length / 10));
  const picked = frames.filter((_, index) => index % every === 0);
  const pool = new Uint8Array(picked.length * w * h * 4);
  picked.forEach((frame, index) => pool.set(frame, index * w * h * 4));
  const palette = quantize(pool, SAME);
  while (palette.length < 256) palette.push([0, 0, 0]);

  const pixels: Uint8Array[] = [];
  for (const frame of frames) pixels.push(await indexed(frame, palette));
  const head = await opening(pixels[0]!, palette);
  const gif = GIFEncoder();
  gif.writeFrame(pixels[0]!, w, h, { palette, delay: FIRST_DELAY, repeat: 0, dispose: 1 });
  const shown = pixels[0]!.slice();
  const win = WINDOW[kind];
  for (let index = 1; index < pixels.length; index += 1) {
    const frame = pixels[index]!.slice();
    for (let pixel = 0; pixel < frame.length; pixel += 1) {
      // Nothing outside the window is ever touched again: what is written there is the
      // player's own, drawn on their phone, and is not the same as what was written here.
      const x = pixel % w;
      const y = (pixel - x) / w;
      const inside = x >= win.x && x < win.x + win.w && y >= win.y && y < win.y + win.h;
      if (!inside || frame[pixel] === shown[pixel]) frame[pixel] = SAME;
      else shown[pixel] = frame[pixel]!;
    }
    gif.writeFrame(frame, w, h, { delay: reel.delays[index] ?? 60, transparent: true, transparentIndex: SAME, dispose: 1 });
  }
  gif.finish();
  const preview = gif.bytes();
  for (let byte = 0; byte < head.length; byte += 1) if (preview[byte] !== head[byte]) throw new Error("the opening made alone is not the opening of the whole");
  const rest = preview.subarray(head.length);
  const kept = new Uint8Array(768 + rest.length);
  palette.forEach(([r, g, b], index) => kept.set([r ?? 0, g ?? 0, b ?? 0], index * 3));
  kept.set(rest, 768);

  // The window of the first frame, in the palette's colours exactly, so that a phone's first
  // frame has the same pixels there as the frames that follow were worked out against.
  const first = document.createElement("canvas");
  first.width = win.w;
  first.height = win.h;
  const paint = first.getContext("2d")!;
  const image = paint.createImageData(win.w, win.h);
  for (let y = 0; y < win.h; y += 1) {
    for (let x = 0; x < win.w; x += 1) {
      const [r, g, b] = palette[pixels[0]![(win.y + y) * w + win.x + x]!]!;
      image.data.set([r ?? 0, g ?? 0, b ?? 0, 255], (y * win.w + x) * 4);
    }
  }
  paint.putImageData(image, 0, 0);
  return { scene: await png(first), kept, preview };
}

async function png(canvas: HTMLCanvasElement): Promise<Uint8Array> {
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("no picture came of the canvas");
  return new Uint8Array(await blob.arrayBuffer());
}

/** The still that a pasted link is shown with: the catch, and the name of the game beside it. */
function still(scene: HTMLCanvasElement): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 630;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = DARK;
  ctx.fillRect(0, 0, 1200, 630);
  rounded(ctx, 14, 14, 1172, 602, 18);
  ctx.fillStyle = VELLUM;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.save();
  rounded(ctx, 54, 40, 252, 549, 10);
  ctx.clip();
  ctx.drawImage(scene, 54, 40);
  ctx.restore();
  rounded(ctx, 54, 40, 252, 549, 10);
  ctx.stroke();
  line(ctx, [["FIFTEEN ROOMS. ONE FALLING KING.", LAPIS]], 356, 150, `700 32px ${UI}`, 4, "left");
  line(ctx, [["T", VERMILION], ["he Great", INK]], 352, 300, `700 150px ${DISPLAY}`, 0, "left");
  line(ctx, [["Egg Drop", INK]], 352, 440, `700 150px ${DISPLAY}`, 0, "left");
  line(ctx, [["All you can do is throw straw.", INK]], 356, 530, `400 50px ${DISPLAY}`, 0, "left");
  return canvas;
}

function base64(bytes: Uint8Array): string {
  let text = "";
  for (let at = 0; at < bytes.length; at += 0x8000) text += String.fromCharCode(...bytes.subarray(at, at + 0x8000));
  return btoa(text);
}

/** Every file of the share cards, by name, in base 64. */
export async function build(): Promise<Record<string, string>> {
  const hooks = (window as unknown as { __egg: Hooks }).__egg;
  await Promise.all(FACES.map((face) => document.fonts.load(face)));
  await Promise.all([`700 150px ${DISPLAY}`, `700 32px ${UI}`].map((face) => document.fonts.load(face)));
  const link = "kevinhegg.github.io/great-egg-drop";
  const invite = theCatch(hooks);
  const invited = await animate("invite", invite, { kind: "invite", link });
  const challenge = theNest(hooks);
  const challenged = await animate("challenge", challenge, { kind: "challenge", link, score: 3150, rooms: 15, eggs: 17, bales: 6 });
  return {
    "invite.png": base64(invited.scene),
    "invite.bin": base64(invited.kept),
    "challenge.png": base64(challenged.scene),
    "challenge.bin": base64(challenged.kept),
    "card.png": base64(await png(still(invite.still!))),
    "preview-invite.gif": base64(invited.preview),
    "preview-challenge.gif": base64(challenged.preview),
  };
}
