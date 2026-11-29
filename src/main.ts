import "./style.css";
import { Sound } from "./audio";
import { Stage } from "./render/stage";
import { BOIL, Game, IDLE, KEG_SHAKE, LEVELS as KITCHEN, RUN_EGGS, RUN_LEVELS, RUN_POINTS, RUN_STOCK, STEP, loadPhysics, nextEgg, roosted, runScore, toppedUp, type Carry, type GameEvent, type Input, type LevelDef } from "./sim/kitchen";
import { LETS, PLANS, pilot, seated, tipping } from "./sim/pilot";
import { TOWERS, TOWER_DOORS } from "./sim/towers";
import { TURN_ART, guideCards } from "./guide";
import { share } from "./share";
import { beatFrom } from "./share-link";

/**
 * `?tower=windy` is another house: its own rooms, its own law, and its own stars, kept apart
 * from the kitchen's. The kitchen is the house with no name on the address, and nothing here
 * changes it.
 */
const tower = TOWERS[new URLSearchParams(location.search).get("tower") ?? ""] ?? null;
const PACE = tower?.pace ?? 1;
const LEVELS = tower ? tower.levels : KITCHEN;
const STORAGE_KEY = tower ? `eggscape:tower:${tower.key}:v1` : "eggscape:kitchen:v2";
/** The Great Egg Run of whichever house this is: its rooms, its eggs, its cart, and what a run of it scores. */
const RUNS = tower ? tower.levels : RUN_LEVELS;
const EGGS = tower ? tower.run.eggs : RUN_EGGS;
const STOCK = tower ? tower.run.stock : RUN_STOCK;
const tally = (rooms: number, eggs: number, bales: number): number => runScore(rooms, eggs, bales, LEVELS.length);
try {
  // The Windy Tower was the Slow Tower for a day: stars won under that name come with it.
  const old = "eggscape:tower:rocket:v1";
  if (tower && localStorage.getItem(STORAGE_KEY) === null && localStorage.getItem(old) !== null) localStorage.setItem(STORAGE_KEY, localStorage.getItem(old)!);
} catch {
  // A private window: nothing was kept, so there is nothing to bring.
}
const $ = <T extends HTMLElement = HTMLElement>(id: string): T => document.getElementById(id) as T;

interface Saved {
  /** The best stars for each room, by its key. */
  stars: Record<string, number>;
  /** The lowest roost he has been got to: the room that can be started from. */
  reached: number;
  muted: boolean;
  /** The Great Egg Run: the best score there has been, and the run that is under way, if one is. */
  score: number;
  eggRun: Standing | null;
  /**
   * Whether the Great Egg Run can be started. It opens when he has been got home through the
   * whole house once, with any stars: the run is for someone who knows the rooms.
   */
  runOpen: boolean;
  /** The score a friend's challenge link asked to have beaten, until it is; or nothing. */
  dare: number | null;
}

/** Where a Great Egg Run stands: the room its egg is at the top of, what that egg has, and the eggs there are, counting it. */
interface Standing {
  room: number;
  carry: Carry;
  eggs: number;
}

/** A score to beat, as it comes off a link or out of storage: a whole number that a run could be, or nothing. */
function dared(value: unknown): number | null {
  const score = Math.floor(Number(value));
  return score >= 1 && score <= 99_999 ? score : null;
}

function load(): Saved {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") as Partial<Saved>;
    const stars: Record<string, number> = {};
    for (const level of LEVELS) stars[level.key] = Math.min(3, Math.max(0, Number(raw.stars?.[level.key]) || 0));
    let reached = Math.min(LEVELS.length - 1, Math.max(0, Number(raw.reached) || 0));
    // A room that has been done is a roost reached, even if the house has grown under it since.
    LEVELS.forEach((level, index) => {
      if ((stars[level.key] ?? 0) > 0) reached = Math.max(reached, Math.min(LEVELS.length - 1, index + 1));
    });
    const score = Math.max(0, Math.floor(Number(raw.score) || 0));
    const at = Math.floor(Number(raw.eggRun?.room));
    const carry = raw.eggRun?.carry;
    // A golden egg in a nest is an egg more, so there may be more of them than a run starts with.
    const eggs = Math.min(EGGS + LEVELS.length, Math.floor(Number(raw.eggRun?.eggs) || 0));
    const eggRun =
      at >= 0 && at < LEVELS.length && carry && eggs > 0
        ? { room: at, eggs, carry: { cracks: Math.max(0, Math.floor(Number(carry.cracks) || 0)), bales: Math.max(0, Math.floor(Number(carry.bales) || 0)), gilt: Boolean(carry.gilt) } }
        : null;
    // Open to whoever has finished the house, and left open for whoever was already running it
    // before it was kept behind the house.
    const runOpen = (Boolean(raw.runOpen) || (stars[LEVELS[LEVELS.length - 1]!.key] ?? 0) > 0 || score > 0 || eggRun !== null);
    return { stars, reached, muted: Boolean(raw.muted), score, eggRun, runOpen, dare: dared(raw.dare) };
  } catch {
    return { stars: {}, reached: 0, muted: false, score: 0, eggRun: null, runOpen: false, dare: null };
  }
}

function save(): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  } catch {
    // A private window: nothing is kept, and nothing needs to be.
  }
}

const saved = load();
const auto = new URLSearchParams(location.search).has("auto");
/**
 * A shared score arrives by the link of a challenge: a page of its own, `beat/3325/`, which is
 * this game under another name, or `?beat=3325` on the game's own address. It is kept, so that
 * the run it is answered with can say whether it did; and taken off the address, so that the
 * page opened again later is the game and not the challenge.
 */
const arrived = tower ? null : dared(beatFrom(location.pathname) ?? new URLSearchParams(location.search).get("beat"));
if (arrived !== null) {
  saved.dare = arrived;
  save();
  const rest = new URLSearchParams(location.search);
  rest.delete("beat");
  const query = rest.toString();
  history.replaceState(null, "", `${beatFrom(location.pathname) === null ? location.pathname : import.meta.env.BASE_URL}${query ? `?${query}` : ""}`);
}
/** `?run` starts the Great Egg Run straight away, and opens it for good: the way in for testing. */
const single = new URLSearchParams(location.search).has("run");
if (single && !saved.runOpen) {
  saved.runOpen = true;
  save();
}
/** `?room=6` opens the house at that room, counting from one, and takes it as reached. */
const asked = Math.floor(Number(new URLSearchParams(location.search).get("room")));
if (asked >= 1 && asked <= LEVELS.length && asked - 1 > saved.reached) {
  saved.reached = asked - 1;
  save();
}
const stage = new Stage($("stage"));
stage.whole = tower !== null;
const sound = new Sound();
sound.muted = saved.muted;

let game: Game | null = null;
/** Which room of the house is being played, from the top. */
let room = 0;
/** The stars won in each room on this way down. */
const won: number[] = [];
/**
 * The Great Egg Run is on: what the egg now in play came into this room with, and how many eggs
 * there are, counting that one.
 */
let run: { carry: Carry; eggs: number } | null = null;
let driver: ((game: Game) => Input) | null = null;
/** The scripted player has been put in for this room by hand: it lets him go at its own moment, and stops at the card. */
let piloted = false;
let accumulator = 0;
/** The bale the player has asked for, waiting for the next step. */
let pending: { x: number; y: number } | null = null;
/** A finger is down and has not let go: the bale is shown where it would land. */
let aiming = false;
let resultAt = -1;
/** When the run ended, in the game's own time. */
let overAt = 0;
let resultShown = false;
let runs = 0;
/** What the player has been told, and how often, so nobody is nagged. */
const told = new Map<string, number>();
let flung = false;
let lastKnock = 0;
/** The pan he went into hangs under a gap, not the one on the stove. */
let friedHung = false;
/** Where the revolving door stopped, if it has, and whether that shutter stayed shut; what else has happened to it. */
let stoppedAt: string | null = null;
let stoppedShut = false;
let unbarred = false;
let reentered = false;
/** In the cistern: the spout is stopped, the raft has gone without him and which way, and he is under water. */
let plugged = false;
let washed: "spout" | "weir" | null = null;
let sunk = false;
/** In the cellar: the barrel has him; the treadle went, and whether it threw him; and a bale was in the barrel's way. */
let flattened = false;
let trodden: "threw" | "empty" | null = null;
let crushed = false;
/** A mine went off under him. */
let mined = false;
/** In the bakehouse: he is in the embers; where bales have burned away; and whether the kettle has blown, and with him on it. */
let toasted = false;
let ashes: number[] = [];
let blown: "threw" | "empty" | null = null;
/** In the pastry: the blackbirds are out, and whether they took him. */
let flown: "took" | "empty" | null = null;
/** In the pantry: which gloves have hit him, whether the first hit a bale instead, and what the egg trap went for. */
let punches: number[] = [];
let fedFirst = false;
let snapped: "egg" | "bale" | null = null;
/** In the larder: whether the cat has had him, whether straw was lying on her floor when she did, and whether the bale she took was the one in the hole. */
let clawed = false;
let stale = false;
let stolen = false;
/** In the yard: where a pot came down on him (-1 if none has), and where one has gone through a bale. */
let crowned = -1;
let potted: number[] = [];
/** In the granary: the mice had a bale he had not yet got to; and the fan put him behind the floor. */
let nibbled = false;
let winnowed = false;
/** In the breakfast room: how the toaster last popped; whether the fan has run; and that he ended on the wires. */
let popped: "took" | "empty" | null = null;
let fanned = false;
let wired = false;
/** In the gun room: the ball had him; he has been fired; a ball went through a bale; and the cannon went off at nothing. */
let shot = false;
let fired = false;
let holed = false;
let blank = false;
/** In the stillroom: a bale was thrown at a tile the treacle had not got to; and the bang shook a stair off the wall, or had him. */
let dry = false;
let shook = false;
let kegged = false;
/** In the mill: the rocket went with him still on its shelf; and it went while the wheel was dry. */
let rocketed = false;
let parched = false;
/** He is being shown coming down from the roost above, and cannot be let go until he has landed. */
let arriving = false;

/** What is said as each room begins: the one thing in it that will not wait. */
const OPENING: Record<string, [string, string]> = {
  larder: ["catch", "Tap where he will come down. A bale takes a moment to get there"],
  scullery: ["bridge", "A bale in the gap in the shelf, before he gets to it"],
  mill: ["sluice", "The wheel is dry, and jammed. First the water: a bale on the gold pan by the tank"],
  buttery: ["door", "The left shutter is barred. A bale on the gold pan stops the door at the next shutter it comes to"],
  cistern: ["raft", "The cistern is dry. A bale in the bottom of it, before he drops in"],
  servery: ["hoist", "The lift is at the bottom. A bale on the gold pan hauls it up a landing, and its roof is his bridge"],
  cellar: ["barrel", "Not yet. Once he is down in the bucket, a bale on the gold pan lets the barrel go"],
  bakehouse: ["embers", "Straw burns: on embers a bale lasts four seconds. One in the tray in his shelf, now"],
  pastry: ["jelly", "Each jelly throws him to the next, and the last throws him in the pan. A bale in a jelly stops it"],
};

/** What is said while he sits ready, in a room where there is something to watch for before he goes. */
const BRIEF: Record<string, [string, string]> = {
  granary: ["Learn the room: he knocks the light out.", " In the dark, mice eat a bale in five seconds"],
  breakfast: ["Toast pops three seconds after it goes in.", " A bale on the fan's gold pan is 2½ seconds of wind"],
  gunroom: ["A bale on the gold pan fires the cannon.", " Ball first: the crate has three more bales in it"],
  stillroom: ["A bale on the plunger blows the plank off his way down.", " A bale sticks to a tile the treacle has run over"],
  yard: ["Pots fall in three places, every four seconds.", " Let him go just after one hits the straw below him"],
};

/** What is said instead, in the Great Egg Run, in a room that has something in it only then. */
const HAMPER: [string, string] = ["A hamper of straw.", " Get him through it and the 3 bales in it go on your cart"];
const SIEVE: [string, string] = ["The gilder's sieve.", " A bale on its gold pan gilds him as he goes under. Gilt takes one knock. Still gold on the roost: one more egg"];
/** The same thing said at the top of a tower's run. */
const TOWER_RUN_BRIEF: [string, string] = ["The Great Egg Run.", ` ${EGGS} eggs to get down the tower. Cracks stay with an egg, and so does the cart: ${STOCK} bales, and the whole ones come down with him`];
const RUN_BRIEF: Record<string, [string, string]> = {
  larder: ["The Great Egg Run.", ` ${EGGS} eggs to get down the house. Cracks stay with an egg, and so does the cart: ${STOCK} bales, and the whole ones come down with him`],
  scullery: HAMPER,
  mill: SIEVE,
  cistern: ["A pail of limewash.", " A bale on its gold pan and it pours: under it, one crack is mended"],
  bakehouse: HAMPER,
  pantry: SIEVE,
  granary: ["A pail of limewash.", " A bale on its gold pan and it pours: under it, one crack is mended"],
  breakfast: HAMPER,
};

/**
 * The yard, by the clock: how long after he is let go he is over the gap, and on to the feather
 * bed; and how long a pot takes to get down to the gap, and to the pegs.
 */
const YARD_TIMES = { across: 3.7, bed: 3.3, toGap: 1.37, toPegs: 1.07 };

/** What each room has in it, for the map. */
const FEATURE: Record<string, string> = {
  larder: "A see-saw and a cat",
  scullery: "A see-saw that will not wait",
  mill: "A water wheel and a rocket",
  buttery: "A revolving door",
  cistern: "A raft",
  servery: "A dumbwaiter",
  cellar: "A barrel",
  bakehouse: "Embers and a kettle",
  pastry: "Jellies and a pie",
  pantry: "Boxing gloves and a hen",
  granary: "A light switch, mice and a fan",
  breakfast: "A toaster and a clockwork fan",
  gunroom: "A cannon and a crate of bales",
  stillroom: "Treacle and a keg of brandy",
  yard: "A falling sky",
};

