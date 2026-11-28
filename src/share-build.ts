/**
 * The making of the share cards. This is not part of the game: nothing in the game imports it.
 * `scripts/share-cards.mjs` opens the game from the dev server in a browser a thousand pixels
 * wide, loads this, and writes what `build()` gives back into `public/share/`.
 *
 * Each card is a few seconds of film and a still of how it starts: the picture a shared link
 * is shown with. Its scene is a small one from a real room, played by the scripted player and
 * seen by a camera that does not move (in a window that wide the whole room is in view, so it
 * has no need to). Because nothing moves but him and the straw, a frame is little more than
 * what is different from the frame before it, and that is most of what makes the films small.
 */
import { CARD, DARK, DISPLAY, FACES, INK, LAPIS, UI, VELLUM, VERMILION, WINDOW, drawCard, line, rounded, type CardKind } from "./share-card";
import { film } from "./share-mp4";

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
/** How long each frame of a film is shown, in milliseconds: the same as a step of the game is long. */
const FRAME = 60;
/** A card is drawn twice the size it is laid out at, for a phone's screen. */
const TWICE = 2;
const twice = (size: { w: number; h: number }): { w: number; h: number } => ({ w: size.w * TWICE, h: size.h * TWICE });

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
    all.push(grab(hooks, crop, twice(WINDOW.invite)));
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
    scenes.push(grab(hooks, crop, twice(WINDOW.challenge)));
  }
  // It opens with him already on the ramp, for the places that show only a first frame.
  const order = [...range(8, 44), ...range(0, 7)];
  return { scenes: order.map((frame) => scenes[frame]!), delays: order.map((frame) => (frame === 44 ? 2500 : 60)) };
}

const range = (from: number, to: number): number[] => Array.from({ length: to - from + 1 }, (_, index) => from + index);

interface Made {
  /** The card as its film starts: the picture a link is shown with where films are not. */
  first: Uint8Array;
  film: Uint8Array;
}

async function animate(kind: CardKind, reel: Reel, link: string): Promise<Made> {
  const size = twice(CARD);
  const card = (scene: HTMLCanvasElement): HTMLCanvasElement => {
    const canvas = document.createElement("canvas");
    canvas.width = size.w;
    canvas.height = size.h;
    const ctx = canvas.getContext("2d")!;
    ctx.scale(TWICE, TWICE);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    drawCard(ctx, kind, link, scene);
    return canvas;
  };
  // Drawn once and thrown away: a canvas does not draw its letters quite the same the first time as after.
  card(reel.scenes[0]!);
  // Every frame is as long as the next, so a scene that is held is the same frame over and over: that costs next to nothing.
  const frames: HTMLCanvasElement[] = [];
  reel.scenes.forEach((scene, index) => {
    const drawn = card(scene);
    for (let shown = 0; shown < Math.max(1, Math.round((reel.delays[index] ?? FRAME) / FRAME)); shown += 1) frames.push(drawn);
  });
  return { first: await png(frames[0]!), film: await film(frames, FRAME, 1_600_000) };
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
  const invited = await animate("invite", invite, link);
  const challenge = theNest(hooks);
  const challenged = await animate("challenge", challenge, link);
  return {
    "invite.png": base64(invited.first),
    "invite.mp4": base64(invited.film),
    "challenge.png": base64(challenged.first),
    "challenge.mp4": base64(challenged.film),
    "card.png": base64(await png(still(invite.still!))),
  };
}