function show(id: "title" | "dare" | "result" | "run"): void {
  $("title").hidden = id !== "title";
  $("dare").hidden = id !== "dare";
  $("result").hidden = id !== "result";
  $("hud").hidden = id === "title" || id === "dare";
  drawReady();
}

// ------------------------------------------------------------------ how it is played

/**
 * A phone on its side: the house is all height, and there is no playing it like that. So the
 * game stops where it is, the left of the screen says to turn the phone back, and the right is
 * the cards that say how it is played. The user: "landscape becomes an opportunity to learn
 * how to play the game". A short, wide window is the same case; a desktop's is not.
 */
const FLAT = matchMedia("(orientation: landscape) and (max-height: 520px)");
const GUIDE = guideCards(tower, EGGS, RUN_POINTS);
let guideOpen = false;
let guideAt = 0;

/** Whether the cards are up: asked for from the front card, or because the phone is on its side. */
const guiding = (): boolean => guideOpen || FLAT.matches;

function drawGuide(): void {
  const host = $("guide");
  host.hidden = !guiding();
  host.classList.toggle("lying", FLAT.matches);
  if (host.hidden) return;
  const card = GUIDE[guideAt]!;
  $("guide-art").innerHTML = card.art;
  $("guide-title").textContent = card.title;
  $("guide-line").textContent = card.line;
  $("guide-count").textContent = `${guideAt + 1} of ${GUIDE.length}`;
  $("guide-dots").replaceChildren(...GUIDE.map((_, index) => Object.assign(document.createElement("i"), { className: index === guideAt ? "on" : "" })));
  ($("guide-prev") as HTMLButtonElement).disabled = guideAt === 0;
  ($("guide-next") as HTMLButtonElement).disabled = guideAt === GUIDE.length - 1;
  if (!$("turn-art").firstChild) $("turn-art").innerHTML = TURN_ART;
}

function turnGuide(by: number): void {
  guideAt = Math.min(GUIDE.length - 1, Math.max(0, guideAt + by));
  drawGuide();
}

/** Whether a card that stands before the game is up: the front card, or a challenge that has come by a link. */
const fronted = (): boolean => !$("title").hidden || !$("dare").hidden;

/** The bar that waits for him to be let go: there whenever he is sitting ready and nothing else is up. */
function drawReady(): void {
  const waiting = Boolean(game) && game!.phase === "ready" && !fronted() && $("result").hidden && !driver && !stage.arriving;
  $("ready").hidden = !waiting;
  // A room with a mine in it says so while there is time to look: twice in a sitting, and then no more.
  const brief = $("brief");
  // A tower's room says its one line here, while he waits and there is time to read it: said once he is let go, it lay over
  // the bottom of the room for as long as it took him to get there.
  const words = waiting ? game!.level.words : undefined;
  const said = waiting ? ((run ? (tower && room === 0 ? TOWER_RUN_BRIEF : RUN_BRIEF[game!.level.key]) : undefined) ?? BRIEF[game!.level.key] ?? (words ? (["", words.opening] as [string, string]) : undefined)) : undefined;
  const mine = waiting && game!.level.mines.length > 0 && (told.get("mine") ?? 0) < 2;
  const warn = mine || (said !== undefined && (words !== undefined || (told.get(briefKey(game!)) ?? 0) < 4));
  if (warn && (brief.hidden || brief.dataset.of !== game!.level.key)) {
    brief.dataset.of = game!.level.key;
    const red = document.createElement("b");
    red.textContent = said ? said[0] : "The red plate with the pennant is a mine.";
    brief.replaceChildren(red, said ? said[1] : " A bale dropped on it sets it off: do that before he gets near it");
  }
  brief.hidden = !warn;
  if (game) {
    $("ready-name").textContent = game.level.name;
    // In the run, the eggs there are and how this one's shell is go on a line of their own.
    const left = run ? [`${run.eggs} ${run.eggs === 1 ? "egg" : "eggs"}`, game.cracks === 1 ? "1 crack" : game.cracks > 1 ? `${game.cracks} cracks` : "", game.gilt ? "gilded" : ""].filter(Boolean).join(" · ") : "";
    $("ready-sub").textContent = run ? `${room + 1} of ${LEVELS.length} · ${game.balesLeft} ${game.balesLeft === 1 ? "bale" : "bales"}\n${left}` : `${room + 1} of ${LEVELS.length} · ${game.level.bales} bales`;
  }
}

/** Which of the things said over a waiting room this one is, for counting how often it has been said. */
function briefKey(current: Game): string {
  const key = current.level.key;
  if (run && tower && room === 0) return `brief:run:${key}`;
  if (run && RUN_BRIEF[key]) return `brief:run:${RUN_BRIEF[key]![0]}:${key}`;
  return BRIEF[key] || current.level.words ? `brief:${key}` : "mine";
}

function toast(text: string, kind: "" | "hint" | "bad" = ""): void {
  const host = $("toast");
  const line = document.createElement("p");
  line.textContent = text;
  if (kind) line.className = kind;
  host.append(line);
  while (host.children.length > 2) host.firstElementChild?.remove();
  setTimeout(() => line.remove(), kind === "hint" ? 3400 : 1500);
}

/** A hint is said at most twice in a sitting. */
function hint(key: string, text: string): void {
  const times = told.get(key) ?? 0;
  if (times >= 2 || told.get(`${key}:run`) === runs) return;
  told.set(key, times + 1);
  told.set(`${key}:run`, runs);
  toast(text, "hint");
}

/** A count that has just gone up says so: it swells, gold, and settles. */
function pop(counter: HTMLElement): void {
  counter.classList.remove("up");
  void counter.offsetWidth;
  counter.classList.add("up");
}

function drawHud(current: Game): void {
  const bales = $("bales");
  if (current.carried) {
    // A cart of straw is too many bales to draw: one, and how many there are.
    if (bales.dataset.count !== String(current.balesLeft)) {
      // The new figure swells if it is more than the old one: a hamper has been opened.
      bales.classList.toggle("up", Number(bales.dataset.count) < current.balesLeft);
      bales.dataset.count = String(current.balesLeft);
      const pip = document.createElement("i");
      pip.classList.toggle("gone", current.balesLeft === 0);
      const count = document.createElement("b");
      count.textContent = String(current.balesLeft);
      bales.replaceChildren(pip, count);
    }
  } else {
    if (bales.dataset.count !== undefined || bales.children.length !== current.balesHad) {
      delete bales.dataset.count;
      bales.replaceChildren(...Array.from({ length: current.balesHad }, () => document.createElement("i")));
    }
    Array.from(bales.children).forEach((pip, index) => pip.classList.toggle("gone", index >= current.balesLeft));
  }
  const shell = $("shell");
  shell.classList.toggle("cracked", current.cracks === 1);
  shell.classList.toggle("cracked-2", current.cracks >= 2);
  shell.classList.toggle("gilt", current.gilt);
  const eggs = $("eggs");
  eggs.hidden = !run;
  if (run && eggs.textContent !== String(run.eggs)) {
    if (Number(eggs.textContent) < run.eggs && eggs.textContent !== "") pop(eggs);
    eggs.textContent = String(run.eggs);
  }
  // Nothing is shown over the room but this, and this only while he is on his way down it.
  $("tally").hidden = current.phase === "ready" || fronted() || !$("result").hidden;
}

function drawSound(): void {
  for (const button of Array.from(document.querySelectorAll("button.sound"))) button.classList.toggle("off", sound.muted);
}

/** Set a room up with him sitting ready in it. With `arrive`, he is seen coming down into it from there. */
function fresh(index = room, arrive: { x: number; y: number; turn: number } | null = null): void {
  room = Math.min(LEVELS.length - 1, Math.max(0, index));
  const level = (run ? RUNS : LEVELS)[room]!;
  game?.dispose();
  game = new Game(level, run?.carry ?? null);
  driver = auto ? scripted(level) : null;
  piloted = false;
  stage.load(game, run ? RUNS : LEVELS, arrive);
  stage.aim(null);
  pending = null;
  aiming = false;
  resultAt = -1;
  resultShown = false;
  flung = false;
  friedHung = false;
  stoppedAt = null;
  stoppedShut = false;
  unbarred = false;
  reentered = false;
  plugged = false;
  washed = null;
  sunk = false;
  flattened = false;
  trodden = null;
  crushed = false;
  mined = false;
  toasted = false;
  ashes = [];
  blown = null;
  flown = null;
  punches = [];
  fedFirst = false;
  snapped = null;
  clawed = false;
  stale = false;
  stolen = false;
  crowned = -1;
  potted = [];
  nibbled = false;
  winnowed = false;
  popped = null;
  fanned = false;
  wired = false;
  shot = false;
  fired = false;
  holed = false;
  blank = false;
  dry = false;
  shook = false;
  kegged = false;
  rocketed = false;
  parched = false;
  accumulator = 0;
  $("toast").replaceChildren();
  drawHud(game);
}

/** The scripted player for a room; in the Great Egg Run, it puts a bale on every pail first. */
function scripted(level: LevelDef): (game: Game) => Input {
  const plan = PLANS[level.key]?.() ?? [];
  return pilot(run ? tipping(level, plan) : plan);
}

function begin(): void {
  if (!game || game.phase !== "ready" || stage.arriving) return;
  if (!$("brief").hidden) {
    const key = briefKey(game);
    told.set(key, (told.get(key) ?? 0) + 1);
  }
  runs += 1;
  if (run) {
    // Once he is let go the egg is in play: shut the door on it now and it is an egg lost.
    saved.eggRun = run.eggs > 1 ? { room, carry: nextEgg(run.carry), eggs: run.eggs - 1 } : null;
    save();
  }
  game.start();
  show("run");
  // A room of a tower has said its own words already, over the bar he waited on.
  const opening = OPENING[game.level.key];
  if (opening) hint(opening[0], opening[1]);
}

/** The same room again, from the shelf or from the roost above it: he sits ready, and the room can be looked over first. */
function restart(): void {
  // In the Great Egg Run nothing is had again for nothing: the R key is only the card's own button.
  if (run) {
    if (!$("result").hidden) $("again").click();
    return;
  }
  fresh(room);
  show("run");
}

/** The Great Egg Run from the top of the house; or, with a run that is under way, on from where it stands. */
function eggRun(standing: { room: number; carry: Carry; eggs?: number } | null = null): void {
  won.length = 0;
  const at = standing?.room ?? 0;
  run = { carry: toppedUp(standing?.carry ?? { cracks: 0, bales: STOCK, gilt: false }, RUNS[at]!), eggs: standing?.eggs ?? EGGS };
  saved.eggRun = { room: at, carry: run.carry, eggs: run.eggs };
  save();
  fresh(at);
  show("run");
}

/** The next egg, at the top of the room the last one was lost in. */
function anotherEgg(): void {
  if (!run || run.eggs <= 0) return;
  fresh(room);
  show("run");
}

/** Out of the kitchen or the Great Egg Run, and back to the card at the front of the house. */
function leave(): void {
  run = null;
  fresh(0);
  drawTitle();
  show("title");
}

/** The card at the front of the house: what its buttons offer depends on how far he has been got. */
function drawTitle(): void {
  // The doors to the other houses: from the kitchen, each tower, the newest first; from a tower, the kitchen and the other tower.
  const others = TOWER_DOORS.filter((each) => each !== tower);
  const doors = [$("tower-door"), $("tower-door-2")];
  const ways: { say: string; to: string }[] = tower ? [{ say: "The Queen's kitchen", to: "" }, ...others.map((each) => ({ say: each.name, to: each.key }))] : others.map((each) => ({ say: each.name, to: each.key }));
  // They are folded away under one button until they are asked for: the front card is the way in to this house first.
  $("towers-say").textContent = tower ? "Other houses" : "Towers";
  $("towers-new").hidden = tower !== null;
  doors.forEach((door, index) => {
    const way = ways[index];
    door.hidden = !way;
    if (!way) return;
    door.textContent = way.say;
    door.dataset.to = way.to;
  });
  if (tower) {
    // Another house: its own name over the door, its own Great Egg Run, and the way back to the kitchen.
    $("title-eyebrow").textContent = `${LEVELS.length} rooms of ${tower.of}`;
    $("title-name").textContent = tower.name;
    $("title-story").textContent = "The same Egg King, and the same straw. A different house.";
    // Its law, and no more: how the house is played is on the cards, a tap away.
    $("title-how").replaceChildren(Object.assign(document.createElement("b"), { textContent: `${tower.law}.` }));
    $("go").textContent = "Into the tower";
    $("older").hidden = true;
  }
  const one = $("one") as HTMLButtonElement;
  const best = saved.score > 0 ? ` · best ${saved.score.toLocaleString("en")}` : "";
  one.disabled = !saved.runOpen;
  one.textContent = !saved.runOpen ? "The Great Egg Run · locked" : saved.eggRun ? `The Great Egg Run · room ${saved.eggRun.room + 1} of ${LEVELS.length}` : `The Great Egg Run${best}`;
  // Under it, while it is shut: what opens it and how far off that is. How it is scored is on the cards.
  const shut = $("one-shut");
  shut.hidden = saved.runOpen;
  const done = LEVELS.filter((level) => (saved.stars[level.key] ?? 0) > 0).length;
  // And the way back in to where he had got to.
  const resume = $("resume");
  resume.hidden = saved.reached === 0;
  resume.textContent = `Continue · ${LEVELS[saved.reached]!.name}`;
  shut.textContent = `Opens when all ${LEVELS.length} rooms are done. ${done === 0 ? "None yet." : `${done} so far.`}`;
}

/** Off the roost and down into the next room, where he sits on the hatch until he is let go. */
function descend(): void {
  if (!game || game.phase !== "home" || room >= LEVELS.length - 1) return;
  const egg = game.egg;
  let back = 0;
  let made = 0;
  if (run) {
    // What is still a bale is forked back on to the cart, and the hen makes the cart up to the
    // next room's own stack if it is short of that.
    back = game.salvage;
    // The gold stays with the hen: the egg it earned went into the basket when he got to her.
    const carry = roosted(game.carry).carry;
    run.carry = toppedUp(carry, RUNS[room + 1]!);
    made = run.carry.bales - carry.bales;
    saved.score = Math.max(saved.score, tally(room + 1, 0, 0));
    saved.eggRun = { room: room + 1, carry: run.carry, eggs: run.eggs };
    save();
  }
  fresh(room + 1, { x: egg.x, y: egg.y, turn: egg.turn });
  arriving = true;
  show("run");
  sound.cluck();
  if (back > 0) toast(`${back === 1 ? "1 bale" : `${back} bales`} back on the cart`);
  if (made > 0) toast(`The hen makes it up to ${run!.carry.bales} bales`);
}

/** The whole house again, from the larder shelf. */
function fromTop(): void {
  won.length = 0;
  run = null;
  fresh(0);
  show("run");
}

function narrate(event: GameEvent, current: Game): void {
  switch (event.type) {
    case "throw":
      sound.toss();
      break;
    case "empty":
      sound.click();
      $("bales").classList.remove("out");
      void $("bales").offsetWidth;
      $("bales").classList.add("out");
      toast("No bales left", "bad");
      break;
    case "bale": {
      sound.bale();
      // Thrown at a tile the treacle has not got to yet, it does not stick.
      const wall = current.treacles.find(({ def }) => event.x > def.x0 && event.x < def.x1 && event.y > def.y0 && event.y < def.y1);
      if (wall && current.phase === "run" && event.y < wall.front && !current.bales.some((bale) => bale.id === event.id && bale.stuck)) {
        dry = true;
        toast("Dry tile: it will not stick", "bad");
      }
      break;
    }
    case "stuck":
      sound.squelch();
      break;
    case "fuse":
      sound.straw();
      sound.click();
      sound.fuse();
      toast("Fuse lit: three seconds");
      break;
    case "shaken":
      sound.squelch();
      if (!shook) toast("The bang shook a stair off the wall", "bad");
      shook = true;
      break;
    case "bang":
      sound.boom(true);
      if (event.near) kegged = true;
      toast(event.near ? "Too close!" : "Boom! The way down is open", event.near ? "bad" : "");
      break;
    case "rocket": {
      sound.straw();
      sound.rocket();
      const wet = current.wheels.some((wheel) => wheel.wet);
      rocketed = event.rode;
      parched = !wet;
      toast(event.rode ? "Too soon! He was still on the shelf" : wet ? "Whoosh! The wheel is free" : "The wheel is free, and dry", event.rode || !wet ? "bad" : "");
      break;
    }
    case "lever":
      sound.click();
      sound.clockwork();
      toast("Toast is in: three seconds");
      break;
    case "pop":
      popped = event.took ? "took" : "empty";
      sound.twang();
      sound.pop();
      toast(event.took ? "Pop!" : "It popped without him", event.took ? "" : "bad");
      break;
    case "dart":
      sound.twang();
      break;
    case "balloon":
      sound.pop();
      break;
    case "clout":
      sound.bale();
      sound.whoosh();
      break;
    case "scorch":
      sound.sizzle();
      break;
    case "teeter":
      sound.seesaw();
      break;
    case "stoke":
      sound.roar();
      break;
    case "shot":
      sound.cannon();
      sound.boom(true);
      if (event.what === "egg") fired = true;
      if (event.what === "none") blank = true;
      if (event.what === "ball" && current.phase === "broken") shot = true;
      if (event.what === "none") toast("Fired at nothing", "bad");
      break;
    case "crate":
      if (event.by === "ball") sound.splinter();
      sound.straw();
      toast(event.by === "egg" ? `+${event.bales} bales from the hamper` : `${event.bales} more bales!`);
      $("bales").classList.remove("out");
      break;
    case "tip":
      sound.click();
      if (event.pours === "gold" && current.gilt) toast("He is gilded already", "bad");
      else if (event.pours === "lime" && current.cracks === 0) toast("He has no crack to mend", "bad");
      break;
    case "gilt":
      sound.tin();
      toast("Gilded!");
      break;
    case "mend":
      sound.splash();
      toast("A crack mended!");
      break;
    case "flake":
      sound.shield();
      toast("The gilt took it");
      break;
    case "holed":
      holed = true;
      sound.straw();
      toast("The ball went through that bale", "bad");
      break;
    case "thud":
      sound.clang();
      break;
    case "burst":
      sound.straw();
      toast("Saved!");
      break;
    case "soft":
      sound.bump(event.jolt);
      break;
    case "knock":
      lastKnock = event.jolt;
      sound.bump(event.jolt * 2);
      break;
    case "crack":
      sound.crack(true);
      toast(event.cracks >= 2 ? "One more and he's done" : "Cracked!", "bad");
      $("shell").classList.remove("hit");
      void $("shell").offsetWidth;
      $("shell").classList.add("hit");
      break;
    case "sluice":
      sound.sluice();
      // It is not dry any more: stop saying so.
      for (const line of Array.from($("toast").querySelectorAll("p.hint"))) line.remove();
      break;
    case "water":
      if (current.level.tanks.length > 0) {
        sound.splash();
        if (!plugged) hint("spout", "The spout in the cistern's left wall runs to the pan. Stand a bale in its mouth");
      } else {
        sound.mill();
      }
      break;
    case "plug":
      plugged = true;
      for (const line of Array.from($("toast").querySelectorAll("p.hint"))) line.remove();
      break;
    case "spill":
      sound.splash();
      break;
    case "wash":
      washed = event.over;
      sound.splash();
      toast("The raft has gone without him", "bad");
      break;
    case "splash":
      sunk = true;
      sound.splash();
      break;
    case "hoist":
      sound.clockwork();
      for (const line of Array.from($("toast").querySelectorAll("p.hint"))) line.remove();
      break;
    case "landing":
      sound.thud(12);
      sound.shutter();
      break;
    case "roll":
      sound.groan();
      for (const line of Array.from($("toast").querySelectorAll("p.hint"))) line.remove();
      break;
    case "tread":
      trodden = event.threw ? "threw" : "empty";
      sound.seesaw();
      toast(event.threw ? "Thrown clear!" : "The bucket was empty", event.threw ? "" : "bad");
      break;
    case "crush":
      crushed = true;
      sound.straw();
      toast("Flattened!", "bad");
      break;
    case "smash":
      sound.smash();
      sound.rubble(8);
      // Not before: a bale in the barrel's way is flattened.
      if (trodden === "threw") hint("under", "The barrel has gone by. Now a bale under the end of the run, before he comes off it");
      break;
    case "bung":
      sound.boom(false);
      break;
    case "flat":
      flattened = true;
      break;
    case "blast":
      if (event.by === "egg") {
        mined = true;
        sound.boom(true);
      } else {
        sound.boom(false);
        sound.straw();
        toast(event.near ? "Too close!" : "Boom!", event.near ? "bad" : "");
      }
      break;
    case "kindle":
      sound.fuse();
      if (event.kettle) sound.whistle(BOIL);
      break;
    case "ash":
      ashes.push(event.x);
      sound.sizzle();
      break;
    case "toast":
      toasted = true;
      break;
    case "blow":
      blown = event.threw ? "threw" : "empty";
      sound.pop();
      if (event.threw) hint("grill", "Now, while he is in the air: a bale in the embers ahead of him");
      else toast("It blew without him", "bad");
      break;
    case "boing":
      sound.boing();
      break;
    case "set":
      sound.squelch();
      break;
    case "birds":
      flown = event.took ? "took" : "empty";
      sound.birds();
      if (!event.took) toast("They have flown without him", "bad");
      break;
    case "drop":
      sound.cluck();
      break;
    case "unbar":
      unbarred = true;
      sound.shutter();
      toast("The bar is off!");
      break;
    case "release":
      reentered = true;
      sound.straw();
      hint("again", "Round again. Brake as he passes the bottom, and it stops at the left");
      break;
    case "fling":
      flung = true;
      sound.seesaw();
      // (A jelly's throw is a fling too, and no bale stops the pan it ends in.)
      if (holeOpen(current) && current.level.jellies.length === 0 && current.level.kettles.length === 0) hint("hole", "Now stop that hole, before he rolls into it");
      break;
    case "turning":
      sound.clockwork();
      break;
    case "brake":
      sound.brake();
      for (const line of Array.from($("toast").querySelectorAll("p.hint"))) line.remove();
      break;
    case "port":
      sound.shutter();
      stoppedAt = event.port;
      stoppedShut = event.shut;
      if (event.port === "top") toast("No way out at the top", "bad");
      else if (event.shut) toast("Barred!", "bad");
      break;
    case "caged":
      sound.shutter();
      toast("Caged!", "bad");
      break;
    case "punch":
      sound.pow();
      if (event.what === "egg") {
        punches.push(event.glove);
        toast("Pow!");
        // The first one is his way across. The next one is not.
        if (event.glove === 0 && current.level.gloves.length > 1) hint("feed", "Now a bale in front of the other glove takes the punch. It winds back for four seconds");
      } else {
        if (event.glove === 0) fedFirst = true;
        sound.straw();
        toast(event.glove === 0 ? "That was the glove he needed" : "It took the punch", event.glove === 0 ? "bad" : "");
        for (const line of Array.from($("toast").querySelectorAll("p.hint"))) line.remove();
      }
      break;
    case "wound":
      sound.click();
      break;
    case "lure":
      sound.tin();
      break;
    case "wake":
      sound.mew();
      for (const line of Array.from($("toast").querySelectorAll("p.hint"))) line.remove();
      hint("cat", "That woke the cat! Throw her a bale of her own, quick");
      break;
    case "leap":
      if (event.at === "egg") sound.yowl();
      break;
    case "fetch": {
      stolen = current.level.pits.some((pit) => Math.abs(pit.x - event.x) < pit.w / 2 + 0.3 && event.y < pit.y + 0.7);
      sound.straw();
      sound.purr();
      toast(stolen ? "She has the bale out of the hole!" : "She would rather have the straw", stolen ? "bad" : "");
      for (const line of Array.from($("toast").querySelectorAll("p.hint"))) line.remove();
      break;
    }
    case "pounce": {
      clawed = true;
      const cat = current.cats[0]?.def;
      stale = !!cat && current.bales.some((bale) => bale.x > cat.x0 && bale.x < cat.x1 && bale.y > cat.y0 && bale.y < cat.y1 && !current.level.pits.some((pit) => Math.abs(pit.x - bale.x) < pit.w / 2 + 0.3));
      break;
    }
    case "dark":
      sound.lightsOut();
      // Unless that bale went while the light was on.
      if (!current.level.sockets[0] || ![...current.bales, ...current.incoming].some((bale) => Math.abs(bale.x - current.level.sockets[0]!.x) < 0.6)) {
        hint("dark", "Lights out! A bale in the first gap, from memory");
      }
      break;
    case "gnawed": {
      sound.squeak();
      // Was it one he still wanted? The gap in the loft, the fan's mouth, the gap in the floor.
      const egg = current.egg;
      const [loft, mouth, floor] = current.level.sockets;
      const fan = current.level.fans[0];
      const near = (socket: typeof loft): boolean => socket?.seat !== undefined && Math.abs(event.x - socket.x) < 0.6 && Math.abs(event.y - socket.seat.y) < 0.6;
      const above = fan !== undefined && egg.y > fan.y + fan.tall;
      const wanted = (near(loft) && above && egg.x > loft!.x + 0.3) || (near(mouth) && above) || (near(floor) && (above || egg.x < floor!.x + 0.3));
      if (wanted && current.phase === "run") {
        nibbled = true;
        toast("The mice had that one too soon", "bad");
      }
      break;
    }
    case "fan":
      sound.fan(event.on);
      if (event.wound) {
        if (event.on) {
          fanned = true;
          sound.clockwork();
        }
      } else if (!event.on && current.phase === "run") toast("That has stopped the fan");
      break;
    case "snap":
      snapped = event.by;
      sound.snap();
      if (event.by === "bale") {
        sound.straw();
        toast("Snap! And the bar is a bridge");
      }
      break;
    case "pot":
      if (current.phase === "ready") {
        // Before he is let go they are only keeping time.
        sound.crash(false, event.hit === "pan");
        break;
      }
      if (event.hit === "egg") {
        crowned = event.column;
        sound.crash(true);
      } else if (event.hit === "bale") {
        potted.push(event.column);
        sound.crash(true);
        sound.straw();
        // The roof is there to be hit. The bridge is not.
        const roofed = event.column === 2 && Math.abs(current.egg.x - event.x) < 1;
        if (current.phase === "run") toast(roofed ? "The roof took it!" : event.column === 1 ? "There goes the bridge" : "Straw took it", roofed || event.column !== 1 ? "" : "bad");
      } else {
        sound.crash(false, event.hit === "pan");
      }
      break;
    case "warn":
      toast("The hook!", "bad");
      sound.ratchet();
      break;
    case "broken":
      if (current.balls.some((ball) => Math.hypot(ball.x - event.x, ball.y - event.y) < 1.4)) shot = true;
      sound.splat();
      break;
    case "fried":
      friedHung = current.level.pits.some((pit) => pit.hung && Math.abs(pit.x - event.x) < 0.1 && Math.abs(pit.pan - event.y) < 0.1);
      winnowed = current.level.key === "granary" && event.x < current.level.left + 1.4;
      wired = current.level.toasters.some((rack) => Math.abs(event.x - rack.x) < rack.w / 2 + 0.2 && event.y > rack.floor - 0.5);
      sound.fry();
      break;
    case "caught":
      sound.winch();
      break;
    case "home": {
      sound.fanfare();
      // A golden egg in the nest is another egg in the basket, there and then.
      const more = run ? roosted(current.carry).eggs : 0;
      if (run && more > 0) {
        run.eggs += more;
        sound.tin();
        toast("Gold in the nest: +1 egg");
      }
      break;
    }
    default:
      break;
  }
}

/** Whether the hole in the bottom floor, the one over the stove, still has no bale in it. */
function holeOpen(current: Game): boolean {
  return current.level.pits.some(
    (pit) => !pit.hung && !current.bales.some((bale) => Math.abs(bale.x - pit.x) < 0.5 && Math.abs(bale.y - pit.y) < 0.9),
  );
}

/** He is down in the bucket under the barrel's rails. */
function inBucket(current: Game): boolean {
  const egg = current.egg;
  return current.barrels.some(({ def }) => egg.x > def.bucket.x0 && egg.x < def.bucket.x1 && egg.y > def.bucket.y0 && egg.y < def.bucket.y1 + 0.3);
}

function coach(current: Game): void {
  if (current.phase !== "run") return;
  const waits = current.level.seesaws.some((saw) => !saw.pass);
  if (waits && !flung && current.idle > 0.5 && seated(current)) {
    if (current.level.seesaws.some((saw) => !saw.pass && saw.throw !== undefined)) hint("back", "A bale on the gold end of the plank throws him back up to the door");
    else hint("seesaw", "Drop a bale on the gold end of the plank. The higher it falls from, the harder he is thrown");
  }
  // In the cistern, once he is sitting on his bale, the water is next.
  const vat = current.tanks[0];
  if (vat && !vat.open && current.egg.x > vat.def.x0 && current.egg.x < vat.def.x1 && current.egg.y < vat.def.weir + 1.2 && current.idle > 0.3) {
    hint("tap", "Now the water: a bale on the gold pan lets it in");
  }
  // And while he is still on the shelves, the spout wants stopping.
  if (vat && !plugged && current.egg.y < current.level.top - 4.5 && current.egg.y > vat.def.weir + 2) {
    hint("spout", "The spout in the cistern's left wall runs to the pan. Stand a bale in its mouth");
  }
  const egg = current.egg;
  // In the servery, the car is wanted in three places, one after another.
  const lift = current.lifts[0];
  if (lift) {
    const def = lift.def;
    if (lift.floor > 0 && !lift.aboard && egg.x > def.x + def.half + 0.4 && egg.y < def.floor + def.storey + def.tall) {
      hint("fetch", "He is over. Now a bale on the roof of the car brings it down to him: the gate is shut until it comes");
    }
    if (lift.aboard && !lift.moving && lift.floor === 0) hint("up", "He is aboard. A bale on the gold pan, and up he goes to the way out");
  }
  // In the cellar, the barrel is let go when he is in the bucket, and not before.
  const barrel = current.barrels[0];
  if (barrel && barrel.state === "chocked" && inBucket(current) && current.idle > 0.3) hint("release", "Now: a bale on the gold pan, and the barrel goes over his head");
  // In the bakehouse, the kettle wants its fire once he is on the lid, and not before.
  const kettle = current.kettles[0];
  if (kettle && kettle.on && kettle.heat === 0 && current.idle > 0.3) hint("boil", "He is on the lid. A bale in the fire under the kettle, and it will boil");
  // In the pastry, the pie is opened once he is on the crust.
  const pie = current.pies[0];
  if (pie && pie.on && current.idle > 0.3) hint("pie", "He is on the pie. A bale on the gold pan lets the blackbirds out");
  // In the scullery, once the gap is bridged, the long drop at the far wall is next; and then
  // the see-saw, which does not wait for him.
  if (current.level.key === "scullery") {
    const gap = current.level.pits.find((pit) => pit.hung);
    const bridged = gap !== undefined && current.bales.some((bale) => Math.abs(bale.x - gap.x) < 0.6 && Math.abs(bale.y - gap.y) < 0.9);
    if (bridged && egg.y > current.level.top - 4.5) hint("drop", "Next, a long drop at the left wall. Get a bale under it");
    if (!flung && egg.x < -2.2 && egg.y < current.level.top - 5.5) hint("timed", "This plank will not wait: a bale on its gold end while he is on the red");
  }
  // In the granary, each bale is wanted just before he gets to its place, and not sooner.
  if (current.level.key === "granary" && current.dark) {
    const [loft, mouth, floor] = current.level.sockets;
    const fan = current.level.fans[0];
    const laid = (socket: typeof loft): boolean => socket?.seat !== undefined && [...current.bales, ...current.incoming].some((bale) => Math.abs(bale.x - socket.x) < 0.5 && Math.abs(bale.y - socket.seat!.y) < 0.5);
    if (fan && loft && egg.y > fan.y + fan.tall && egg.x < loft.x - 0.9 && !laid(mouth)) hint("mouth", "Now the fan: a bale in its mouth, under the lamp, before he drops");
    if (fan && egg.y < fan.y - 2 && egg.x < -1 && !laid(floor)) hint("floor", "Now the gap in the floor, ahead of him");
  }
  // In the breakfast room: toast when he is well on his way to the toaster, wind when the toast is nearly done.
  const rack = current.toasters[0];
  if (rack) {
    const def = rack.def;
    const fan = current.fans[0];
    const coming = current.incoming.some((bale) => Math.abs(bale.x - def.x) < def.w / 2);
    if (rack.left < 0 && popped === null && !coming && egg.y > def.rim && egg.y < def.rim + 2.4 && egg.x > def.x + 1.2 && egg.x < def.x + 3) {
      hint("toast", "Now: a bale in the toaster. It pops three seconds after it goes in");
    }
    if (rack.left > 0.5 && rack.left < 2 && fan && fan.choked && !current.incoming.some((bale) => fan.def.pan !== undefined && Math.abs(bale.x - fan.def.pan.x) < 0.8)) {
      hint("wind", "Now the fan: a bale on its gold pan, so that it is blowing as he pops");
    }
    if (popped === "took" && egg.x < def.x - 1.4 && egg.y < def.floor) hint("tiles", "Over! Now a bale in the gap in the floor, ahead of him");
  }
  // In the gun room: the ball at once, then something to be fired into, then the match again.
  const gun = current.cannons[0];
  if (gun) {
    const [, bracket] = current.level.sockets;
    const padded = bracket?.seat !== undefined && [...current.bales, ...current.incoming].some((bale) => Math.abs(bale.x - bracket.x) < 0.6 && Math.abs(bale.y - bracket.seat!.y) < 0.6);
    if (gun.ball && current.time > 0.3 && current.time < 3.5) hint("ball", "Now: a bale on the gold pan fires the ball, through the crate. Before he gets down there");
    if (!gun.ball && current.balls.length === 0 && !padded && !fired) hint("butt", "Next he is the shot. A bale on the bracket on the far wall, for him to be fired into");
    if (!gun.ball && gun.aboard && padded && current.idle > 0.4) hint("fire", "He is in the barrel. A bale on the gold pan, and off he goes");
  }
  // In the stillroom: the keg first, since its bang has the low stairs off the wall; then the stair, from the top.
  const cask = current.kegs[0];
  if (cask) {
    const stuck = current.bales.filter((bale) => bale.stuck);
    const low = stuck.some((bale) => Math.hypot(bale.x - cask.def.x, bale.y - cask.def.y) < KEG_SHAKE);
    if (cask.lit < 0 && current.time > 0.2 && current.time < 3.4 && current.incoming.length === 0) hint("keg", "First: a bale on the plunger, top right. It sets off the keg under the plank");
    if (cask.lit >= 0 && !cask.gone && stuck.length >= 2 && !low) hint("bang", "Wait for the bang before the last stair: it shakes the low ones off the wall");
    if (cask.gone && !shook && stuck.length >= 2 && !low && egg.y > cask.def.plank.y0 + 2) hint("after", "Now the last stair, beside the cupboard, and a bale on the cupboard floor");
  }
  const wall = current.treacles[0];
  if (wall) {
    const def = wall.def;
    const stairs = current.bales.filter((bale) => bale.stuck).length;
    const thrown = current.incoming.length > 0;
    if (stairs === 0 && !thrown && wall.front < def.y1 - 0.5 && egg.y > def.y1) hint("stair", "Now: a bale on the treacle, under the end of his shelf. It will stick there");
    // Said once: the treacle is far enough ahead of him now for the rest of the stair to go down one after another.
    if (stairs > 0 && stairs < 3 && !thrown && egg.y > def.y0 + 1.8 && egg.x < def.x1) hint("stairs", "Next stairs: each a tile along and a step lower. No need to wait for him");
  }
  // In the yard, each bale goes after its own pot: as soon as the next one there cannot come before he is past.
  if (current.level.key === "yard") {
    const [, gap, bed] = current.skies;
    const laid = (socket: number): boolean => {
      const place = current.level.sockets[socket];
      return place?.seat !== undefined && current.bales.some((bale) => Math.abs(bale.x - place.x) < 0.5 && Math.abs(bale.y - place.seat!.y) < 0.5);
    };
    const falling = (column: number): boolean => current.pots.some((pot) => pot.column === column);
    if (gap && current.time < 2.2 && !laid(0) && !falling(1) && gap.next - current.sky + YARD_TIMES.toGap > YARD_TIMES.across - current.time) hint("bridge", "Now: a bale in the gap. The next pot there will come too late to burst it");
    if (bed && current.time > 1.2 && current.time < 6 && !laid(1) && !falling(2) && bed.next - current.sky + YARD_TIMES.toPegs > YARD_TIMES.bed - current.time && (laid(0) || egg.x < -1)) {
      hint("roof", "Now: a bale across the two pegs is a roof over the feather bed");
    }
  }
  // In the mill, the time the wheel has him is the time to get ready for what comes after it.
  const wheel = current.wheels[0];
  if (wheel) {
    const aboard = Math.hypot(egg.x - wheel.x, egg.y - wheel.y) < wheel.def.r;
    // While his shelf has the wheel he can sit in it, and that is the time for the rocket: after the water.
    if (wheel.jammed && aboard) {
      if (wheel.wet && current.idle > 0.3) hint("rocket", "He is in the wheel. Now the rocket: a bale on the gold pan under it");
      // Said only once he has sat there a while with nothing done: by then the room's first line is off the screen.
      if (!wheel.open && current.idle > 2.2) hint("wedged", "His shelf has the wheel jammed, and it is dry. Water first, then the rocket");
    }
    if (!wheel.jammed && wheel.wet && aboard && egg.x > wheel.x - 0.6) hint("ahead", "While the wheel has him: a bale under the drop at the wall, and one in the hole");
  }
}

function verdict(current: Game): { eyebrow: string; title: string; line: string } {
  const last = room === LEVELS.length - 1;
  const spare = current.level.spare;
  // A room of a tower says for itself what went wrong in it.
  const words = current.level.words;
  if (words && current.phase !== "home") {
    if (current.phase === "fried") return { eyebrow: "The Queen's breakfast", title: "Sunny side up", line: words.fried };
    if (current.phase === "caught") return { eyebrow: "The Queen's hook", title: "Hooked", line: words.caught };
    return { eyebrow: "A great fall", title: "Humpty Dumpty", line: words.broken };
  }
  if (tower && last && current.phase === "home" && current.stars === 3) {
    return { eyebrow: "Home", title: "Not a mark on him", line: `Down the whole of ${tower.name.replace(/^The /, "the ")}, and not a mark on him. The Empress Hen has counted him twice.` };
  }
  switch (current.phase) {
    case "home":
      if (!last) {
        const below = LEVELS[room + 1]!.name.replace(/^The /, "the ");
        if (current.stars === 3) return { eyebrow: "Safe on the roost", title: current.level.name, line: `Whole, and with straw to spare. The hen will keep him: whatever happens in ${below}, he starts again from here.` };
        if (current.cracks > 0) return { eyebrow: "Safe on the roost", title: current.level.name, line: `Cracked, but the hen will sit on him until he is mended. Whatever happens in ${below}, he starts again from here.` };
        return { eyebrow: "Safe on the roost", title: current.level.name, line: `Whole, though it took most of the straw. Whatever happens in ${below}, he starts again from here.` };
      }
      if (current.stars === 3) return { eyebrow: "Home", title: "Not a mark on him", line: "Out of the kitchen with the whole of it thrown after him, and not a mark on him. The Empress Hen has counted him twice." };
      if (current.cracks > 0) return { eyebrow: "Home", title: "Home, and cracked", line: flung && lastKnock > 0 ? "He met something harder than straw on the way. A gentler throw, or a bale where he hit." : "He is home, with a crack to show his mother." };
      return { eyebrow: "Home", title: "Home", line: `Whole, but it took all the straw in the room. Keep ${spare === 1 ? "one bale" : `${spare} bales`} back for the third star.` };
    case "broken":
      if (rocketed) {
        return { eyebrow: "A great fall", title: "Blast off", line: "He was still on his shelf when the rocket took it. Wait until he has rolled off the end of it and is sitting in the wheel: then the bale on the rocket's pan." };
      }
      if (clawed) {
        return {
          eyebrow: "A great fall",
          title: "The cat has him",
          line: stale
            ? "Straw that was lying there before she woke is nothing to the cat. Throw hers once the see-saw has gone off: she has the first bale that lands on her floor after that, and not him."
            : "The see-saw wakes the cat, and she takes a couple of seconds to get up. A bale thrown down on her floor in that time and she has that, and not him.",
        };
      }
      if (shot) {
        return { eyebrow: "A great fall", title: "Shot", line: "He was in front of the cannon when the ball went. Fire the ball as soon as he is let go, while he is still on the top shelf: after that the barrel is empty, and it is his way across the room." };
      }
      if (fired) {
        return holed
          ? { eyebrow: "A great fall", title: "Humpty Dumpty", line: "Fired across the room and into the wall: the ball had been through his bale first. Put that bale on the bracket after the ball has gone by, not before." }
          : { eyebrow: "A great fall", title: "Humpty Dumpty", line: "Fired across the room and into a bare wall. A bale on the bracket there, before the cannon is fired a second time." };
      }
      if (snapped === "egg") {
        return { eyebrow: "A great fall", title: "Taken in", line: "That hen is painted wood, and her nest is an egg trap. A bale in it sets the trap off instead: then its bar lies across the nest, and is his bridge to the real roost." };
      }
      if (crowned >= 0) {
        return {
          eyebrow: "A great fall",
          title: "Crowned",
          line:
            crowned === 0
              ? "A pot came down on him as he came off the top shelf. One falls there every four seconds: let him go just after it has landed."
              : crowned === 1
                ? "A pot came down the gap as he was crossing it. Let him go just after one has landed in front of him, and the gap's own pot is out of the way in time."
                : "A pot came down on him on the feather bed, where he is slow. A bale laid across the two pegs over it is a roof: lay it after a pot has come down there, and it takes the next.",
        };
      }
      if (kegged) {
        return { eyebrow: "A great fall", title: "Scrambled", line: "He was in the cupboard when the keg went off under it. The fuse burns for three seconds: light it as he is let go, and the bang is over long before he gets there." };
      }
      if (mined) {
        return { eyebrow: "A great fall", title: "Scrambled", line: "He rolled on to the mine, and it went off under him. A bale dropped on the red plate sets it off first: any time will do, so long as he is not near it." };
      }
      if (flattened) {
        return { eyebrow: "A great fall", title: "Flattened", line: "The barrel goes down its run whatever is on it, and he was on it. Let it go only when he is down in the bucket, under the rails: then it passes over his head." };
      }
      if (trodden === "threw") {
        return crushed
          ? { eyebrow: "A great fall", title: "Humpty Dumpty", line: "The barrel flattened that bale on its way to the crates, and he came off the end of the run with nothing under him. Throw it after the barrel has gone by: there is time." }
          : { eyebrow: "A great fall", title: "Humpty Dumpty", line: "Off the end of the run, and nothing under him. A bale under the end of it, once the barrel has gone by." };
      }
      return { eyebrow: "A great fall", title: "Humpty Dumpty", line: overAt < 4 ? "A long drop, and nothing under him. Tap the floor where he will come down, and do it early: the bale takes a moment." : "That was harder than a shell can take. Straw and sacks are soft; wood, stone and iron are not." };
    case "fried":
      if (current.level.toasters.length > 0 && wired) {
        if (popped === "took") {
          return fanned
            ? { eyebrow: "The Queen's breakfast", title: "Toasted", line: "Up he went, and down again on to the wires: the wind was not blowing while he was in the air. The fan runs for two and a half seconds: start it when the toast is nearly done, not when it goes in." }
            : { eyebrow: "The Queen's breakfast", title: "Toasted", line: "Up he went, and down again on to the wires. The fan can blow him over the dresser: a bale on its gold pan just before the toast pops." };
        }
        return popped === "empty"
          ? { eyebrow: "The Queen's breakfast", title: "Toasted", line: "The toast popped before he was on it, and he came down on the wires. It pops three seconds after it goes in: throw it when he is half way down the shelf." }
          : { eyebrow: "The Queen's breakfast", title: "Toasted", line: "Into the toaster, and on to the wires. A bale in the slot is toast: he lands on it, and three seconds after it went in it pops, and he goes up with it." };
      }
      if (current.level.treacles.length > 0) {
        const stairs = current.bales.filter((bale) => bale.stuck).length;
        if (stairs === 0) {
          return dry
            ? { eyebrow: "The Queen's breakfast", title: "Sunny side up", line: "That bale was thrown at a dry tile, and fell. Bales stick only where the treacle has run: wait for it to cover the tile, and then throw." }
            : { eyebrow: "The Queen's breakfast", title: "Sunny side up", line: "Off the shelf and into the long pan. Bales stick to the tiles the treacle has run over: one under the end of his shelf, and he lands on it." };
        }
        if (shook) {
          return { eyebrow: "The Queen's breakfast", title: "Sunny side up", line: "The bang shook the low stair off the wall before he got to it. Light the keg first, as he is let go, and lay the stair by the cupboard after it has gone off." };
        }
        return { eyebrow: "The Queen's breakfast", title: "Sunny side up", line: "The stair had a step missing. Each stuck bale leans down toward the cupboard and he rolls off its low end: the next goes one tile along and lower down, and the last is beside the cupboard." };
      }
      if (current.level.key === "granary") {
        if (winnowed) {
          return nibbled
            ? { eyebrow: "The Queen's breakfast", title: "Sunny side up", line: "The mice had the bale out of the fan's mouth before he dropped past it. They eat one in five seconds: throw it when he is nearly at the end of the loft." }
            : { eyebrow: "The Queen's breakfast", title: "Sunny side up", line: "The fan blew him to the wall and down behind the floor. A bale in its mouth stops the wind: its lamp shows in the dark, and goes red when it is stopped." };
        }
        return nibbled
          ? { eyebrow: "The Queen's breakfast", title: "Sunny side up", line: "The mice had that bale before he got to it. They eat one in five seconds, wherever it is: throw each when he is nearly there, not before." }
          : { eyebrow: "The Queen's breakfast", title: "Sunny side up", line: "Into a gap in the dark. There is one in the loft and one in the floor: learn where they are before he is let go, and tap there from memory." };
      }
      if (stolen) {
        return { eyebrow: "The Queen's breakfast", title: "Sunny side up", line: "The cat took the bale out of the hole: she has the first one that lands on her floor once she is awake. Stop the hole before the see-saw goes off, and throw her another." };
      }
      if (current.level.gloves.length > 0) {
        if (punches.includes(1)) {
          return { eyebrow: "The Queen's breakfast", title: "Sunny side up", line: "The second glove put him in the pan. It punches whatever drops in front of it, and a bale will do: after that it is four seconds winding itself back, and he drops past." };
        }
        return fedFirst
          ? { eyebrow: "The Queen's breakfast", title: "Sunny side up", line: "The first glove was the one he needed, and it was still winding back from the bale when he came to it. It is the second glove that wants feeding." }
          : { eyebrow: "The Queen's breakfast", title: "Sunny side up", line: "Into the pan. The first glove is his way across the room: leave that one alone." };
      }
      if (current.level.skies.length > 0) {
        return potted.includes(1)
          ? { eyebrow: "The Queen's breakfast", title: "Sunny side up", line: "A pot went through his bridge before he got to it. Throw that bale just after a pot has gone down the gap: then the next comes too late." }
          : { eyebrow: "The Queen's breakfast", title: "Sunny side up", line: "The gap in the long shelf wants a bale in it. Throw it after a pot has gone down the gap, not before: a pot goes through straw." };
      }
      if (toasted) {
        const egg = current.egg;
        return ashes.some((x) => Math.abs(x - egg.x) < 1.2)
          ? { eyebrow: "The Queen's breakfast", title: "Roasted", line: "That bale had burned away before he was over it. Straw lasts four seconds on embers: throw it when he is nearly there, not before." }
          : { eyebrow: "The Queen's breakfast", title: "Roasted", line: "Into the embers. A bale in the tray is a floor for as long as it burns, which is four seconds: long enough, if it is thrown as he comes to it." };
      }
      if (current.level.jellies.length > 0) {
        return current.jellies.some((jelly) => jelly.set)
          ? { eyebrow: "The Queen's breakfast", title: "Sunny side up", line: "A jelly that is stopped only lets him down on to the next one, and the last one still threw him in the pan. It is the last one that wants the bale." }
          : { eyebrow: "The Queen's breakfast", title: "Sunny side up", line: "The last jelly threw him clean over the pie and into the pan. A bale in that jelly stops it: then he only rolls off it, on to the pie." };
      }
      if (friedHung && stoppedAt === "bottom") {
        return {
          eyebrow: "The Queen's breakfast",
          title: "Sunny side up",
          line: reentered
            ? "The door stopped with him at the bottom, and the bottom is over the pan. The second time round, wait until he is passing the bottom: then it stops at the left."
            : "The door stopped with him at the bottom, and the bottom is over the pan. Brake at once and it stops at the right-hand shutter, which is the way to the red board.",
        };
      }
      if (friedHung && current.level.tanks.length > 0) {
        return { eyebrow: "The Queen's breakfast", title: "Sunny side up", line: "Out of the spout with the bathwater, and the spout runs to the pan. Stand a bale in its mouth before the water gets that high." };
      }
      if (friedHung && current.level.wheels.length > 0) {
        return {
          eyebrow: "The Queen's breakfast",
          title: "Sunny side up",
          line: rocketed
            ? "He was still on his shelf when the rocket took it, and he came down in the pan. Wait until he is sitting in the wheel: then the bale on the rocket's pan."
            : parched
              ? "The rocket took the shelf out of a dry wheel, and a dry wheel gives under him. Water first: a bale on the gold pan by the tank. Then the rocket."
              : "The wheel was free before the water was on it, and it gave under him. The water takes a moment to come down: let it in first, and fire the rocket once the wheel is wet.",
        };
      }
      return friedHung
        ? { eyebrow: "The Queen's breakfast", title: "Sunny side up", line: "Through the gap and into the pan hung under it. Bridge the gap with a bale, and do it as soon as he is let go." }
        : { eyebrow: "The Queen's breakfast", title: "Sunny side up", line: "Down the hole and into her pan. A bale dropped in the hole stops it: tap it before he gets there." };
    case "caught":
      if (rocketed) {
        return { eyebrow: "The Queen's hook", title: "Hooked", line: "He was still on his shelf when the rocket took it, and where it left him there was no way on. Wait until he is sitting in the wheel: then the bale on the rocket's pan." };
      }
      if (current.wheels.some((mill) => mill.jammed)) {
        return current.wheels[0]!.wet
          ? { eyebrow: "The Queen's hook", title: "Hooked", line: "He sat in the wheel until the hook came. His shelf has it jammed: a bale on the gold pan under the rocket, on the left wall, and the rocket takes the shelf away." }
          : { eyebrow: "The Queen's hook", title: "Hooked", line: "He sat in the wheel until the hook came. His shelf has it jammed, and it is dry: a bale on the gold pan by the tank for the water, then one on the gold pan under the rocket." };
      }
      if (current.kegs.some((keg) => !keg.gone)) {
        return current.kegs[0]!.lit >= 0
          ? { eyebrow: "The Queen's hook", title: "Hooked", line: "He sat on the plank over the way down with the fuse still burning, and the hook was quicker. It burns for three seconds: light it as he is let go." }
          : { eyebrow: "The Queen's hook", title: "Hooked", line: "He sat on the plank over the way down until the hook came. There is a keg of cherry brandy under it: a bale on the plunger, top right, lights the fuse. Do it first." };
      }
      if (current.cannons.some((gun) => gun.aboard)) {
        return current.cannons[0]!.ball
          ? { eyebrow: "The Queen's hook", title: "Hooked", line: "He lay in the barrel on top of the ball until the hook came. Fire the ball first, as he is let go: it goes through the crate, and there are three more bales in that." }
          : blank
            ? { eyebrow: "The Queen's hook", title: "Hooked", line: "The cannon went off before he was in it, and there was no bale left to fire it again. The second bale on the gold pan waits until he is lying in the barrel." }
            : { eyebrow: "The Queen's hook", title: "Hooked", line: "He lay in the barrel until the hook came. A bale on the gold pan fires him across the room: put one on the bracket on the far wall first." };
      }
      if (current.caged) {
        return { eyebrow: "The Queen's hook", title: "Caged", line: flung ? "The plank went over, but he was not on the red when it did. The bale takes a moment to come down: throw it as he comes on to the cushion." : "He wallowed off the end of the cushion and into the cage. That plank will not wait for him: a bale on its gold end while he is still on the red." };
      }
      if (stoppedAt === "top") {
        return current.balesLeft === current.level.bales
          ? { eyebrow: "The Queen's hook", title: "Hooked", line: "The clockwork ran down with him at the top, where there is no way out. A bale on the gold pan stops the door at the next shutter it comes to." }
          : reentered
            ? { eyebrow: "The Queen's hook", title: "Hooked", line: "Round he went a second time, and back to the top, where there is no way out. Brake as he passes the bottom, and it stops at the left." }
            : { eyebrow: "The Queen's hook", title: "Hooked", line: "The door stopped with him at the top, where there is no way out. Brake sooner: it stops at the next shutter it comes to." };
      }
      if (stoppedAt === "left" && stoppedShut && !unbarred) {
        return { eyebrow: "The Queen's hook", title: "Barred", line: "The door stopped at the left-hand shutter, and that one is barred. The bar is roped to the red board outside the right-hand shutter: he has to go out that way first, and come back." };
      }
      if (stoppedAt === "right" && reentered) {
        return { eyebrow: "The Queen's hook", title: "Hooked", line: "Out on the right again, and the see-saw has thrown already. The second time round, brake as he passes the bottom: the bar is off the left-hand shutter now." };
      }
      if (current.kettles.length > 0 && current.kettles[0]!.on) {
        return blown === "empty"
          ? { eyebrow: "The Queen's hook", title: "Hooked", line: "The kettle boiled before he was on it, and blew its lid at nothing. Light the fire once he is sitting on the lid: it takes two seconds to boil." }
          : { eyebrow: "The Queen's hook", title: "Hooked", line: "He sat on the kettle's lid until the hook came down. A bale in the fire under it, and in two seconds the lid goes, and he with it." };
      }
      if (current.pies.length > 0 && flown === "empty") {
        return { eyebrow: "The Queen's hook", title: "Baked in a pie", line: "The pie was opened before he was on it, and the blackbirds went without him. Wait until he is sitting on the crust, and then the gold pan." };
      }
      if (current.pies.length > 0 && current.pies[0]!.on) {
        return { eyebrow: "The Queen's hook", title: "Hooked", line: "He sat on the pie until the hook came down. A bale on the gold pan opens it, and the blackbirds do the rest." };
      }
      if (current.lifts.length > 0) {
        const lift = current.lifts[0]!;
        const def = lift.def;
        const out = current.egg.x - def.x;
        const thrown = current.level.bales - current.balesLeft;
        if (lift.aboard) {
          return lift.floor === 0
            ? { eyebrow: "The Queen's hook", title: "Hooked", line: "He sat in the car at the bottom landing until the hook came down. The way out is one landing up: a bale on the gold pan." }
            : { eyebrow: "The Queen's hook", title: "Hooked", line: "Too far: the car is at the top landing, and the way out is from the one below. A bale on its roof brings it down one." };
        }
        if (Math.abs(out) < def.half + 0.2) {
          return thrown === 0
            ? { eyebrow: "The Queen's hook", title: "Hooked", line: "Down the shaft, and on to the roof of the car at the bottom of it. A bale on the gold pan hauls the car up a landing, and then its roof is his bridge: do it as he is let go." }
            : { eyebrow: "The Queen's hook", title: "Hooked", line: "Down the shaft and on to the roof of the car. It has to be one landing up as he comes to it, and no more: one bale on the gold pan, and nothing on the roof until he is over." };
        }
        if (out > 0 && current.egg.y < def.floor + def.storey) {
          return { eyebrow: "The Queen's hook", title: "Hooked", line: "Over the roof, and down to a gate that is shut, because the car is not there. A bale on the roof of the car brings it down to him." };
        }
        return { eyebrow: "The Queen's hook", title: "Hooked", line: "He came to the shaft, and the car was not there to be walked over. One bale on the gold pan, at once: its roof is his bridge when it is one landing up." };
      }
      if (current.barrels.length > 0 && inBucket(current)) {
        return current.barrels[0]!.state === "chocked"
          ? { eyebrow: "The Queen's hook", title: "Hooked", line: "He sat in the bucket until the hook came down. A bale on the gold pan lets the barrel go: it passes over him on the rails, and the treadle beyond throws him out." }
          : { eyebrow: "The Queen's hook", title: "Hooked", line: "The barrel went by before he was in the bucket, so the treadle threw nothing. Wait until he is down in it, and then the gold pan." };
      }
      if (current.level.tanks.length > 0) {
        const vat = current.tanks[0]!;
        const inside = current.egg.x > vat.def.x0 && current.egg.x < vat.def.x1 && current.egg.y < vat.def.weir + 1.5;
        if (washed) {
          return { eyebrow: "The Queen's hook", title: "Hooked", line: `The water came up before he was aboard, and took his raft ${washed === "weir" ? "over the wall" : "down the spout"} without him. Keep it back until he is nearly there.` };
        }
        if (inside && sunk) return { eyebrow: "The Queen's hook", title: "Fished out", line: "An egg does not float. He wants a bale in the cistern under him, and it has to be there before he drops in." };
        if (inside && !vat.open) {
          return current.cracks > 0
            ? { eyebrow: "The Queen's hook", title: "Hooked", line: "He came down in a dry cistern with nothing under him. A bale in the bottom of it, before he drops in." }
            : { eyebrow: "The Queen's hook", title: "Hooked", line: "He sat on his bale in a dry cistern until the hook came down. A bale on the gold pan lets the water in, and the bale is a raft." };
        }
      }
      if (current.level.gloves.length > 0 && fedFirst && punches.length === 0) {
        return { eyebrow: "The Queen's hook", title: "Hooked", line: "The first glove is his way across the room, and it was winding back from the bale. Leave that one alone: it is the second that wants feeding." };
      }
      return seated(current) && current.level.seesaws.some((saw) => !saw.pass)
        ? { eyebrow: "The Queen's hook", title: "Hooked", line: flung ? "The plank tipped, but not hard enough to throw him. Let the bale fall from higher." : "He sat in the see-saw until the hook came down for him. Drop a bale on the gold end of the plank." }
        : { eyebrow: "The Queen's hook", title: "Hooked", line: "He stopped, and the hook came down for him. Keep him moving." };
    default:
      return { eyebrow: "", title: "", line: "" };
  }
}

/** The lines of figures on a card. */
function drawStats(stats: Array<[string, string]>, note = ""): void {
  $("result-note").textContent = note;
  $("result-note").hidden = note === "";
  $("result-stats").replaceChildren(
    ...stats.map(([label, value]) => {
      const item = document.createElement("li");
      const a = document.createElement("span");
      a.textContent = label;
      const b = document.createElement("span");
      b.textContent = value;
      item.append(a, b);
      return item;
    }),
  );
}

// ------------------------------------------------------------------ a challenge, come by a link

/**
 * The card a challenge link opens on. What it says and offers depends on who has followed it:
 * someone who has not finished the house is told what opens the run, and offered the kitchen;
 * someone with a run under way is offered that run, which can beat the score as well as a new
 * one could, and is not thrown away for it; anyone else is offered a run. All of them can go
 * to the front card instead.
 */
function showDare(score: number): void {
  const go = $("dare-go");
  $("dare-title").textContent = `Beat ${points(score)}`;
  const said = `A friend scored ${points(score)} on the Great Egg Run`;
  if (!saved.runOpen) {
    const done = LEVELS.filter((level) => (saved.stars[level.key] ?? 0) > 0).length;
    $("dare-line").textContent = `${said}. It opens when you have got the Egg King home through all ${LEVELS.length} rooms of the kitchen, with any stars. ${done === 0 ? "None done yet." : `${done} done so far.`}`;
    go.textContent = saved.reached > 0 ? "Carry on in the kitchen" : "Into the kitchen";
    go.dataset.does = saved.reached > 0 ? "resume" : "go";
  } else if (saved.eggRun) {
    $("dare-line").textContent = `${said}. You have a run under way, at room ${saved.eggRun.room + 1} of ${LEVELS.length} with ${some(saved.eggRun.eggs, "egg")}: it can beat that.`;
    go.textContent = "Carry on with my run";
    go.dataset.does = "one";
  } else {
    $("dare-line").textContent = `${said}: all ${LEVELS.length} rooms as one game, on ${EGGS} eggs and a cart of straw. ${saved.score > 0 ? `Your best is ${points(saved.score)}.` : "You have not run it yet."}`;
    go.textContent = "Start the Great Egg Run";
    go.dataset.does = "one";
  }
  show("dare");
}

// ------------------------------------------------------------------ sharing

/** The score of the run that has just ended, while its card is up: what its button shares. */
let scored: number | null = null;

/** The button that shares a score is there only on the card that ends a run, and only for a run that scored. */
function offerScore(score: number | null): void {
  scored = score;
  const button = $("share-score");
  // A tower's score has no page of its own to be sent to yet: only the kitchen's can be shared.
  button.hidden = score === null || tower !== null;
  button.textContent = "Share score";
}

/** Share the game from a button, or a score to beat; and say on the button how it went, where there was no sheet to say it. */
async function send(button: HTMLButtonElement, label: string, score?: number): Promise<void> {
  sound.unlock();
  if (button.dataset.busy) return;
  button.dataset.busy = "yes";
  // Nothing is waited for before this: a phone opens its share sheet only in answer to a tap.
  const how = await share(score);
  delete button.dataset.busy;
  if (how !== "copied" && how !== "failed") return;
  button.textContent = how === "copied" ? "Link copied" : "Could not share";
  setTimeout(() => (button.textContent = label), 2600);
}

/** Put the card up; and if he is home, look low enough to see him on the nest above it. */
function raise(current: Game): void {
  const last = room === LEVELS.length - 1;
  show("result");
  if (current.phase === "home") {
    // The card sits over the bottom of the screen, which is where the nest is. Look lower, so
    // that he is seen on it; and from a roost, the hatch he is about to drop to as well.
    const card = $("result").getBoundingClientRect();
    const cover = card.width > window.innerWidth * 0.7 ? Math.max(0, window.innerHeight - card.top) : 0;
    stage.hold(last ? current.level.nest.y0 - 1.4 : LEVELS[room + 1]!.start.y - 1.9, cover, current.egg.y + 1.5);
  }
}

const points = (value: number): string => value.toLocaleString("en");
const some = (count: number, one: string, many = `${one}s`): string => `${count} ${count === 1 ? one : many}`;

/** The part of the scoring nobody can see until the bottom of the house, said where there is time to read it. */
const HOUSE = tower ? `All ${LEVELS.length} rooms` : "Fifteen rooms";
const HOW_BOTTOM = `At the bottom of the house: +${RUN_POINTS.egg} for every egg left, +${RUN_POINTS.bale} for every bale on the cart.`;
const HOW_LOST = `Eggs and bales left over only score at the bottom of the house: ${RUN_POINTS.egg} an egg, ${RUN_POINTS.bale} a bale.`;

/**
 * The end of a Great Egg Run, however it ended: the score is worked out and kept, the run is no
 * longer under way, and the card says so. Eggs and bales are only counted for a house got to the
 * bottom of.
 */
function runOver(title: string, line: string, rooms: number, eggs: number, bales: number): void {
  const done = rooms >= LEVELS.length;
  const score = tally(rooms, eggs, bales);
  const before = saved.score;
  saved.score = Math.max(saved.score, score);
  saved.eggRun = null;
  save();
  // A run that scored can be sent to someone to beat.
  offerScore(score > 0 ? score : null);
  $("result-stars").hidden = true;
  $("result-eyebrow").textContent = "The Great Egg Run";
  $("result-title").textContent = title;
  $("result-line").textContent = line;
  const best: [string, string] = [score > before && before > 0 ? "The best before" : "Best", points(score > before && before > 0 ? before : saved.score)];
  // A run made in answer to a friend's score says how it did against it; once beaten, that is the end of it.
  const dare = saved.dare;
  const answer: Array<[string, string]> = dare === null ? [] : [["The challenge", `${points(dare)} · ${score > dare ? "beaten" : score === dare ? "matched" : `${points(dare - score)} short`}`]];
  if (dare !== null && score > dare) {
    saved.dare = null;
    save();
  }
  drawStats(
    done
      ? [[`${rooms} rooms × ${RUN_POINTS.room}`, points(rooms * RUN_POINTS.room)], [`${some(eggs, "egg")} left × ${RUN_POINTS.egg}`, points(eggs * RUN_POINTS.egg)], [`${some(bales, "bale")} left × ${RUN_POINTS.bale}`, points(bales * RUN_POINTS.bale)], ["Score", points(score)], ...answer, best]
      : [[`${some(rooms, "room")} got through × ${RUN_POINTS.room}`, points(score)], ...answer, best],
    done ? "" : HOW_LOST,
  );
  const again = $("again");
  const other = $("other");
  again.textContent = "Run again";
  again.dataset.does = "one";
  other.textContent = "Back to the front door";
  other.dataset.does = "leave";
  other.hidden = false;
}

/** The run that is under way is given up, from the map: it scores the rooms it got through, and that is the end of it. */
function giveUp(): void {
  if (!run || !saved.eggRun || !game) return;
  const eggs = run.eggs;
  run.eggs = 0;
  resultShown = true;
  runOver("Given up", `${room === 0 ? "Not a room got through" : `${some(room, "room")} got through`}, and ${some(eggs, "egg")} left in the basket.`, room, 0, 0);
  show("result");
}

/**
 * The Great Egg Run's cards. There are three, and none on a roost: an egg lost with more to
 * come, which only says what went wrong and offers the next; the last egg lost; and the bottom
 * of the house, with the score.
 */
function showRunResult(current: Game, standing: { carry: Carry; eggs: number }): void {
  const home = current.phase === "home";
  const said = verdict(current);
  const again = $("again");
  const other = $("other");
  $("result-stars").hidden = true;
  if (!home && standing.eggs > 1) {
    standing.eggs -= 1;
    standing.carry = nextEgg(standing.carry);
    saved.eggRun = { room, carry: standing.carry, eggs: standing.eggs };
    $("result-eyebrow").textContent = standing.eggs === 1 ? "The last egg is next" : `${standing.eggs} eggs left`;
    $("result-title").textContent = said.title;
    $("result-line").textContent = said.line;
    // What the run is worth as it stands, and what there is still to be had: it is on this card
    // that a player has the time to read it.
    drawStats([[`${some(room, "room")} got through × ${RUN_POINTS.room}`, points(tally(room, 0, 0))]], HOW_BOTTOM);
    again.textContent = "Next egg";
    again.dataset.does = "egg";
    other.hidden = true;
  } else if (home) {
    const eggs = standing.eggs;
    runOver(
      "The whole house",
      eggs >= EGGS ? `${HOUSE}, and ${some(eggs, "egg")} in the basket at the bottom of them. The Empress Hen has counted him three times.` : `${HOUSE}, with ${some(eggs, "egg")} left in the basket. The Empress Hen has the one that matters.`,
      room + 1,
      eggs,
      current.carry.bales,
    );
  } else {
    const where = current.level.name.replace(/^The /, "the ");
    standing.eggs = 0;
    runOver("Out of eggs", `${said.title}: that was the last egg, in ${where}. ${room === 0 ? "Not a room got through." : `${some(room, "room")} got through.`}`, room, 0, 0);
  }
  save();
  raise(current);
}

function showResult(current: Game): void {
  resultShown = true;
  offerScore(null);
  const last = room === LEVELS.length - 1;
  const home = current.phase === "home";
  if (run) {
    showRunResult(current, run);
    return;
  }
  /** Whether this card is the one on which the Great Egg Run opens. */
  let opened = false;
  const { eyebrow, title, line } = verdict(current);
  $("result-eyebrow").textContent = eyebrow;
  $("result-title").textContent = title;
  $("result-line").textContent = line;
  const stars = current.stars;
  $("result-stars").replaceChildren(
    ...[0, 1, 2].map((index) => {
      const star = document.createElement(index < stars ? "b" : "span");
      star.textContent = "★";
      return star;
    }),
  );
  $("result-stars").hidden = !home;
  if (home) {
    won[room] = stars;
    saved.stars[current.level.key] = Math.max(saved.stars[current.level.key] ?? 0, stars);
    if (!last) saved.reached = Math.max(saved.reached, room + 1);
    // Home through the whole house: that is what opens the Great Egg Run.
    if (last && !saved.runOpen) {
      saved.runOpen = true;
      opened = true;
      drawTitle();
    }
    save();
  }
  const stats: Array<[string, string]> = [
    ["Bales thrown", `${current.balesHad - current.balesLeft} of ${current.balesHad}`],
    ["Time", `${overAt.toFixed(1)} s`],
  ];
  if (home && last) {
    const total = LEVELS.reduce((sum, level, index) => sum + (won[index] ?? saved.stars[level.key] ?? 0), 0);
    stats.push(["The whole house", `★ ${total} of ${LEVELS.length * 3}`]);
  }
  drawStats(stats, opened ? `The Great Egg Run is open. The same ${LEVELS.length} rooms as one game, on ${EGGS} eggs and a cart of straw, for a score.` : "");
  // What the two buttons do depends on where he is: on a roost, home, or in pieces.
  const again = $("again");
  const other = $("other");
  if (home && !last) {
    again.textContent = "Next drop";
    again.dataset.does = "descend";
    other.textContent = `${current.level.name} again`;
    other.dataset.does = "restart";
    other.hidden = false;
  } else if (opened) {
    // The first time home, the way on is the run that has just opened.
    again.textContent = "The Great Egg Run";
    again.dataset.does = "one";
    other.textContent = "From the top";
    other.dataset.does = "top";
    other.hidden = false;
  } else if (home) {
    again.textContent = "From the top";
    again.dataset.does = "top";
    other.textContent = `${current.level.name} again`;
    other.dataset.does = "restart";
    other.hidden = false;
  } else {
    again.textContent = room > 0 ? "Again, from the roost" : "Go again";
    again.dataset.does = "restart";
    other.hidden = true;
  }
  raise(current);
}

function advance(current: Game, steps: number): void {
  for (let index = 0; index < steps; index += 1) {
    const input: Input = driver ? driver(current) : pending ? { bale: pending } : {};
    pending = null;
    current.step(input);
    for (const event of current.drain()) {
      stage.handle(event, current);
      narrate(event, current);
    }
    if (current.over && resultAt < 0) overAt = current.time;
    if (current.over && resultAt < 0) resultAt = current.time + (current.phase === "fried" ? 1.9 : current.phase === "home" ? (run && room < LEVELS.length - 1 ? 1.3 : 2.2) : current.phase === "caught" ? 1.7 : 1.5);
  }
}

// ------------------------------------------------------------------ hands

const host = $("stage");

function point(event: PointerEvent): void {
  if (!game || game.phase !== "run" || driver) return;
  const at = stage.pickPoint(event.clientX, event.clientY);
  stage.aim(at ? game.aim(at.x, at.y) : null);
}

host.addEventListener("pointerdown", (event) => {
  sound.unlock();
  if (!$("map").hidden) {
    closeMap();
    return;
  }
  // Sitting ready, a tap anywhere in the kitchen lets him go.
  if (game && game.phase === "ready" && !$("ready").hidden) {
    begin();
    return;
  }
  if (!game || game.phase !== "run" || driver) return;
  aiming = true;
  host.setPointerCapture(event.pointerId);
  point(event);
});

host.addEventListener("pointermove", (event) => {
  if (aiming) point(event);
});

host.addEventListener("pointerup", (event) => {
  if (!aiming) return;
  aiming = false;
  stage.aim(null);
  if (!game || game.phase !== "run") return;
  pending = stage.pickPoint(event.clientX, event.clientY);
});

host.addEventListener("pointercancel", () => {
  aiming = false;
  stage.aim(null);
});

// ------------------------------------------------------------------ the map

/**
 * The sign beside each room on the map: one thing that is in it, and that is in no other room.
 * Each is drawn on a square of 32, in the inks the cards are printed in.
 */
const SIGN: Record<string, string> = {
  // Four for the rooms of a tower, which have none of the kitchen's furniture to be known by.
  // A dart, and a balloon in its way.
  dart:
    '<path d="M3 23 19 13" stroke="#e9ac22" stroke-width="2.200" stroke-linecap="round"/><path d="M2 21l3 4" stroke="#24439a" stroke-width="2.600" stroke-linecap="round"/><path d="M17 10.500l4 5.500" stroke="#c9241c" stroke-width="3" stroke-linecap="round"/><ellipse cx="25" cy="9" rx="4.500" ry="5.500" fill="#c9241c" stroke="#1d1512" stroke-width="1.200"/><path d="M25 14.500v6" stroke="#1d1512" stroke-width="1"/>',
  balloon:
    '<ellipse cx="11" cy="10" rx="5" ry="6.200" fill="#c9241c" stroke="#1d1512" stroke-width="1.200"/><ellipse cx="21" cy="12" rx="5" ry="6.200" fill="#24439a" stroke="#1d1512" stroke-width="1.200"/><path d="M11 16.200 15 26M21 18.200 17 26" stroke="#1d1512" stroke-width="1"/><rect x="11" y="25" width="10" height="5" rx="1" fill="#e9c46a" stroke="#7a4e22" stroke-width="1.100"/>',
  fall:
    '<path d="M10 3v7M16 2v6M22 3v7" stroke="#8d8a84" stroke-width="1.600" stroke-linecap="round"/><ellipse cx="16" cy="15" rx="4.200" ry="5.400" fill="#fff6e6" stroke="#1d1512" stroke-width="1.300"/><rect x="6" y="24" width="20" height="5.500" rx="1" fill="#e9ac22" stroke="#7a4e22" stroke-width="1.300"/><path d="M12.500 24v5.500M19.500 24v5.500" stroke="#7a4e22" stroke-width="1.100"/>',
  wind:
    '<circle cx="24" cy="16" r="6.500" fill="#33333a" stroke="#1d1512" stroke-width="1.300"/><path d="M24 16 20 11.500M24 16l5 2.500M24 16l-1.500 5.500" stroke="#e9ac22" stroke-width="2" stroke-linecap="round"/><path d="M3 10h10M2 16h12M4 22h9" stroke="#24439a" stroke-width="1.800" stroke-linecap="round"/>',
  up:
    '<rect x="8" y="24" width="16" height="5" rx="1" fill="#33333a" stroke="#1d1512" stroke-width="1.200"/><path d="M9.500 24h13" stroke="#e9ac22" stroke-width="1.600"/><path d="M11 21v-6M16 22v-5M21 21v-6" stroke="#24439a" stroke-width="1.800" stroke-linecap="round"/><ellipse cx="16" cy="8.500" rx="4" ry="5.200" fill="#fff6e6" stroke="#1d1512" stroke-width="1.300"/>',
  nest:
    '<ellipse cx="16" cy="14" rx="4.600" ry="5.800" fill="#fff6e6" stroke="#1d1512" stroke-width="1.300"/><path d="M12.500 8.500 13.500 5l2.500 2.500L18.500 5l1 3.500Z" fill="#e9ac22" stroke="#7a4e22" stroke-width="0.900"/><path d="M4 19c2 9 22 9 24 0Z" fill="#e9ac22" stroke="#7a4e22" stroke-width="1.500" stroke-linejoin="round"/><path d="M8 22l5 3M14 21.500l5 4M21 21l3 3" stroke="#7a4e22" stroke-width="1.100" stroke-linecap="round"/>',
  // The cat.
  larder:
    '<path d="M7 12 8 4l5 5h6l5-5 1 8c2 8-3 15-9 15S5 20 7 12Z" fill="#26242b"/><ellipse cx="12" cy="16" rx="2.1" ry="2.7" fill="#e9ac22"/><ellipse cx="20" cy="16" rx="2.1" ry="2.7" fill="#e9ac22"/><path d="M12 13.9v4.2M20 13.9v4.2" stroke="#1d1512" stroke-width="1.1"/><path d="M14.8 20.4h2.4L16 22Z" fill="#cf3420"/>',
  // A see-saw, with him on the high end of it.
  scullery:
    '<path d="M16 15 10.5 27h11Z" fill="#33333a"/><path d="M4 20 28 10" stroke="#7a4e22" stroke-width="3.4" stroke-linecap="round"/><path d="M4 20l6.5-2.7" stroke="#e9ac22" stroke-width="3.4" stroke-linecap="round"/><ellipse cx="24.6" cy="6.4" rx="2.7" ry="3.5" fill="#fff6e6" stroke="#1d1512" stroke-width="1.2"/>',
  // The water wheel, and the water.
  mill:
    '<path d="M27.5 2.5v8" stroke="#24439a" stroke-width="3.2" stroke-linecap="round"/><circle cx="15" cy="17" r="11" fill="#c98a3a" stroke="#4a2f14" stroke-width="2.4"/><path d="M15 6v22M5.5 11.5l19 11M5.5 22.500l19-11" stroke="#4a2f14" stroke-width="1.8"/><circle cx="15" cy="17" r="2.6" fill="#33333a"/>',
  // The revolving door: its drum, open at the top, and its four red leaves.
  buttery:
    '<path d="M11.800 5.800a11 11 0 1 0 8.400 0" fill="#f6ecd0" stroke="#4a2f14" stroke-width="2.4" stroke-linecap="round"/><path d="M16 7v18M7 16h18" stroke="#cf3420" stroke-width="3.2" stroke-linecap="round"/><circle cx="16" cy="16" r="2.400" fill="#33333a"/>',
  // The cistern, with a bale for a raft.
  cistern:
    '<path d="M7.200 16q2.200-2.400 4.400 0t4.400 0 4.400 0 4.400 0V25H7.200Z" fill="#24439a"/><rect x="11" y="10.800" width="10" height="4.600" rx=".6" fill="#e0a92a" stroke="#7a4e22" stroke-width="1.200"/><path d="M6 6v20h20V6" fill="none" stroke="#33333a" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/>',
  // The dumbwaiter on its rope, between its rails.
  servery:
    '<path d="M5 3v26M27 3v26" stroke="#33333a" stroke-width="1.400"/><path d="M16 2v8" stroke="#1d1512" stroke-width="1.600"/><rect x="8.500" y="9.500" width="15" height="15" rx="1" fill="#a8703a" stroke="#4a2f14" stroke-width="1.800"/><rect x="11.500" y="12.500" width="9" height="9" fill="#f6ecd0" stroke="#4a2f14" stroke-width="1"/>',
  // A barrel.
  cellar:
    '<path d="M9 5h14c4 6 4 16 0 22H9C5 21 5 11 9 5Z" fill="#a8703a" stroke="#4a2f14" stroke-width="1.800"/><path d="M12.500 5.500c-2 6-2 15 0 21M19.500 5.500c2 6 2 15 0 21" fill="none" stroke="#4a2f14" stroke-width="1"/><path d="M6.700 11h18.600M6.700 21h18.600" stroke="#33333a" stroke-width="2.400"/>',
  // The kettle, on its embers.
  bakehouse:
    '<path d="M7 30l2-4 2 4ZM13 30l2-4 2 4ZM19 30l2-4 2 4Z" fill="#e2571c"/><path d="M9 13c0-9 12-9 12 0" fill="none" stroke="#33333a" stroke-width="1.800"/><path d="M22.500 17 28.500 11" stroke="#b5651d" stroke-width="3.200" stroke-linecap="round"/><ellipse cx="15" cy="18.500" rx="9" ry="7" fill="#b5651d" stroke="#1d1512" stroke-width="1.300"/><circle cx="15" cy="11.200" r="1.700" fill="#33333a"/><path d="M29 8q2-2 0-4" fill="none" stroke="#8d8a84" stroke-width="1.400" stroke-linecap="round"/>',
  // A jelly on its plate.
  pastry:
    '<path d="M6 25C6 12 10 7 16 7s10 5 10 18Z" fill="#d8283c" stroke="#8f1424" stroke-width="1.400"/><path d="M11 14q.800-3 3.500-3.800" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1.700" stroke-linecap="round"/><path d="M3 26.200h26" stroke="#1d1512" stroke-width="2.200" stroke-linecap="round"/>',
  // A boxing glove.
  pantry:
    '<path d="M10 7c7-4 15 0 15 7 0 5-3 7-6 7v3H10V15.500C6 15.500 6 9.500 10 9.500Z" fill="#cf3420" stroke="#8f1424" stroke-width="1.300" stroke-linejoin="round"/><rect x="9.400" y="23.500" width="10.200" height="4.500" rx="1" fill="#fff6e6" stroke="#1d1512" stroke-width="1.100"/><path d="M14 12.500q3 1.500 6 0" fill="none" stroke="#8f1424" stroke-width="1.100" stroke-linecap="round"/>',
  // A mouse.
  granary:
    '<path d="M5.500 22C1 22 2 28.500 8 29" fill="none" stroke="#8d8a84" stroke-width="1.700" stroke-linecap="round"/><path d="M5 22c0-8 11-10 17-6l7 5-7 4c-6 2-17 2-17-3Z" fill="#8d8a84" stroke="#1d1512" stroke-width="1.200" stroke-linejoin="round"/><circle cx="18.500" cy="14" r="3.700" fill="#b9b5ad" stroke="#1d1512" stroke-width="1.200"/><circle cx="23.700" cy="19" r="1" fill="#1d1512"/><circle cx="29" cy="21" r="1.100" fill="#cf3420"/>',
  // The toaster, with its toast up.
  breakfast:
    '<rect x="8.500" y="6" width="6.500" height="11" rx="1.800" fill="#c98a3a" stroke="#7a4e22" stroke-width="1.200"/><rect x="17" y="3.500" width="6.500" height="13" rx="1.800" fill="#c98a3a" stroke="#7a4e22" stroke-width="1.200"/><rect x="4.500" y="14" width="23" height="13" rx="3.200" fill="#b9b5ad" stroke="#1d1512" stroke-width="1.400"/><path d="M27.500 18.500h3" stroke="#1d1512" stroke-width="2.200" stroke-linecap="round"/><path d="M8 29h3M21 29h3" stroke="#1d1512" stroke-width="1.800" stroke-linecap="round"/>',
  // The cannon, and its ball.
  gunroom:
    '<path d="M6 20.500 24.500 10" stroke="#33333a" stroke-width="7.500" stroke-linecap="round"/><circle cx="11" cy="23" r="5.600" fill="#a8703a" stroke="#4a2f14" stroke-width="1.800"/><path d="M11 17.400v11.200M5.400 23h11.200" stroke="#4a2f14" stroke-width="1.200"/><circle cx="29" cy="6" r="2.500" fill="#1d1512"/>',
  // Treacle, running down.
  stillroom:
    '<path d="M5 5h22v7a1.500 1.500 0 0 1-3 0v-1h-2v9a2.250 2.250 0 0 1-4.500 0v-9H15v4a2 2 0 0 1-4 0v-4H9v13a2 2 0 0 1-4 0Z" fill="#5a2a08"/><path d="M7 7.300h14" stroke="#b5651d" stroke-width="1.300" stroke-linecap="round"/>',
  // A flowerpot, coming down.
  yard:
    '<path d="M6 2v5M26 3v6" stroke="#8d8a84" stroke-width="1.500" stroke-linecap="round" stroke-dasharray="2 2.200"/><g transform="rotate(-14 16 19)"><path d="M16 13V8" stroke="#3f7a2e" stroke-width="1.700"/><circle cx="16" cy="6.500" r="2.700" fill="#cf3420"/><path d="M9.500 15h13l-1.800 12h-9.400Z" fill="#b5651d" stroke="#7a4e22" stroke-width="1.200"/><rect x="8" y="12.500" width="16" height="3.600" rx=".8" fill="#c9752a" stroke="#7a4e22" stroke-width="1.200"/></g>',
};

function drawMap(): void {
  const host = $("floors");
  // While a Great Egg Run is under way the map is for looking at: it shows where he is, and
  // starts nothing. The only way out of the run from here is to give it up.
  const live = Boolean(run && saved.eggRun);
  const reached = live ? Math.max(saved.reached, room) : saved.reached;
  host.classList.toggle("looking", live);
  const rows = LEVELS.map((level, index) => {
    const row = document.createElement("button");
    row.type = "button";
    row.className = index === room ? "floor here" : "floor";
    row.disabled = index > reached;
    const sign = document.createElement("span");
    sign.className = "sign";
    sign.innerHTML = `<svg viewBox="0 0 32 32" aria-hidden="true">${SIGN[level.words?.sign ?? level.key] ?? ""}</svg>`;
    const name = document.createElement("b");
    name.textContent = level.name;
    const sub = document.createElement("span");
    sub.className = "sub";
    const stars = saved.stars[level.key] ?? 0;
    const tally = document.createElement("i");
    tally.textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
    const what = document.createElement("em");
    what.textContent = index > reached ? "Not reached yet" : (level.words?.map ?? FEATURE[level.key] ?? "");
    sub.append(tally, what);
    row.append(sign, name, sub);
    row.addEventListener("click", () => {
      if (live) return;
      sound.unlock();
      closeMap();
      won.length = 0;
      run = null;
      fresh(index);
      show("run");
    });
    return row;
  });
  host.replaceChildren(...rows);
}

function openMap(): void {
  sound.unlock();
  drawMap();
  const live = run && saved.eggRun ? run : null;
  $("map-eyebrow").textContent = live ? `The Great Egg Run · ${some(live.eggs, "egg")} · ${some(live.carry.bales, "bale")}` : tower ? `${LEVELS.length} rooms · ${tower.law.toLowerCase()}` : "Fifteen rooms, one under another";
  if (tower) $("map-name").textContent = tower.name;
  const quit = $("map-quit");
  quit.hidden = !live;
  quit.textContent = "Give up";
  quit.classList.remove("primary");
  quitArmed = 0;
  // Out of the kitchen, to the card at the front of the house: nothing is lost by it, so it does not ask.
  $("map-menu").hidden = Boolean(live) || !$("title").hidden;
  $("app").classList.add("mapping");
  $("map").hidden = false;
}

function closeMap(): void {
  $("app").classList.remove("mapping");
  $("map").hidden = true;
}

function toggleSound(): void {
  sound.unlock();
  sound.setMuted(!sound.muted);
  saved.muted = sound.muted;
  save();
  drawSound();
}

function act(does: string | undefined): void {
  sound.unlock();
  if (does === "descend") descend();
  else if (does === "top") fromTop();
  else if (does === "one") eggRun();
  else if (does === "egg") anotherEgg();
  else if (does === "leave") leave();
  else restart();
}

$("go").addEventListener("click", () => {
  sound.unlock();
  won.length = 0;
  if (room !== 0 || run) {
    run = null;
    fresh(0);
  }
  show("run");
});
$("towers").addEventListener("click", () => {
  const doors = $("tower-doors");
  doors.hidden = !doors.hidden;
  $("towers").setAttribute("aria-expanded", String(!doors.hidden));
  if (!doors.hidden) doors.scrollIntoView({ block: "nearest" });
});
$("how").addEventListener("click", () => {
  guideOpen = true;
  guideAt = 0;
  drawGuide();
});
$("guide-shut").addEventListener("click", () => {
  guideOpen = false;
  drawGuide();
});
$("guide-prev").addEventListener("click", () => turnGuide(-1));
$("guide-next").addEventListener("click", () => turnGuide(1));
{
  // And a swipe across the card turns it, as a page is turned.
  let from: number | null = null;
  $("cards").addEventListener("pointerdown", (event) => (from = event.clientX));
  $("cards").addEventListener("pointerup", (event) => {
    const moved = from === null ? 0 : event.clientX - from;
    from = null;
    if (Math.abs(moved) > 40) turnGuide(moved < 0 ? 1 : -1);
  });
}
FLAT.addEventListener("change", drawGuide);
for (const id of ["tower-door", "tower-door-2"]) {
  $(id).addEventListener("click", (event) => {
    // One house to the other is a page of its own: each keeps its own stars.
    const to = (event.currentTarget as HTMLElement).dataset.to ?? "";
    location.assign(to ? `${location.pathname}?tower=${to}` : location.pathname);
  });
}
$("resume").addEventListener("click", () => {
  sound.unlock();
  run = null;
  fresh(saved.reached);
  show("run");
});
$("dare-go").addEventListener("click", () => {
  const does = $("dare-go").dataset.does;
  $(does === "resume" ? "resume" : does === "go" ? "go" : "one").click();
});
$("dare-door").addEventListener("click", () => {
  sound.unlock();
  drawTitle();
  show("title");
});
$("one").addEventListener("click", () => {
  if (!saved.runOpen) return;
  sound.unlock();
  eggRun(saved.eggRun);
});
$("let-go").addEventListener("click", () => {
  sound.unlock();
  begin();
});
$("again").addEventListener("click", () => act($("again").dataset.does));
$("other").addEventListener("click", () => act($("other").dataset.does));
for (const button of Array.from(document.querySelectorAll("button.sound"))) button.addEventListener("click", toggleSound);
for (const button of Array.from(document.querySelectorAll("button.map"))) button.addEventListener("click", openMap);
$("map-back").addEventListener("click", closeMap);
$("map-menu").addEventListener("click", () => {
  sound.unlock();
  closeMap();
  won.length = 0;
  leave();
});
$("share-game").addEventListener("click", () => void send($("share-game") as HTMLButtonElement, "Share the game"));
$("map-share").addEventListener("click", () => void send($("map-share") as HTMLButtonElement, "Share"));
$("share-score").addEventListener("click", () => {
  if (scored !== null) void send($("share-score") as HTMLButtonElement, "Share score", scored);
});
/** Giving a run up takes two taps: the first asks, and the asking lapses after a few seconds. */
let quitArmed = 0;
$("map-quit").addEventListener("click", () => {
  const quit = $("map-quit");
  if (performance.now() > quitArmed) {
    quitArmed = performance.now() + 4000;
    quit.textContent = "Sure?";
    quit.classList.add("primary");
    setTimeout(() => {
      if (performance.now() < quitArmed) return;
      quit.textContent = "Give up";
      quit.classList.remove("primary");
    }, 4100);
    return;
  }
  quitArmed = 0;
  closeMap();
  giveUp();
});
window.addEventListener("keydown", (event) => {
  if (event.repeat) return;
  const key = event.key.toLowerCase();
  if (!$("map").hidden) {
    if (key === "escape" || key === "enter" || key === " ") closeMap();
    return;
  }
  if (guiding()) {
    if (key === "arrowleft" || key === "arrowright") turnGuide(key === "arrowleft" ? -1 : 1);
    else if (key === "escape" && guideOpen) $("guide-shut").click();
    return;
  }
  if (key === "r") restart();
  else if (key === "m") toggleSound();
  else if ((key === " " || key === "enter") && game?.phase === "ready" && $("result").hidden && !fronted()) begin();
});

// ------------------------------------------------------------------ the loop

stage.app.on("update", (frame: number) => {
  const current = game;
  // On its side, the game waits: nothing falls while there is nothing to be seen of it.
  if (!current || FLAT.matches) return;
  // A tower may keep a faster clock than the kitchen's: all of it, what is seen with what happens.
  const dt = frame * PACE;
  accumulator = Math.min(0.1, accumulator + dt);
  const steps = Math.floor(accumulator / STEP);
  accumulator -= steps * STEP;
  if (current.phase !== "ready") advance(current, steps);
  else idle(current, steps);
  coach(current);
  drawHud(current);
  stage.survey(current.phase === "ready" ? readyCover() : null);
  stage.sync(current, dt);
  landed();
  if (current.over && !resultShown && resultAt >= 0 && current.time >= resultAt) {
    // In the Great Egg Run a roost is not a place to stop: he is straight off it and down to the next hatch.
    if (run && current.phase === "home" && room < LEVELS.length - 1) {
      descend();
      return;
    }
    showResult(current);
    // The scripted player does not stop to read: off the roost and on down.
    if (auto && current.phase === "home" && room < LEVELS.length - 1) descend();
  }
});

/** How much of the foot of the screen the bar that waits for him covers, with what is said over it: the room is shown above that. */
function readyCover(): number {
  const bar = $("ready");
  if (bar.hidden || $("hud").hidden) return 96;
  const brief = $("brief");
  const top = Math.min(bar.getBoundingClientRect().top, brief.hidden ? Infinity : brief.getBoundingClientRect().top);
  return Math.max(0, window.innerHeight - top + 8);
}

/** He has come down on the hatch: now he can be let go. */
function landed(): void {
  if (!arriving || stage.arriving) return;
  arriving = false;
  sound.bale();
  drawReady();
}

/** While he sits ready the sky keeps time; and the scripted player lets him go when its moment comes. */
function idle(current: Game, steps: number): void {
  for (let index = 0; index < steps; index += 1) {
    current.wait();
    for (const event of current.drain()) {
      stage.handle(event, current);
      if (!fronted() && $("map").hidden) narrate(event, current);
    }
    if ((auto || piloted) && !arriving && !stage.arriving && $("result").hidden && (LETS[current.level.key]?.(current) ?? true)) {
      begin();
      return;
    }
  }
}

await loadPhysics();
fresh(0);
drawSound();
drawGuide();
drawTitle();
if (single) {
  // For looking at a room as it is in the run: `?run&room=5` is a new run that begins at the fifth room.
  eggRun(asked >= 1 && asked <= LEVELS.length ? { room: asked - 1, carry: { cracks: 0, bales: STOCK, gilt: false } } : null);
} else if (asked >= 1 && asked <= LEVELS.length) {
  fresh(asked - 1);
  show("run");
} else if (arrived !== null) {
  showDare(arrived);
} else {
  show("title");
}

/** For driving the game where frames do not tick (a hidden tab): `__egg.step(seconds, { x, y })`. */
(window as unknown as { __egg: unknown }).__egg = {
  get game() {
    return game;
  },
  get room() {
    return room;
  },
  stage,
  IDLE,
  begin,
  restart,
  descend,
  eggRun,
  get run() {
    return run;
  },
  /** Put the scripted player in for this room. */
  drive() {
    if (!game || game.phase !== "ready") return;
    driver = scripted(game.level);
    piloted = true;
    drawReady();
  },
  enter(index: number) {
    fresh(index);
    show("run");
  },
  step(seconds: number, bale?: { x: number; y: number }) {
    if (!game) return null;
    if (bale) pending = bale;
    if (game.phase !== "ready") advance(game, Math.round(seconds / STEP));
    else idle(game, Math.round(seconds / STEP));
    coach(game);
    drawHud(game);
    stage.sync(game, seconds);
    landed();
    if (game.over && !resultShown && resultAt >= 0 && game.time >= resultAt) showResult(game);
    return { phase: game.phase, time: game.time, egg: game.egg, cracks: game.cracks, bales: game.balesLeft };
  },
};
