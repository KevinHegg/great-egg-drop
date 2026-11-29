import assert from "node:assert/strict";
import { before, test } from "node:test";
import { BAKEHOUSE, FUSE, KEG_SHAKE, RUN_EGGS, RUN_LEVELS, RUN_POINTS, RUN_STOCK, nextEgg, roosted, runScore, toppedUp, type Carry, BOIL, BREAKFAST, BURN, BUTTERY, CAGE, CAT_LEAP, CAT_NAP, CAT_STIR, CELLAR, CISTERN, DOOR_LAPS, DOOR_TURN, FAN_RUN, GNAW, GRANARY, GUNROOM, Game, IDLE, LARDER, LEVELS, LIFT_SPEED, MILLROOM, PANTRY, PASTRY, POP, POT_FALL, RACE, RISE, SCULLERY, SEAT_IDLE, SERVERY, SKY_EVERY, STEP, STILLROOM, STOREY, TRAP_BEAT, WHEEL_TURN, WIND, YARD, loadPhysics, type GameEvent, type Input, type LevelDef } from "../src/sim/kitchen";
import { BEAT, beatFrom, beatPage, beatTitle, shareUrl } from "../src/share-link";
import { CUSHION, inAnyOrder, tipping, GOOD_DROP, LETS, PLANS, bakehousePlan, breakfastPlan, butteryPlan, cellarPlan, cisternPlan, granaryPlan, gunroomPlan, larderPlan, millPlan, pantryPlan, pastryPlan, pilot, sculleryPlan, serveryPlan, stillroomPlan, tile, yardPlan, type Move } from "../src/sim/pilot";

before(async () => {
  await loadPhysics();
});

function run(hands: (game: Game) => Input, limit = 40, level: LevelDef = LARDER): { game: Game; events: GameEvent[] } {
  const game = new Game(level);
  const events: GameEvent[] = [];
  // Where the moment he is let go matters, he is let go at the plan's.
  const moment = LETS[level.key];
  for (let step = 0; moment && !moment(game) && step < 1200; step += 1) game.wait();
  game.drain();
  game.start();
  while (!game.over && game.time < limit) {
    game.step(hands(game));
    events.push(...game.drain());
  }
  return { game, events };
}

const count = (events: GameEvent[], type: GameEvent["type"]): number => events.filter((event) => event.type === type).length;

test("three bales in the right places and one for the cat get him home whole, with three stars", () => {
  const { game, events } = run(pilot(larderPlan()));
  assert.equal(game.phase, "home");
  assert.equal(game.cracks, 0);
  assert.equal(game.balesLeft, LARDER.bales - 4);
  assert.equal(game.stars, 3);
  assert.equal(count(events, "fling"), 1);
  assert.equal(count(events, "fetch"), 1);
  assert.ok(game.time < 16, `a clean run is short: took ${game.time.toFixed(1)}s`);
});

const when = (events: Array<GameEvent & { t?: number }>, type: GameEvent["type"]): number => events.find((event) => event.type === type)?.t ?? -1;
/** A run of the larder with the time of each thing that happened in it. */
function larder(hands: (game: Game) => Input, limit = 40): { game: Game; events: Array<GameEvent & { t: number }> } {
  const game = new Game(LARDER);
  const events: Array<GameEvent & { t: number }> = [];
  game.start();
  while (!game.over && game.time < limit) {
    game.step(hands(game));
    for (const event of game.drain()) events.push({ ...event, t: game.time });
  }
  return { game, events };
}

test("cat: the see-saw wakes her, and with no bale of her own she has him", () => {
  const { game, events } = larder(pilot(larderPlan(GOOD_DROP, true, false)));
  assert.equal(game.phase, "broken");
  assert.equal(count(events, "pounce"), 1);
  assert.ok(Math.abs(when(events, "wake") - when(events, "fling")) < 0.02, "she wakes as it goes off");
  assert.ok(Math.abs(when(events, "leap") - when(events, "wake") - CAT_STIR) < 0.05, "she is that long getting up");
  assert.ok(Math.abs(when(events, "pounce") - when(events, "leap") - CAT_LEAP) < 0.05, "and that long in the air");
});

test("cat: she sleeps until the see-saw goes off, however long that is", () => {
  const { game, events } = larder(pilot(larderPlan().slice(0, 2)), 7);
  assert.equal(count(events, "wake"), 0);
  assert.equal(game.cats[0]!.state, "asleep");
  assert.equal(game.cats[0]!.awake, -1);
  game.dispose();
});

test("cat: there are seconds to throw hers in, and not just one moment", () => {
  for (const toy of [0, 0.7, 1.4, 2]) {
    const { game, events } = larder(pilot(larderPlan(GOOD_DROP, true, toy)));
    assert.equal(game.phase, "home", `thrown ${toy}s after she woke`);
    assert.equal(game.stars, 3, `thrown ${toy}s after she woke`);
    assert.equal(count(events, "pounce"), 0);
  }
  assert.equal(larder(pilot(larderPlan(GOOD_DROP, true, 2.3))).game.phase, "broken", "and then she has gone");
});

test("cat: she has a bale wherever on her floor it lands", () => {
  for (const x of [-3.3, -2, -1.1, 0.2, 1.1]) {
    const { game, events } = larder(pilot(larderPlan(GOOD_DROP, true, 0.3, { x, y: 19.6 - 0.36 * (x + 4) + 0.6 })));
    assert.equal(count(events, "fetch"), 1, `at ${x}`);
    assert.equal(game.phase, "home", `at ${x}`);
    assert.equal(game.cracks, 0, `at ${x}`);
  }
});

test("cat: straw that is not on her floor is not hers", () => {
  // On the stone over her head, and in the nest below.
  for (const at of [{ x: 1.4, y: 21.5 }, { x: 2.8, y: 15.2 }]) {
    const { game, events } = larder(pilot(larderPlan(GOOD_DROP, true, 0.3, at)));
    assert.equal(count(events, "fetch"), 0, `at ${at.x}, ${at.y}`);
    assert.equal(game.phase, "broken", `at ${at.x}, ${at.y}`);
  }
});

test("cat: straw that was lying there before she woke is nothing to her", () => {
  const cat = LARDER.cats[0]!;
  const early: Move = { when: (game) => game.time > 3, x: cat.x - 0.2, y: cat.y + 0.5 };
  const plan = larderPlan(GOOD_DROP, true, false);
  const { game, events } = larder(pilot([...plan.slice(0, 2), early, ...plan.slice(2)]));
  assert.equal(count(events, "fetch"), 0);
  assert.equal(game.phase, "broken");
});

test("cat: thrown straight after the see-saw's bale, hers counts: she was half awake", () => {
  const cat = LARDER.cats[0]!;
  const plan = larderPlan(GOOD_DROP, true, false);
  const { game, events } = larder(pilot([...plan, { when: () => true, x: cat.x - 0.2, y: cat.y + 0.5 }]));
  const bales = events.filter((event) => event.type === "bale");
  assert.ok(when(events, "wake") - bales[bales.length - 1]!.t < CAT_NAP, "it was there before she woke");
  assert.equal(count(events, "fetch"), 1);
  assert.equal(game.phase, "home");
});

test("cat: she has the first bale that lands once she is awake, and if that is the one in the hole he is in the pan", () => {
  const plug: Move = { when: (game) => (game.cats[0]?.awake ?? -1) >= 0.3, x: -1.1, y: 18.9 };
  const { game, events } = larder(pilot([...larderPlan(GOOD_DROP, false, false), plug]));
  assert.equal(count(events, "fetch"), 1);
  assert.equal(game.phase, "fried");
});

test("left alone, the long drop ends him", () => {
  const { game } = run(() => ({}));
  assert.equal(game.phase, "broken");
  assert.ok(game.time < 4);
});

test("a bale under the drop saves him and is burst doing it", () => {
  const { game, events } = run(pilot(larderPlan().slice(0, 1)), 6);
  assert.equal(game.cracks, 0);
  assert.equal(count(events, "burst"), 1);
  assert.equal(game.bales.length, 0);
});

test("sat in the see-saw with nothing done, the hook comes down for him, and slowly", () => {
  const game = new Game(LARDER);
  game.start();
  const hands = pilot(larderPlan().slice(0, 1));
  let last = 0;
  let down = 0;
  while (!game.over && game.time < 40) {
    game.step(hands(game));
    if (game.hook > 0 && game.phase === "run") {
      assert.ok(game.hook >= last, "once let down, the hook does not go back up while he sits there");
      last = game.hook;
      down += STEP;
    }
  }
  assert.equal(game.phase, "caught");
  assert.ok(game.idle >= SEAT_IDLE);
  assert.equal(game.hook, 1);
  assert.ok(down > 3, `the hook took ${down.toFixed(1)}s to come down`);
  assert.ok(SEAT_IDLE > IDLE, "a seat that waits for him is where there is time to think");
});

test("with the hole left open he rolls into the pan", () => {
  const { game } = run(pilot(larderPlan(GOOD_DROP, false)));
  assert.equal(game.phase, "fried");
});

test("a bale laid on the see-saw, not dropped, does not throw him far enough", () => {
  const { game, events } = run(pilot(larderPlan(22.4)));
  assert.notEqual(game.phase, "home");
  assert.equal(count(events, "fling"), 1);
});

test("dropped from as high as there is, it throws him into the wall", () => {
  const { game } = run(pilot(larderPlan(26.4)));
  assert.equal(game.phase, "home");
  assert.ok(game.cracks >= 1, "he should have a crack to show for it");
  assert.ok(game.stars < 3);
});

test("the height of the drop is the strength of the throw", () => {
  const speeds = [23.4, 24.2, 25, 25.8].map((drop) => {
    const { events } = run(pilot(larderPlan(drop)));
    const fling = events.find((event) => event.type === "fling");
    assert.ok(fling && fling.type === "fling");
    return fling.speed;
  });
  for (let index = 1; index < speeds.length; index += 1) assert.ok(speeds[index]! > speeds[index - 1]!, `not rising: ${speeds.join(", ")}`);
});

test("there is a good band of heights that work, not a needle's eye", () => {
  let clean = 0;
  for (let drop = 23.3; drop <= 24.91; drop += 0.2) {
    const { game } = run(pilot(larderPlan(drop)));
    if (game.stars === 3) clean += 1;
  }
  assert.ok(clean >= 8, `only ${clean} of 9 heights between 23.3 and 24.9 were clean`);
});

test("bales run out", () => {
  const game = new Game(LARDER);
  game.start();
  const events: GameEvent[] = [];
  for (let index = 0; index < LARDER.bales + 1; index += 1) {
    game.step({ bale: { x: -3 + index, y: 16 } });
    events.push(...game.drain());
  }
  assert.equal(game.balesLeft, 0);
  assert.equal(count(events, "throw"), LARDER.bales);
  assert.equal(count(events, "empty"), 1);
});

test("a tap near the hole puts the bale in it, and a second one goes on top", () => {
  const game = new Game(LARDER);
  game.start();
  const socket = LARDER.sockets[0]!;
  const first = game.aim(socket.x + 0.6, socket.seat!.y + 0.5);
  assert.equal(first.x, socket.x);
  assert.equal(first.y, socket.seat!.y);
  game.step({ bale: { x: socket.x + 0.6, y: socket.seat!.y + 0.5 } });
  for (let index = 0; index < 90; index += 1) game.step();
  const second = game.aim(socket.x, socket.seat!.y);
  assert.ok(second.y > socket.seat!.y + 0.3, "the second bale should be lifted clear of the first");
});

test("the same taps give the same run, to the last bit", () => {
  const a = run(pilot(larderPlan())).game;
  const b = run(pilot(larderPlan())).game;
  assert.equal(a.time, b.time);
  assert.deepEqual(a.egg, b.egg);
});

// ------------------------------------------------------------------ the house

test("the rooms hang one under another, and each hatch is under the roost above", () => {
  for (let index = 1; index < LEVELS.length; index += 1) {
    const above = LEVELS[index - 1]!;
    const room = LEVELS[index]!;
    assert.equal(room.top, above.bottom);
    assert.equal(above.ends, "roost");
    assert.ok(room.hatch);
    assert.ok(room.start.x > above.nest.x0 && room.start.x < above.nest.x1, "the hatch should be under the roost");
  }
  assert.equal(LEVELS[LEVELS.length - 1]!.ends, "nest");
  for (const level of LEVELS) assert.ok(PLANS[level.key], `no plan for ${level.name}`);
});

test("every room's plan gets him through it whole, with three stars", () => {
  for (const level of LEVELS) {
    const { game } = run(pilot(PLANS[level.key]!()), 40, level);
    assert.equal(game.phase, "home", level.name);
    assert.equal(game.stars, 3, level.name);
    assert.ok(game.time < 22, `${level.name} took ${game.time.toFixed(1)}s`);
  }
});

// ------------------------------------------------------------------ the scullery

const scullery = (hands: (game: Game) => Input, limit = 40) => run(hands, limit, SCULLERY);

test("scullery: four bales in the right places, and one to spare", () => {
  const { game, events } = scullery(pilot(sculleryPlan()));
  assert.equal(game.phase, "home");
  assert.equal(game.cracks, 0);
  assert.equal(game.balesLeft, 1);
  assert.equal(count(events, "fling"), 1);
  assert.equal(count(events, "caged"), 0);
});

test("scullery: left alone he is in the pan under the gap, but not at once", () => {
  const { game } = scullery(() => ({}));
  assert.equal(game.phase, "fried");
  assert.ok(game.time > 3 && game.time < 4.5, `he was in the pan at ${game.time.toFixed(1)}s`);
});

test("scullery: there are a good two seconds in which to bridge the gap, and then there are not", () => {
  for (const at of [0.05, 0.6, 1.2, 1.8]) assert.equal(scullery(pilot(sculleryPlan({ bridge: at }))).game.stars, 3, `bridged at ${at}s`);
  // Too late, the bale comes down on top of him in the gap, or after him.
  for (const at of [2.4, 2.6, 2.8]) assert.notEqual(scullery(pilot(sculleryPlan({ bridge: at }))).game.phase, "home", `bridged at ${at}s`);
});

test("scullery: with nothing under the long drop he gets home with a crack", () => {
  const { game } = scullery(pilot(sculleryPlan({ cushion: false })));
  assert.equal(game.phase, "home");
  assert.equal(game.cracks, 1);
  assert.equal(game.stars, 2);
});

test("scullery: with the bottom hole left open he rolls into the pan", () => {
  assert.equal(scullery(pilot(sculleryPlan({ stopHole: false }))).game.phase, "fried");
});

test("scullery: the pan under the gap does not take him as he goes by underneath it", () => {
  const { events } = scullery(pilot(sculleryPlan()));
  assert.equal(count(events, "fried"), 0);
});

test("scullery: the see-saw does not wait: with no bale he wallows off the cushion into the cage, and the hook has him", () => {
  const { game, events } = scullery(pilot(sculleryPlan({ toss: false })));
  assert.equal(game.phase, "caught");
  assert.equal(count(events, "caged"), 1);
  assert.equal(count(events, "fling"), 0);
  const caged = events.findIndex((event) => event.type === "caged");
  const caught = events.findIndex((event) => event.type === "caught");
  assert.ok(caged >= 0 && caught > caged);
  assert.equal(game.hook, 1);
  assert.ok(CAGE < IDLE, "out of a cage is quicker than out of anywhere else");
});

test("scullery: there are a good two seconds in which to throw the bale, and it always throws the same", () => {
  let clean = 0;
  const speeds = new Set<string>();
  for (let toss = 4.35; toss < 6.31; toss += 0.1) {
    const { game, events } = scullery(pilot(sculleryPlan({ toss })));
    if (game.stars === 3) clean += 1;
    const fling = events.find((event) => event.type === "fling");
    if (fling && fling.type === "fling") speeds.add(fling.speed.toFixed(2));
  }
  assert.ok(clean >= 19, `only ${clean} of 20 throws between 4.35s and 6.25s were clean`);
  assert.equal(speeds.size, 1, `the throw varied: ${[...speeds].join(", ")}`);
});

test("scullery: thrown too soon or too late, the bale does not save him", () => {
  for (const toss of [3.5, 7, 7.6]) {
    const { game } = scullery(pilot(sculleryPlan({ toss })));
    assert.equal(game.phase, "caught", `thrown at ${toss}s`);
  }
});

test("scullery: the same taps give the same run, to the last bit", () => {
  const a = scullery(pilot(sculleryPlan())).game;
  const b = scullery(pilot(sculleryPlan())).game;
  assert.equal(a.time, b.time);
  assert.deepEqual(a.egg, b.egg);
});

// ------------------------------------------------------------------ the mill

const mill = (hands: (game: Game) => Input, limit = 40) => run(hands, limit, MILLROOM);

test("mill: four bales in the right places, and one to spare", () => {
  assert.ok(IDLE > 2, "the hook gives him a moment");
  for (const hands of [pilot, inAnyOrder]) {
    const { game, events } = mill(hands(millPlan()));
    assert.equal(game.phase, "home");
    assert.equal(game.cracks, 0);
    assert.equal(game.stars, 3);
    assert.equal(MILLROOM.bales, 5);
    assert.equal(game.balesLeft, 1);
    assert.equal(count(events, "sluice"), 1);
    assert.equal(count(events, "water"), 1);
    const rocket = events.filter((event) => event.type === "rocket") as Array<Extract<GameEvent, { type: "rocket" }>>;
    assert.deepEqual(rocket.map((event) => event.rode), [false]);
  }
});

test("mill: left alone, the shelf jammed in the wheel holds it, and he sits in it until the hook comes", () => {
  const { game, events } = mill(() => ({}));
  assert.equal(game.phase, "caught");
  const wheel = game.wheels[0]!;
  assert.equal(wheel.jammed, true);
  assert.ok(Math.abs(wheel.turn) < 1e-6, "the wheel has not moved");
  assert.ok(Math.hypot(game.egg.x - wheel.x, game.egg.y - wheel.y) < wheel.def.r, "he is in the wheel");
  // The hook is as slow to come to him there as it is to a see-saw's seat.
  assert.equal(count(events, "caught"), 1);
  const sat = game.time - 2.7;
  assert.ok(sat > SEAT_IDLE - 0.6 && sat < SEAT_IDLE + 0.6, `he sat ${sat.toFixed(2)}s`);
  // And the water makes no difference to a wheel that cannot turn.
  const wet = mill(pilot(millPlan({ rocket: false, cushion: false, stopHole: false })));
  assert.equal(wet.game.phase, "caught");
  assert.equal(wet.game.wheels[0]!.wet, true);
  assert.ok(Math.abs(wet.game.wheels[0]!.turn) < 1e-6);
});

test("mill: the rocket takes the shelf and is gone with its bale; with no water in, the freed wheel gives under him and lets him down into the pan", () => {
  const { game, events } = mill(pilot(millPlan({ sluice: false })));
  assert.equal(game.phase, "fried");
  assert.equal(count(events, "rocket"), 1);
  assert.equal(game.wheels[0]!.jammed, false);
  assert.ok(game.wheels[0]!.turn > 0.5, "the wheel should have turned back under him");
  assert.equal(game.bales.length, 0, "the bale that struck the match is gone");
  // A tap at the rocket is a tap at its pan, while there is a rocket.
  const jam = MILLROOM.wheels[0]!.jam!;
  const fresh = new Game(MILLROOM);
  const seat = fresh.aim(jam.pan.x, jam.pan.y + 0.3);
  assert.deepEqual(fresh.aim(jam.rocket.x, jam.rocket.y), seat);
  assert.ok(Math.abs(seat.x - jam.pan.x) < 0.01 && seat.y > jam.pan.y);
  assert.notDeepEqual(game.aim(jam.rocket.x, jam.rocket.y), seat);
  fresh.dispose();
});

test("mill: fired while he is still on the shelf, the rocket takes him with it", () => {
  for (const at of [0, 0.5, 1]) {
    const { game, events } = mill(inAnyOrder(millPlan({ rocket: at })));
    const rocket = events.find((event) => event.type === "rocket") as Extract<GameEvent, { type: "rocket" }>;
    assert.equal(rocket.rode, true, `fired at ${at}s`);
    assert.notEqual(game.phase, "home", `fired at ${at}s`);
  }
});

test("mill: the rocket can be fired at any time from when he is in the wheel until the hook is nearly there", () => {
  const span = window(MILLROOM, (at) => millPlan({ rocket: at }), 11);
  assert.ok(span[0] >= 1.5 && span[0] <= 2.25, `the first moment: ${span}`);
  assert.ok(span[1] - span[0] >= 6, `how long there is: ${span}`);
  // Every one of them with three stars.
  for (const at of [2.25, 4, 6, 8]) assert.equal(mill(pilot(millPlan({ rocket: at }))).game.stars, 3, `fired at ${at}s`);
});

test("mill: the water takes its moment to come down, and then the wheel turns at its own rate once it is free", () => {
  const game = new Game(MILLROOM);
  const jam = MILLROOM.wheels[0]!.jam!;
  game.start();
  const at: Record<string, number> = {};
  let before = 0;
  let held = 1;
  while (game.time < 4.5) {
    if (Math.abs(game.time - 2) < STEP / 2) held = game.wheels[0]!.turn;
    if (Math.abs(game.time - 3.5) < STEP / 2) before = game.wheels[0]!.turn;
    // The water at once; and the rocket when he is in the wheel.
    const bale = game.time < STEP ? { x: 1.75, y: 30 - STOREY * 2 } : Math.abs(game.time - 2.2) < STEP / 2 ? { x: jam.pan.x, y: jam.pan.y + 0.4 } : undefined;
    game.step(bale ? { bale } : {});
    for (const event of game.drain()) at[event.type] ??= game.time;
  }
  assert.ok(at.sluice !== undefined && at.water !== undefined && at.rocket !== undefined);
  assert.ok(Math.abs(at.water - at.sluice - RACE) < 0.05, `the water took ${(at.water - at.sluice).toFixed(2)}s`);
  assert.ok(at.water < 2 && Math.abs(held) < 1e-6, "with the water in and the shelf still there, it has not turned");
  const turned = before - game.wheels[0]!.turn;
  assert.ok(Math.abs(turned - WHEEL_TURN) < 0.1, `it turned ${turned.toFixed(2)} in a second`);
});

test("mill: whenever the water is let in during the first two seconds, he gets home whole", () => {
  for (let at = 0.05; at < 2.2; at += 0.15) {
    const { game } = mill(pilot(millPlan({ sluice: at })));
    assert.equal(game.stars, 3, `water let in at ${at.toFixed(2)}s: ${game.phase}, ${game.cracks} cracks`);
  }
});

test("mill: let in after the rocket has gone, the water does not save him; but it can wait as long as the rocket does", () => {
  assert.equal(mill(inAnyOrder(millPlan({ sluice: 3 }))).game.phase, "fried");
  assert.equal(mill(inAnyOrder(millPlan({ sluice: 6, rocket: 8 }))).game.stars, 3);
});

test("mill: with nothing under the drop at the wall he gets home with a crack", () => {
  for (const at of [0.1, 0.3, 0.9, 1.6]) {
    const { game } = mill(pilot(millPlan({ sluice: at, cushion: false })));
    assert.equal(game.phase, "home", `water at ${at}s`);
    assert.equal(game.cracks, 1, `water at ${at}s`);
    assert.equal(game.stars, 2, `water at ${at}s`);
  }
});

test("mill: with the hole left open he rolls into the pan", () => {
  assert.equal(mill(pilot(millPlan({ stopHole: false }))).game.phase, "fried");
});

test("mill: the same taps give the same run, to the last bit", () => {
  const a = mill(pilot(millPlan())).game;
  const b = mill(pilot(millPlan())).game;
  assert.equal(a.time, b.time);
  assert.deepEqual(a.egg, b.egg);
});

// ------------------------------------------------------------------ the buttery

const buttery = (hands: (game: Game) => Input, limit = 40) => run(hands, limit, BUTTERY);
/** Where the door stopped, each time it stopped. */
const ports = (events: GameEvent[]): string[] => events.flatMap((event) => (event.type === "port" ? [event.port] : []));

test("buttery: four bales, and one to spare: out on the right, thrown back up, round again and out on the left", () => {
  const { game, events } = buttery(pilot(butteryPlan()));
  assert.deepEqual(ports(events), ["right", "left"]);
  assert.equal(count(events, "unbar"), 1);
  assert.equal(count(events, "fling"), 1);
  assert.equal(count(events, "release"), 1);
  assert.equal(game.phase, "home");
  assert.equal(game.cracks, 0);
  assert.equal(game.balesLeft, BUTTERY.bales - 4);
  assert.equal(game.stars, 3);
});

test("buttery: the left-hand shutter is barred: stopped there the first time round, it stays shut and the hook has him", () => {
  // The bale takes its moment to arrive: thrown as he passes the bottom, it stops the door at the left.
  const { game, events } = buttery(pilot([{ when: (now) => -(now.doors[0]?.turn ?? 0) / (Math.PI / 2) >= 2.1, x: -0.7, y: 29.5 - STOREY * 3 }]));
  const stop = events.find((event) => event.type === "port");
  assert.ok(stop && stop.type === "port" && stop.port === "left" && stop.shut);
  assert.equal(count(events, "unbar"), 0);
  assert.equal(game.phase, "caught");
});

test("buttery: stopped at the bottom, he is in the pan", () => {
  const { game, events } = buttery(pilot([{ when: (now) => -(now.doors[0]?.turn ?? 0) / (Math.PI / 2) >= 1.1, x: -0.7, y: 29.5 - STOREY * 3 }]));
  assert.deepEqual(ports(events), ["bottom"]);
  assert.equal(game.phase, "fried");
});

test("buttery: his weight on the board takes the bar off, but nothing else does", () => {
  const out = buttery(pilot(butteryPlan({ toss: false, second: false })));
  assert.equal(count(out.events, "unbar"), 1);
  assert.equal(out.game.phase, "caught", "sat in the see-saw with nothing done, the hook comes for him");
  // A bale thrown on to the board is not him.
  const tread = BUTTERY.doors[0]!.bar!.tread;
  const baled = buttery(pilot([{ when: (now) => now.time > 0.2, x: (tread.x0 + tread.x1) / 2, y: tread.y0 + 0.6 }]), 8);
  assert.equal(count(baled.events, "unbar"), 0);
});

test("buttery: the see-saw in the corner always throws alike, and there is a long time to throw the bale in", () => {
  let clean = 0;
  for (let at = 5; at <= 11.5; at += 0.5) {
    const { game, events } = buttery(pilot(butteryPlan({ toss: at })));
    if (game.phase === "home" && game.cracks === 0) clean += 1;
    assert.equal(count(events, "release"), 1, `thrown at ${at}s he should be back in the door`);
  }
  assert.equal(clean, 14);
  // Thrown before he is in the seat, it has gone over without him.
  assert.notEqual(buttery(pilot(butteryPlan({ toss: 2.5 }))).game.phase, "home");
});

test("buttery: the second time round there is a quarter of a turn in which to brake, and outside it he is not home", () => {
  for (const part of [2.05, 2.3, 2.55]) {
    const { game, events } = buttery(pilot(butteryPlan({ second: part })));
    assert.deepEqual(ports(events), ["right", "left"], `thrown ${part} quarters round`);
    assert.equal(game.phase, "home");
  }
  const soon = buttery(pilot(butteryPlan({ second: 0.2 })));
  assert.deepEqual(ports(soon.events), ["right", "right"]);
  assert.equal(soon.game.phase, "caught", "out on the right again, and the see-saw has thrown already");
  const pan = buttery(pilot(butteryPlan({ second: 1.2 })));
  assert.deepEqual(ports(pan.events), ["right", "bottom"]);
  assert.equal(pan.game.phase, "fried");
  const never = buttery(pilot(butteryPlan({ second: false })));
  assert.deepEqual(ports(never.events), ["right", "top"]);
  assert.equal(never.game.phase, "caught");
});

test("buttery: the door turns a quarter in a second and a half, and not until he is in it", () => {
  const game = new Game(BUTTERY);
  game.start();
  let began = -1;
  while (game.time < 6) {
    game.step();
    for (const event of game.drain()) if (event.type === "turning") began = game.time;
    if (began < 0) assert.equal(game.doors[0]!.turn, 0);
  }
  assert.ok(began > 1.5 && began < 3.5, `it began at ${began.toFixed(2)}s`);
  assert.ok(Math.abs(-game.doors[0]!.turn - DOOR_TURN * (game.time - began)) < 0.05);
  assert.ok(Math.abs(Math.PI / 2 / DOOR_TURN - 1.5) < 1e-9);
});

test("buttery: left to itself the clockwork runs down with him at the top, and the hook has him", () => {
  const { game, events } = buttery(() => ({}));
  assert.deepEqual(ports(events), ["top"]);
  assert.equal(game.phase, "caught");
  assert.ok(game.time > DOOR_LAPS * 6 && game.time < DOOR_LAPS * 6 + 8, `it took ${game.time.toFixed(1)}s`);
  assert.equal(game.cracks, 0, "the ride does not hurt him");
});

test("buttery: nothing can be thrown into the drum of the door", () => {
  const game = new Game(BUTTERY);
  const door = BUTTERY.doors[0]!;
  for (const [dx, dy] of [[0, 0], [0.4, 0.9], [-0.8, -0.3], [0, 1.2]] as const) {
    const at = game.aim(door.x + dx, door.y + dy);
    assert.ok(Math.hypot(at.x - door.x, at.y - door.y) >= door.r + 0.4, `a bale aimed ${dx}, ${dy} from the axle would land in the drum`);
  }
});

test("buttery: the same taps give the same run, to the last bit", () => {
  const a = buttery(pilot(butteryPlan())).game;
  const b = buttery(pilot(butteryPlan())).game;
  assert.equal(a.time, b.time);
  assert.deepEqual(a.egg, b.egg);
});

// ------------------------------------------------------------------ the cistern

const cistern = (hands: (game: Game) => Input, limit = 40) => run(hands, limit, CISTERN);

test("cistern: a raft, a stopper, the mine and then the water: four bales, and one to spare", () => {
  const { game, events } = cistern(pilot(cisternPlan()));
  assert.equal(game.phase, "home");
  assert.equal(game.cracks, 0);
  assert.equal(game.balesLeft, CISTERN.bales - 4);
  assert.equal(game.stars, 3);
  assert.equal(count(events, "plug"), 1);
  assert.equal(count(events, "wash"), 0);
  const spills = events.filter((event) => event.type === "spill");
  assert.ok(spills.length === 1 && spills[0]!.type === "spill" && spills[0]!.over === "weir");
});

test("cistern: left alone he comes down in it dry, and the hook has him", () => {
  const { game } = cistern(() => ({}));
  assert.notEqual(game.phase, "home");
  assert.ok(game.cracks > 0);
});

test("cistern: with the spout left open he goes out of it with the water, into the pan", () => {
  const { game, events } = cistern(pilot(cisternPlan({ plug: false })));
  assert.equal(game.phase, "fried");
  assert.ok(events.some((event) => event.type === "spill" && event.over === "spout"));
});

test("cistern: with no bale under him he goes down in the water, and the hook has him", () => {
  const { game, events } = cistern(pilot(cisternPlan({ raft: false, sluice: 7.5 })));
  assert.equal(count(events, "splash"), 1);
  assert.equal(game.cracks, 0, "water is soft");
  assert.equal(game.phase, "caught");
});

test("cistern: with no water he sits on his bale until the hook comes", () => {
  const { game } = cistern(pilot(cisternPlan({ sluice: false })));
  assert.equal(game.cracks, 0, "the bale broke his fall, and was not burst by it");
  assert.equal(game.bales.length, 2);
  assert.equal(game.phase, "caught");
});

test("cistern: let in before he is aboard, the water takes the raft away without him", () => {
  for (const at of [0.2, 1.5, 3, 4]) {
    const { game, events } = cistern(pilot(cisternPlan({ raft: 0.1, plug: 0.15, sluice: at })));
    assert.equal(count(events, "wash"), 1, `let in at ${at}s`);
    assert.equal(game.phase, "caught");
  }
});

test("cistern: there are a good six seconds in which to let the water in", () => {
  for (let at = 5.5; at <= 11.5; at += 0.5) {
    const { game } = cistern(pilot(cisternPlan({ sluice: at })));
    assert.equal(game.phase, "home", `let in at ${at}s`);
    assert.equal(game.cracks, 0);
  }
});

test("cistern: the water comes up at its own rate, to the lowest way out and no further", () => {
  const game = new Game(CISTERN);
  const tank = CISTERN.tanks[0]!;
  game.start();
  let wet = -1;
  while (game.time < 8) {
    game.step(game.time < STEP ? { bale: { x: tank.pan.x, y: tank.pan.y + 0.5 } } : {});
    for (const event of game.drain()) if (event.type === "water") wet = game.time;
    if (wet < 0) assert.equal(game.tanks[0]!.level, tank.floor);
  }
  assert.ok(wet > RACE && wet < RACE + 1, `the water came at ${wet.toFixed(2)}s`);
  assert.ok(Math.abs(game.tanks[0]!.level - tank.spout.lip) < 0.2, "with the spout open it stops at the spout");
  assert.equal(game.tanks[0]!.over, "spout");
  assert.ok(Math.abs((tank.spout.lip - tank.floor) / RISE - 1) < 0.5, "and takes about a second to get there");
});

test("cistern: the same taps give the same run, to the last bit", () => {
  const a = cistern(pilot(cisternPlan())).game;
  const b = cistern(pilot(cisternPlan())).game;
  assert.equal(a.time, b.time);
  assert.deepEqual(a.egg, b.egg);
});

// ------------------------------------------------------------------ the servery

const servery = (hands: (game: Game) => Input, limit = 40) => run(hands, limit, SERVERY);
const DOWN5 = STOREY * 5;
/** Which landing the car came to, each time it stopped. */
const landings = (events: GameEvent[]): number[] => events.flatMap((event) => (event.type === "landing" ? [event.floor] : []));

test("servery: up to be his bridge, down to fetch him, up to let him out: three bales, and one to spare", () => {
  const { game, events } = servery(pilot(serveryPlan()));
  assert.deepEqual(events.flatMap((event) => (event.type === "hoist" ? [event.way] : [])), [1, -1, 1]);
  assert.deepEqual(landings(events), [1, 0, 1]);
  assert.equal(game.phase, "home");
  assert.equal(game.cracks, 0);
  assert.equal(game.balesLeft, SERVERY.bales - 3);
  assert.equal(game.stars, 3);
});

test("servery: left alone he goes down the shaft on to the car's roof, and the hook has him there", () => {
  const { game } = servery(() => ({}));
  assert.equal(game.phase, "caught");
  assert.ok(game.cracks > 0, "the roof is bare board");
  assert.ok(Math.abs(game.egg.x) < 0.8 && game.lifts[0]!.over, "he should be on the roof of the car");
});

test("servery: over the roof, and then the gate at the bottom landing is shut, because the car is not there", () => {
  const { game, events } = servery(pilot(serveryPlan({ fetch: false, up: false })));
  assert.deepEqual(landings(events), [1]);
  assert.equal(game.phase, "caught");
  assert.equal(game.cracks, 0);
  assert.ok(game.egg.x > 1 && game.egg.x < 1.8, `he should be at the gate, not at ${game.egg.x.toFixed(2)}`);
  assert.equal(game.lifts[0]!.gate, false);
});

test("servery: brought down before he is over it, the car is no bridge", () => {
  const { game } = servery(pilot(serveryPlan({ fetch: 1.2, up: false })));
  assert.equal(game.phase, "caught");
  assert.ok(Math.abs(game.egg.x) < 0.8, "he should be down the shaft, on the roof of the car");
});

test("servery: hauled up two landings, the car is a step too high for him and he stops at it", () => {
  const { game } = servery(pilot([
    { when: (now) => now.time > 0.3, x: 2.9, y: 26.2 - DOWN5 },
    { when: (now) => now.time > 0.6, x: 2.9, y: 26.2 - DOWN5 },
  ]));
  assert.equal(game.lifts[0]!.floor, 2);
  assert.equal(game.phase, "caught");
  assert.ok(game.egg.x < -0.8, "he should not have got over");
});

test("servery: hauled up again before he is in it, the car leaves him at the gate", () => {
  const { game, events } = servery(pilot(serveryPlan({ up: 6.4 })));
  assert.deepEqual(landings(events), [1, 1]);
  assert.equal(game.phase, "caught");
  assert.ok(game.egg.x > 1);
  // But it does not go without him if he is on his way in at the door.
  assert.equal(servery(pilot(serveryPlan({ up: 7.5 }))).game.phase, "home");
});

test("servery: a bale on the pan is a landing up, a bale on the roof is a landing down, and it goes at its own rate", () => {
  const game = new Game(SERVERY);
  const def = SERVERY.lifts[0]!;
  game.start();
  const wait = (seconds: number, bale?: { x: number; y: number }): void => {
    game.step(bale ? { bale } : {});
    for (let step = 1; step < seconds / STEP; step += 1) game.step();
  };
  const pan = { x: def.pan.x, y: def.pan.y + 0.5 };
  const roof = { x: def.x, y: def.floor + 3 };
  assert.equal(game.lifts[0]!.y, def.floor);
  game.step({ bale: pan });
  let began = -1;
  let arrived = -1;
  while (game.time < 3) {
    game.step();
    if (began < 0 && game.lifts[0]!.moving) began = game.time;
    if (began >= 0 && arrived < 0 && !game.lifts[0]!.moving) arrived = game.time;
  }
  assert.equal(game.lifts[0]!.y, def.floor + def.storey);
  assert.ok(arrived - began > def.storey / LIFT_SPEED && arrived - began < def.storey / LIFT_SPEED + 0.8, `it took ${(arrived - began).toFixed(2)}s`);
  assert.ok(Math.abs(game.lifts[0]!.pan - (def.pan.y - def.pan.step)) < 1e-6, "the pan comes down as the car goes up");
  wait(2, pan);
  assert.equal(game.lifts[0]!.y, def.floor + 2 * def.storey);
  wait(3, roof);
  assert.equal(game.lifts[0]!.y, def.floor + def.storey);
  assert.deepEqual([game.lifts[0]!.up, game.lifts[0]!.down], [2, 1]);
});

test("servery: there are a good four seconds in which to bring the car down for him", () => {
  let home = 0;
  for (let at = 5; at <= 9; at += 0.5) {
    if (servery(pilot(serveryPlan({ fetch: at }))).game.phase === "home") home += 1;
  }
  assert.equal(home, 9);
});

test("servery: a tap anywhere in the shaft puts the bale on the car's roof", () => {
  const game = new Game(SERVERY);
  const def = SERVERY.lifts[0]!;
  for (const [dx, up] of [[0, 0.5], [0.6, 1.2], [-0.9, 4], [0.3, 8]] as const) {
    const at = game.aim(def.x + dx, def.floor + up);
    assert.equal(at.x, def.x);
    assert.ok(at.y > def.floor + def.tall && at.y < def.floor + def.tall + 0.6, `aimed ${dx}, ${up}: ${at.y - def.floor}`);
  }
});

test("servery: the same taps give the same run, to the last bit", () => {
  const a = servery(pilot(serveryPlan())).game;
  const b = servery(pilot(serveryPlan())).game;
  assert.equal(a.time, b.time);
  assert.deepEqual(a.egg, b.egg);
});

// ------------------------------------------------------------------ the cellar

const cellar = (hands: (game: Game) => Input, limit = 40) => run(hands, limit, CELLAR);
const DOWN6 = STOREY * 6;
/** When the barrel rolled over the treadle. */
const trodAt = (hands: (game: Game) => Input): number => {
  const game = new Game(CELLAR);
  game.start();
  while (!game.over && game.time < 40) {
    game.step(hands(game));
    if (game.drain().some((event) => event.type === "tread")) return game.time;
  }
  return -1;
};

test("cellar: the barrel let go while he is in the bucket, and a bale under him after it: two bales, and one to spare", () => {
  const { game, events } = cellar(pilot(cellarPlan()));
  for (const type of ["roll", "tread", "fling", "smash", "bung"] as const) assert.equal(count(events, type), 1, type);
  const tread = events.find((event) => event.type === "tread");
  assert.ok(tread && tread.type === "tread" && tread.threw);
  assert.equal(count(events, "crush"), 0);
  assert.equal(game.phase, "home");
  assert.equal(game.cracks, 0);
  assert.equal(game.balesLeft, CELLAR.bales - 2);
  assert.equal(game.stars, 3);
});

test("cellar: left alone he sits in the bucket under the run until the hook comes, and it is slow to come", () => {
  const { game } = cellar(() => ({}));
  const bucket = CELLAR.barrels[0]!.bucket;
  assert.equal(game.phase, "caught");
  assert.equal(game.cracks, 0);
  assert.ok(game.egg.x > bucket.x0 && game.egg.x < bucket.x1 && game.egg.y < bucket.y1);
  assert.ok(game.time > 5 + SEAT_IDLE - 1.5, `it took ${game.time.toFixed(1)}s`);
});

test("cellar: let go at once, the barrel has gone by before he is there, and nothing else will throw him", () => {
  const { game, events } = cellar(pilot(cellarPlan({ release: 0.3, cushion: false })));
  const tread = events.find((event) => event.type === "tread");
  assert.ok(tread && tread.type === "tread" && !tread.threw);
  assert.equal(count(events, "bung"), 1);
  assert.equal(game.phase, "caught");
});

test("cellar: let go as he is coming down on to the run, it flattens him", () => {
  const { game, events } = cellar(pilot(cellarPlan({ release: 2.1, cushion: false })));
  assert.equal(count(events, "flat"), 1);
  assert.equal(game.phase, "broken");
});

test("cellar: with nothing under the end of the run he does not live through the drop", () => {
  const { game, events } = cellar(pilot(cellarPlan({ cushion: false })));
  assert.equal(count(events, "bung"), 1);
  assert.equal(game.phase, "broken");
});

test("cellar: a bale put down before the barrel has been by is flattened", () => {
  const hands = () => pilot(cellarPlan({ cushion: false }));
  const trod = trodAt(hands());
  const { game, events } = cellar(pilot([...cellarPlan({ cushion: false }), { when: (now) => now.time > trod - 0.4, x: -2.75, y: 18 - DOWN6 }]));
  assert.equal(count(events, "crush"), 1);
  assert.equal(game.phase, "broken");
});

test("cellar: there are a good three seconds after the barrel in which to put the bale down", () => {
  const trod = trodAt(pilot(cellarPlan({ cushion: false })));
  let home = 0;
  for (let after = 1.4; after <= 4.4; after += 0.5) {
    const { game } = cellar(pilot([...cellarPlan({ cushion: false }), { when: (now) => now.time > trod + after, x: -2.75, y: 18 - DOWN6 }]));
    if (game.phase === "home" && game.cracks === 0) home += 1;
  }
  assert.equal(home, 7);
});

test("cellar: a bale thrown at the gap goes down between the rails, and does not bridge it", () => {
  const { game } = cellar(pilot([{ when: (now) => now.time > 0.3, x: 0, y: 23.6 - DOWN6 }]));
  const bucket = CELLAR.barrels[0]!.bucket;
  assert.equal(game.phase, "caught");
  assert.ok(game.egg.x > bucket.x0 && game.egg.x < bucket.x1, "he should be in the bucket, on the bale");
  assert.ok(game.bales[0]!.y < bucket.y1);
});

test("cellar: the same taps give the same run, to the last bit", () => {
  const a = cellar(pilot(cellarPlan())).game;
  const b = cellar(pilot(cellarPlan())).game;
  assert.equal(a.time, b.time);
  assert.deepEqual(a.egg, b.egg);
});

test("servery: three bales on the car's roof are no staircase to the way out, for the gate there is shut too", () => {
  const def = SERVERY.lifts[0]!;
  const roof = { x: def.x, y: def.floor + 1 };
  const { game } = servery(pilot([0.3, 0.5, 0.7].map((at) => ({ when: (g: Game) => g.time >= at, x: roof.x, y: roof.y }))));
  assert.equal(game.phase, "caught");
  assert.deepEqual(game.lifts[0]!.gates, [true, false]);
});

// ------------------------------------------------------------------ mines

const MINED: Array<[LevelDef, (mine: number | false) => Move[]]> = [
  [SCULLERY, (mine) => sculleryPlan({ mine })],
  [BUTTERY, (mine) => butteryPlan({ mine })],
  [CISTERN, (mine) => cisternPlan({ mine })],
];
const blasts = (events: GameEvent[]) => events.flatMap((event) => (event.type === "blast" ? [event] : []));
/** The room played properly but for its mine, which gets its bale at a time of its own. */
function mineAt(level: LevelDef, plan: Move[], at: number): (game: Game) => Input {
  const hands = pilot(plan);
  const mine = level.mines[0]!;
  let thrown = false;
  return (game) => {
    if (thrown || game.time <= at) return hands(game);
    thrown = true;
    return { bale: { x: mine.x, y: mine.y + 0.3 } };
  };
}

test("mines: three rooms have one, each in the face of a shelf he rolls along", () => {
  assert.deepEqual(LEVELS.filter((level) => level.mines.length > 0).map((level) => level.key), ["scullery", "buttery", "cistern"]);
});

test("mines: left alone, a mine goes off under him and that is the end of him", () => {
  for (const [level, plan] of MINED) {
    const { game, events } = run(pilot(plan(false)), 40, level);
    assert.equal(game.phase, "broken", level.name);
    assert.deepEqual(blasts(events).map((event) => event.by), ["egg"], level.name);
    assert.ok(Math.hypot(game.egg.x - level.mines[0]!.x, game.egg.y - level.mines[0]!.y) < 1.2, level.name);
  }
});

test("mines: a bale on it sets it off, and neither the bale nor the mine is there afterwards", () => {
  for (const [level, plan] of MINED) {
    const { game, events } = run(pilot(plan(1.5)), 40, level);
    const [blast] = blasts(events);
    assert.ok(blast && blast.by === "bale" && !blast.near, level.name);
    assert.equal(blasts(events).length, 1, level.name);
    assert.equal(game.mines[0]!.live, false, level.name);
    assert.equal(game.phase, "home", level.name);
    assert.equal(game.cracks, 0, level.name);
  }
});

test("mines: a tap anywhere about a mine lays the bale on its plate", () => {
  for (const [level] of MINED) {
    const game = new Game(level);
    const mine = level.mines[0]!;
    for (const [dx, dy] of [[0, 0.3], [0.5, 0.7], [-0.6, 0.1], [0.2, 1]] as const) {
      const at = game.aim(mine.x + dx, mine.y + dy);
      assert.ok(Math.hypot(at.x - mine.x, at.y - mine.y) < 0.45, `${level.name}: ${dx}, ${dy}`);
      assert.equal(at.turn, mine.turn);
    }
    game.dispose();
  }
});

test("mines: there are seconds to do it in, and not just one moment", () => {
  for (const [level, plan, times] of [
    [SCULLERY, sculleryPlan({ mine: false }), [0.2, 1.5, 3, 4.5, 6, 7.2]],
    [BUTTERY, butteryPlan({ mine: false }), [0.8, 2, 4, 6, 7.2]],
    [CISTERN, cisternPlan({ mine: false }), [0.2, 1.5, 3, 4.5, 6]],
  ] as const) {
    for (const at of times) {
      const { game } = run(mineAt(level, [...plan], at), 40, level);
      assert.equal(game.phase, "home", `${level.name}, at ${at}`);
      assert.equal(game.cracks, 0, `${level.name}, at ${at}`);
    }
  }
});

test("mines: set off when he is nearly on it, it cracks him and throws him", () => {
  const { game, events } = run(mineAt(CISTERN, cisternPlan({ mine: false }), 6.8), 40, CISTERN);
  const [blast] = blasts(events);
  assert.ok(blast && blast.by === "bale" && blast.near);
  assert.ok(game.cracks >= 1);
  assert.ok(game.stars < 3);
});

// ------------------------------------------------------------------ the bakehouse

const bakehouse = (hands: (game: Game) => Input, limit = 40) => run(hands, limit, BAKEHOUSE);
const at = (events: GameEvent[], type: GameEvent["type"]): number[] => events.flatMap((event, index) => (event.type === type ? [index] : []));

test("bakehouse: three bales, each when it is wanted, get him to the roost whole, with one to spare", () => {
  const { game, events } = bakehouse(pilot(bakehousePlan()));
  assert.equal(game.phase, "home");
  assert.equal(game.cracks, 0);
  assert.equal(game.balesLeft, BAKEHOUSE.bales - 3);
  assert.equal(game.stars, 3);
  assert.equal(count(events, "kindle"), 3);
  assert.deepEqual(events.flatMap((event) => (event.type === "blow" ? [event.threw] : [])), [true]);
});

test("bakehouse: left alone, he rolls into the embers in his own shelf", () => {
  const { game, events } = bakehouse(() => ({}));
  assert.equal(game.phase, "fried");
  assert.equal(count(events, "toast"), 1);
  assert.ok(Math.abs(game.egg.x - BAKEHOUSE.hearths[0]!.x) < 1);
});

test("bakehouse: straw on embers is alight as it lands, and ash four seconds after", () => {
  const game = new Game(BAKEHOUSE);
  const hearth = BAKEHOUSE.hearths[2]!;
  game.start();
  let lit = -1;
  let gone = -1;
  let first = true;
  while (gone < 0 && game.time < 10) {
    game.step(first ? { bale: { x: hearth.x, y: hearth.y + 0.5 } } : {});
    first = false;
    for (const event of game.drain()) {
      if (event.type === "kindle") lit = game.time;
      if (event.type === "ash") gone = game.time;
    }
    if (lit >= 0 && gone < 0) assert.ok(game.bales.some((bale) => bale.burnt > 0) || game.time - lit < 0.05, "it is seen to burn");
  }
  assert.ok(lit > 0 && lit < 0.7, `alight at ${lit.toFixed(2)}s`);
  assert.ok(Math.abs(gone - lit - BURN) < 0.05, `burned for ${(gone - lit).toFixed(2)}s`);
  assert.equal(game.bales.length, 0);
  game.dispose();
});

test("bakehouse: the first tray gives him two seconds, and takes a bale thrown as he is let go", () => {
  for (const tray of [0, 0.5, 1, 1.5, 2]) {
    const { game } = bakehouse(pilot(bakehousePlan({ tray })));
    assert.equal(game.phase, "home", `thrown at ${tray}s`);
    assert.equal(game.stars, 3, `thrown at ${tray}s`);
  }
  assert.equal(bakehouse(pilot(bakehousePlan({ tray: 2.6 }))).game.phase, "fried");
});

test("bakehouse: nothing in the kettle's fire, and he sits on its lid until the hook comes", () => {
  const { game, events } = bakehouse(pilot(bakehousePlan({ boil: false, grill: false })));
  assert.equal(game.phase, "caught");
  assert.equal(game.kettles[0]!.on, true);
  assert.equal(count(events, "blow"), 0);
  assert.ok(game.time > SEAT_IDLE, "and it is slow to come, as it is to any seat");
});

test("bakehouse: a fire lit before he is on the lid blows it off at nothing", () => {
  const { game, events } = bakehouse(pilot(bakehousePlan({ boil: 2, grill: false })));
  assert.deepEqual(events.flatMap((event) => (event.type === "blow" ? [event.threw] : [])), [false]);
  assert.equal(game.phase, "caught");
});

test("bakehouse: the kettle boils two seconds after its fire is lit, and there are seconds to light it in", () => {
  const { events } = bakehouse(pilot(bakehousePlan()));
  const lit = events[at(events, "kindle")[1]!]!;
  assert.ok(lit.type === "kindle" && lit.kettle);
  for (const boil of [5, 7, 9, 11]) {
    const game = new Game(BAKEHOUSE);
    const hands = pilot(bakehousePlan({ boil }));
    game.start();
    let kindled = -1;
    let blew = -1;
    while (!game.over && game.time < 40) {
      game.step(hands(game));
      for (const event of game.drain()) {
        if (event.type === "kindle" && event.kettle) kindled = game.time;
        if (event.type === "blow") blew = game.time;
      }
    }
    assert.ok(Math.abs(blew - kindled - BOIL) < 0.05, `lit at ${boil}s: boiled in ${(blew - kindled).toFixed(2)}s`);
    assert.equal(game.phase, "home", `lit at ${boil}s`);
    assert.equal(game.stars, 3, `lit at ${boil}s`);
    game.dispose();
  }
});

test("bakehouse: the hob's bale thrown with the kettle's has burned away before he is across the room", () => {
  const { game, events } = bakehouse(pilot(bakehousePlan({ boil: 7, grill: 7 })));
  assert.equal(game.phase, "fried");
  assert.equal(count(events, "ash"), 3);
  assert.equal(count(events, "toast"), 1);
});

test("bakehouse: thrown while he is in the air, or just down, it is there for him", () => {
  // The lid goes at 9.6s; he is down on the hob at 11.3s, and at the tray a second and a half after that.
  for (const grill of [8.9, 9.6, 10.4, 11.2, 12]) {
    const { game } = bakehouse(pilot(bakehousePlan({ boil: 7, grill })));
    assert.equal(game.phase, "home", `thrown at ${grill}s`);
    assert.equal(game.cracks, 0, `thrown at ${grill}s`);
  }
});

// ------------------------------------------------------------------ the pastry

const pastry = (hands: (game: Game) => Input, limit = 40) => run(hands, limit, PASTRY);
const throws = (list: Array<[number, number, number]>): ((game: Game) => Input) =>
  pilot(list.map(([time, x, y]) => ({ when: (game: Game) => game.time >= time, x, y })));

test("pastry: a bale in the last jelly and one on the gold pan get him home whole, with one to spare", () => {
  const { game, events } = pastry(pilot(pastryPlan()));
  assert.equal(game.phase, "home");
  assert.equal(game.cracks, 0);
  assert.equal(game.balesLeft, PASTRY.bales - 2);
  assert.equal(game.stars, 3);
  assert.equal(count(events, "boing"), 2);
  assert.deepEqual(events.flatMap((event) => (event.type === "birds" ? [event.took] : [])), [true]);
  assert.equal(count(events, "drop"), 1);
});

test("pastry: left alone, each jelly throws him to the next and the last throws him in the pan", () => {
  const { game, events } = pastry(() => ({}));
  assert.equal(game.phase, "fried");
  assert.deepEqual(events.flatMap((event) => (event.type === "boing" ? [event.x] : [])), PASTRY.jellies.map((jelly) => jelly.x));
});

test("pastry: a bale sinks into a jelly, and is not there afterwards", () => {
  const { game, events } = pastry(pilot(pastryPlan({ open: false })), 3);
  assert.equal(count(events, "set"), 1);
  assert.equal(game.bales.length, 0);
  assert.deepEqual(game.jellies.map((jelly) => jelly.set), [false, false, true]);
});

test("pastry: stop the first or the second and he only rolls off it on to the next, and so to the pan", () => {
  for (const which of [0, 1]) {
    const { game, events } = pastry(pilot(pastryPlan({ which, open: false })));
    assert.equal(game.phase, "fried", `jelly ${which + 1}`);
    assert.equal(count(events, "boing"), 2, `jelly ${which + 1}`);
  }
});

test("pastry: the wrong jelly costs a bale and not the run", () => {
  const first = PASTRY.jellies[0]!;
  const last = PASTRY.jellies[2]!;
  const pan = PASTRY.pies[0]!.pan;
  const { game } = pastry(throws([[0.5, first.x, first.y + 0.3], [2, last.x, last.y + 0.3], [9, pan.x, pan.y + 0.5]]));
  assert.equal(game.phase, "home");
  assert.equal(game.cracks, 0);
  assert.equal(game.stars, 2);
});

test("pastry: the last jelly can be stopped at any time before he is on it", () => {
  for (const set of [0, 1.5, 3, 4]) {
    const { game } = pastry(pilot(pastryPlan({ set })));
    assert.equal(game.phase, "home", `thrown at ${set}s`);
    assert.equal(game.stars, 3, `thrown at ${set}s`);
  }
});

test("pastry: open the pie before he is on it and the blackbirds go without him", () => {
  for (const open of [1, 4]) {
    const { game, events } = pastry(pilot(pastryPlan({ open })));
    assert.deepEqual(events.flatMap((event) => (event.type === "birds" ? [event.took] : [])), [false], `opened at ${open}s`);
    assert.equal(game.phase, "caught", `opened at ${open}s`);
    assert.equal(game.caged, true, "an open pie is a cage");
    assert.ok(game.time < 6 + CAGE + 1.5, "and the hook is quick about it");
  }
});

test("pastry: he can sit on the crust for seconds before it is opened", () => {
  for (const open of [5.4, 7, 9, 11, 13]) {
    const { game } = pastry(pilot(pastryPlan({ open })));
    assert.equal(game.phase, "home", `opened at ${open}s`);
    assert.equal(game.cracks, 0, `opened at ${open}s`);
  }
  assert.equal(pastry(pilot(pastryPlan({ open: false }))).game.phase, "caught");
});

test("pastry: the blackbirds carry him clear of everything, and set him down over the nest", () => {
  const game = new Game(PASTRY);
  const hands = pilot(pastryPlan());
  game.start();
  let flew = 0;
  let knocked = false;
  while (!game.over && game.time < 40) {
    game.step(hands(game));
    for (const event of game.drain()) if (event.type === "knock") knocked = true;
    if (game.flying) flew += STEP;
  }
  assert.ok(flew > 2 && flew < 3.2, `in the air ${flew.toFixed(2)}s`);
  assert.equal(knocked, false);
  assert.equal(game.phase, "home");
  game.dispose();
});

test("pastry: a jelly that keeps getting him back has had enough the third time", () => {
  // Two bales stood on the pie are a wall the last jelly throws him at, and he comes back off it.
  const down = STOREY * 8;
  const { game, events } = pastry(throws([[0.68, 1.34, 17.45 - down], [1.73, 1.29, 18.02 - down], [4.31, -1.7, 18 - down]]), 60);
  assert.ok(game.over, "it ends");
  assert.ok(events.some((event) => event.type === "set" && event.id === -1));
});

const pantry = (hands: (game: Game) => Input, limit = 40) => run(hands, limit, PANTRY);
const punches = (events: GameEvent[]): string[] => events.flatMap((event) => (event.type === "punch" ? [`${event.what} ${event.glove}`] : []));

test("pantry: a bale in the trap and one in front of the second glove get him to the roost whole, with one to spare", () => {
  const { game, events } = pantry(pilot(pantryPlan()));
  assert.equal(game.phase, "home");
  assert.equal(game.cracks, 0);
  assert.equal(game.balesLeft, PANTRY.bales - 2);
  assert.equal(game.stars, 3);
  assert.deepEqual(punches(events), ["egg 0", "bale 1"]);
  assert.deepEqual(events.flatMap((event) => (event.type === "snap" ? [event.by] : [])), ["bale"]);
});

test("pantry: left alone, the first glove puts him on the ledge and the second puts him on the griddle", () => {
  const { game, events } = pantry(() => ({}));
  assert.deepEqual(punches(events), ["egg 0", "egg 1"]);
  assert.equal(game.phase, "fried");
});

test("pantry: a glove that has thrown its punch is four seconds winding itself back", () => {
  const game = new Game(PANTRY);
  game.start();
  let punched = -1;
  let wound = -1;
  while (!game.over && wound < 0 && game.time < 20) {
    game.step({});
    for (const event of game.drain()) {
      if (event.type === "punch" && event.glove === 0) punched = game.time;
      if (event.type === "wound" && event.glove === 0) wound = game.time;
    }
    if (punched >= 0 && wound < 0) assert.ok(game.gloves[0]!.wound < 1, "and is not ready meanwhile");
  }
  assert.ok(punched > 0, "it punched him");
  assert.ok(Math.abs(wound - punched - WIND) < 0.05, `wound back ${(wound - punched).toFixed(2)}s after`);
  game.dispose();
});

test("pantry: a bale thrown at the second glove as he is let go is no use: it has wound itself back by the time he is there", () => {
  for (const feed of [0, 1, 2]) {
    const { game, events } = pantry(pilot(pantryPlan({ feed })));
    assert.deepEqual(punches(events), ["bale 1", "egg 0", "egg 1"], `thrown at ${feed}s`);
    assert.equal(game.phase, "fried", `thrown at ${feed}s`);
  }
});

test("pantry: there are seconds to feed the second glove in, and not just one moment", () => {
  for (const feed of [4.4, 5.5, 6.5, 7.5]) {
    const { game } = pantry(pilot(pantryPlan({ feed })));
    assert.equal(game.phase, "home", `thrown at ${feed}s`);
    assert.equal(game.cracks, 0, `thrown at ${feed}s`);
  }
});

test("pantry: feed the first glove and he drops past it on to the griddle", () => {
  const { game, events } = pantry(pilot(pantryPlan({ feed: 3.6, which: 0 })));
  assert.deepEqual(punches(events), ["bale 0"]);
  assert.equal(game.phase, "fried");
});

test("pantry: the hen in the nest on the floor is painted wood, and the bar comes over on him", () => {
  const { game, events } = pantry(pilot(pantryPlan({ trap: false })));
  const lured = events.findIndex((event) => event.type === "lure");
  const snapped = events.findIndex((event) => event.type === "snap");
  assert.ok(lured >= 0 && snapped > lured, "he is in it a moment before it goes");
  assert.deepEqual(events.flatMap((event) => (event.type === "snap" ? [event.by] : [])), ["egg"]);
  assert.equal(game.phase, "broken");
  assert.ok(TRAP_BEAT > 0.3 && TRAP_BEAT < 1.5);
});

test("pantry: a bale sets the trap off, is not there afterwards, and the bar is a bridge", () => {
  const { game, events } = pantry(pilot(pantryPlan({ feed: false })), 4);
  assert.deepEqual(events.flatMap((event) => (event.type === "snap" ? [event.by] : [])), ["bale"]);
  assert.equal(game.bales.length, 0);
  assert.equal(game.traps[0]!.by, "bale");
  assert.ok(game.traps[0]!.sprung >= 0);
  game.dispose();
});

test("pantry: there is no way down to the roost but along the floor", () => {
  const pit = PANTRY.pits[0]!;
  const trap = PANTRY.traps[0]!;
  assert.ok(pit.x - pit.w / 2 <= trap.x1 + 0.2, "the griddle reaches the trap");
  assert.ok(pit.x + pit.w / 2 >= PANTRY.nest.x1, "and the wall");
  // Knocked out of the air by a bale on his way to the griddle, he is on the griddle still.
  const down = LARDER.top - PANTRY.top;
  const { game } = pantry(throws([[7.92, 0.29, 21.49 - down], [8.04, -1.23, 16.24 - down]]));
  assert.notEqual(game.phase, "home");
});

/** The yard, with the sky run for so long before he is let go; or, by default, until the plan's moment. */
function yard(hands: (game: Game) => Input, wait: number | "plan" = "plan", limit = 40): { game: Game; events: GameEvent[]; waited: number } {
  const game = new Game(YARD);
  let waited = 0;
  while (wait === "plan" ? !LETS.yard!(game) && waited < 20 : waited < wait - STEP / 2) {
    game.wait();
    waited += STEP;
  }
  game.drain();
  const events: GameEvent[] = [];
  game.start();
  while (!game.over && game.time < limit) {
    game.step(hands(game));
    events.push(...game.drain());
  }
  return { game, events, waited };
}
const pots = (events: GameEvent[], column: number): string[] => events.flatMap((event) => (event.type === "pot" && event.column === column ? [event.hit] : []));
/** When, by the sky's clock, a pot comes down on the shelf in front of him. */
const POT_LANDS = 2.23;

test("yard: let go after a pot, a bale in the gap after its pot and one on the pegs get him home whole", () => {
  const { game, events, waited } = yard(pilot(yardPlan()));
  assert.ok(waited > 1 && waited < 8, `waited ${waited.toFixed(2)}s`);
  assert.equal(game.phase, "home");
  assert.equal(game.cracks, 0);
  assert.equal(game.balesLeft, YARD.bales - 2);
  assert.equal(game.stars, 3);
  assert.ok(pots(events, 2).includes("bale"), "the roof took one for him");
  assert.ok(!events.some((event) => event.type === "pot" && event.hit === "egg"));
});

test("yard: the sky keeps time before he is let go, a pot in each place every four seconds", () => {
  const game = new Game(YARD);
  const landed: number[][] = [[], [], []];
  for (let step = 0; step < Math.round(15 / STEP); step += 1) {
    game.wait();
    for (const event of game.drain()) if (event.type === "pot") landed[event.column]!.push(game.sky);
  }
  assert.equal(game.phase, "ready");
  assert.equal(game.time, 0);
  assert.ok(Math.abs(game.sky - 15) < 0.02);
  landed.forEach((times, column) => {
    assert.ok(times.length >= 3, `place ${column} had ${times.length}`);
    for (let index = 1; index < times.length; index += 1) assert.ok(Math.abs(times[index]! - times[index - 1]! - SKY_EVERY) < 0.02, `place ${column}`);
  });
  assert.ok(Math.abs(landed[0]![0]! - POT_LANDS) < 0.05, `the first is down at ${landed[0]![0]!.toFixed(2)}s`);
  assert.ok(POT_FALL > 3 && POT_FALL < 8, "and they can be seen coming");
  game.dispose();
});

test("yard: in a room with no sky, waiting is nothing", () => {
  const game = new Game(LARDER);
  for (let step = 0; step < 120; step += 1) game.wait();
  assert.equal(game.sky, 0);
  assert.equal(game.drain().length, 0);
  game.dispose();
});

test("yard: with nothing thrown he is in the pan under the gap", () => {
  const { game } = yard(() => ({}));
  assert.equal(game.phase, "fried");
});

test("yard: a bale in the gap before its pot is gone by the time he is there", () => {
  const { game, events } = yard(pilot(yardPlan({ bridge: 0 })));
  assert.equal(pots(events, 1)[0], "bale");
  assert.equal(game.phase, "fried");
});

test("yard: with no roof over the feather bed a pot finds him on it", () => {
  const { game, events } = yard(pilot(yardPlan({ roof: false })));
  assert.ok(pots(events, 2).includes("egg"));
  assert.equal(game.phase, "broken");
});

test("yard: let go at the wrong moment, he meets the pot on the first shelf", () => {
  const { game, events } = yard(pilot(yardPlan()), POT_LANDS + 1.3);
  assert.ok(pots(events, 0).includes("egg"));
  assert.equal(game.phase, "broken");
});

test("yard: there is a second to let him go in, and every four seconds another", () => {
  for (const after of [0.1, 0.4, 0.7, 0.9, 4.4, 8.4]) {
    const { game } = yard(pilot(yardPlan()), POT_LANDS + after);
    assert.equal(game.phase, "home", `let go ${after}s after the pot`);
    assert.equal(game.cracks, 0, `let go ${after}s after the pot`);
  }
});

test("yard: both bales thrown as he is let go get him home at no moment at all", () => {
  for (let wait = 4; wait < 8; wait += 0.1) {
    for (const second of [0, 0.3]) {
      const { game } = yard(pilot(yardPlan({ bridge: 0, roof: second })), wait, 30);
      assert.notEqual(game.phase, "home", `let go at ${wait.toFixed(1)}s, the second bale at ${second}s`);
      game.dispose();
    }
  }
});

/** A run of the granary with the time of each thing that happened in it. */
function granary(hands: (game: Game) => Input, limit = 40): { game: Game; events: Array<GameEvent & { t: number }>; darkest: number } {
  const game = new Game(GRANARY);
  const events: Array<GameEvent & { t: number }> = [];
  let darkest = 0;
  game.start();
  while (!game.over && game.time < limit) {
    game.step(hands(game));
    if (game.dark) darkest += STEP;
    for (const event of game.drain()) events.push({ ...event, t: game.time });
  }
  return { game, events, darkest };
}

test("granary: he knocks the switch as he drops, and the room is dark until he is on the roost", () => {
  const { game, events, darkest } = granary(pilot(granaryPlan()));
  assert.equal(game.phase, "home");
  assert.equal(game.stars, 3);
  assert.equal(game.cracks, 0);
  assert.equal(game.balesLeft, GRANARY.bales - 3);
  assert.equal(count(events, "dark"), 1);
  const out = when(events, "dark");
  assert.ok(out > 0.5 && out < 1.5, `the light goes out at ${out.toFixed(2)}s`);
  assert.ok(Math.abs(darkest - (game.time - out)) < 0.05, "and stays out for the rest of the run");
  assert.equal(game.dark, false, "and is on again when he is home");
});

test("granary: the light is on until he is let go, and nothing in the room moves before that", () => {
  const game = new Game(GRANARY);
  for (let step = 0; step < 300; step += 1) game.wait();
  assert.equal(game.dark, false);
  assert.equal(game.darkFor, -1);
  assert.deepEqual(game.drain(), []);
  game.dispose();
});

test("granary: each of its three places has him without its bale", () => {
  const [loft, , floor] = GRANARY.sockets;
  const gap = granary(pilot(granaryPlan({ gap: false })));
  assert.equal(gap.game.phase, "fried");
  assert.ok(Math.abs(gap.events.find((event) => event.type === "fried")!.x - loft!.x) < 0.1, "the gap in the loft");
  const fan = granary(pilot(granaryPlan({ fan: false })));
  assert.equal(fan.game.phase, "fried");
  assert.ok(fan.events.find((event) => event.type === "fried")!.x < GRANARY.left + 1.4, "behind the floor, at the left wall");
  const hole = granary(pilot(granaryPlan({ hole: false })));
  assert.equal(hole.game.phase, "fried");
  assert.ok(Math.abs(hole.events.find((event) => event.type === "fried")!.x - floor!.x) < 0.1, "the gap in the floor");
});

test("granary: mice have a bale five seconds after it lands in the dark, and one thrown in the light five seconds after the light goes", () => {
  // The first is the one in the gap in the loft, which he is over before it goes.
  const loft = GRANARY.sockets[0]!;
  const moves: Move[] = [
    { when: (game) => game.time > 0.05, x: loft.x, y: loft.seat!.y },
    { when: (game) => game.time > 2, x: 3, y: GRANARY.nest.y0 + 0.4 },
  ];
  const { events } = granary(pilot(moves), 9);
  const out = when(events, "dark");
  const landed = events.filter((event) => event.type === "bale").map((event) => event.t);
  const eaten = events.filter((event) => event.type === "gnawed").map((event) => event.t);
  assert.equal(eaten.length, 2);
  assert.ok(landed[0]! < out, "the first was down before the light went");
  assert.ok(Math.abs(eaten[0]! - out - GNAW) < 0.05, `it went ${(eaten[0]! - out).toFixed(2)}s after`);
  assert.ok(Math.abs(eaten[1]! - landed[1]! - GNAW) < 0.05, `the second went ${(eaten[1]! - landed[1]!).toFixed(2)}s after it landed`);
});

test("granary: a bale in the fan's mouth stops it, until the mice have had the bale", () => {
  const [loft, mouth] = GRANARY.sockets;
  let choked = 0;
  const hands = pilot([
    { when: (game) => game.time > 0.05, x: loft!.x, y: loft!.seat!.y },
    { when: (game) => game.time > 1.5, x: mouth!.x, y: mouth!.seat!.y },
  ]);
  const { game, events } = granary((game) => {
    if (game.fans[0]!.choked) choked += STEP;
    return hands(game);
  }, 8);
  const fan = events.filter((event) => event.type === "fan") as Array<Extract<GameEvent, { type: "fan" }> & { t: number }>;
  assert.deepEqual(fan.map((event) => event.on), [false, true]);
  assert.ok(Math.abs(fan[1]!.t - fan[0]!.t - GNAW) < 0.05);
  assert.ok(Math.abs(choked - GNAW) < 0.1);
  // The one in the gap goes first, and then the one in the fan.
  const gone = events.filter((event) => event.type === "gnawed") as Array<Extract<GameEvent, { type: "gnawed" }>>;
  assert.deepEqual(gone.map((event) => event.fan), [false, true]);
  game.dispose();
});

test("granary: every bale thrown at once, whenever that is, and he is in a pan", () => {
  for (let at = 0; at <= 12; at += 0.25) {
    const { game } = granary(pilot(granaryPlan({ gap: at, fan: at, hole: at })));
    assert.notEqual(game.phase, "home", `all three at ${at}s`);
    game.dispose();
  }
});

test("granary: each bale has more than four seconds to be thrown in, and none of them is at the start", () => {
  const good = (options: Parameters<typeof granaryPlan>[0]): boolean => {
    const { game } = granary(pilot(granaryPlan(options)));
    const home = game.phase === "home";
    game.dispose();
    return home;
  };
  const span = (name: "gap" | "fan" | "hole", from: number, to: number): [number, number] => {
    const times: number[] = [];
    for (let at = from; at <= to; at += 0.25) if (good({ [name]: at })) times.push(at);
    return [times[0] ?? -1, times[times.length - 1] ?? -1];
  };
  // The first can go as he is let go, while the light is still on; the others cannot.
  const gap = span("gap", 0, 6);
  assert.ok(gap[0] === 0 && gap[1] >= 3, `the gap in the loft: ${gap}`);
  const fan = span("fan", 0, 10);
  assert.ok(fan[0] >= 2 && fan[1] - fan[0] >= 4, `the fan: ${fan}`);
  const hole = span("hole", 0, 13);
  assert.ok(hole[0] >= 5 && hole[1] - hole[0] >= 4, `the gap in the floor: ${hole}`);
});

test("granary: thrown too soon, the fan's bale is gone before he drops past it, and the fan has him", () => {
  const { game, events } = granary(pilot(granaryPlan({ fan: 1.5 })));
  assert.equal(game.phase, "fried");
  const eaten = events.find((event) => event.type === "gnawed" && event.fan);
  const fried = events.find((event) => event.type === "fried")!;
  assert.ok(eaten && eaten.t < fried.t);
  assert.ok(fried.x < GRANARY.left + 1.4);
});

/** A run of any room with the time of each thing that happened in it. */
function timed(level: LevelDef, hands: (game: Game) => Input, limit = 40): { game: Game; events: Array<GameEvent & { t: number }> } {
  const game = new Game(level);
  const events: Array<GameEvent & { t: number }> = [];
  game.start();
  while (!game.over && game.time < limit) {
    game.step(hands(game));
    for (const event of game.drain()) events.push({ ...event, t: game.time });
  }
  return { game, events };
}

/** Whether a room is done by these moves. */
function done(level: LevelDef, moves: Move[]): boolean {
  const { game } = timed(level, pilot(moves));
  const home = game.phase === "home";
  game.dispose();
  return home;
}

/** The first and last quarter second at which a plan gets him home, from none to `to`. */
function window(level: LevelDef, plan: (at: number) => Move[], to: number): [number, number] {
  const times: number[] = [];
  for (let at = 0; at <= to; at += 0.25) if (done(level, plan(at))) times.push(at);
  return [times[0] ?? -1, times[times.length - 1] ?? -1];
}

test("breakfast room: toast, wind and a bale in the floor get him home whole, with three stars", () => {
  const { game, events } = timed(BREAKFAST, pilot(breakfastPlan()));
  assert.equal(game.phase, "home");
  assert.equal(game.stars, 3);
  assert.equal(game.cracks, 0);
  assert.equal(game.balesLeft, BREAKFAST.bales - 3);
  const lever = when(events, "lever");
  const pop = events.find((event) => event.type === "pop") as Extract<GameEvent, { type: "pop" }> & { t: number };
  assert.ok(Math.abs(pop.t - lever - POP) < 0.05, `it pops ${(pop.t - lever).toFixed(2)}s after the toast goes in`);
  assert.equal(pop.took, true, "and he goes up with it");
  // The fan is clockwork: one bale is so much wind, and then it stops.
  const fan = events.filter((event) => event.type === "fan") as Array<Extract<GameEvent, { type: "fan" }> & { t: number }>;
  assert.deepEqual(fan.map((event) => event.on), [true, false]);
  assert.ok(fan.every((event) => event.wound));
  assert.ok(Math.abs(fan[1]!.t - fan[0]!.t - FAN_RUN) < 0.05);
  game.dispose();
});

test("breakfast room: nothing in it moves until a bale sets it going", () => {
  const game = new Game(BREAKFAST);
  for (let step = 0; step < 300; step += 1) game.wait();
  assert.deepEqual(game.drain(), []);
  assert.equal(game.fans[0]!.choked, true, "the fan is run down");
  assert.equal(game.toasters[0]!.left, -1, "and the toaster is empty");
  game.dispose();
});

test("breakfast room: each of its three places has him without its bale", () => {
  const rack = BREAKFAST.toasters[0]!;
  // No toast: he is on the wires.
  const toast = timed(BREAKFAST, pilot(breakfastPlan({ toast: false })));
  assert.equal(toast.game.phase, "fried");
  assert.ok(Math.abs(toast.events.find((event) => event.type === "fried")!.x - rack.x) < 0.5);
  assert.equal(count(toast.events, "pop"), 0);
  // No wind: he goes up, and comes down where he went up from, with the toast gone.
  const fan = timed(BREAKFAST, pilot(breakfastPlan({ fan: false })));
  assert.equal(fan.game.phase, "fried");
  assert.equal(count(fan.events, "pop"), 1);
  assert.ok(Math.abs(fan.events.find((event) => event.type === "fried")!.x - rack.x) < 0.5);
  // No bale in the floor.
  const gap = timed(BREAKFAST, pilot(breakfastPlan({ gap: false })));
  assert.equal(gap.game.phase, "fried");
  assert.ok(Math.abs(gap.events.find((event) => event.type === "fried")!.x - BREAKFAST.sockets[2]!.x) < 0.2);
  for (const each of [toast, fan, gap]) each.game.dispose();
});

test("breakfast room: every bale thrown at once, or the toast and the wind together, and he is fried", () => {
  for (let at = 0; at <= 12; at += 0.25) {
    assert.ok(!done(BREAKFAST, breakfastPlan({ toast: at, fan: at, gap: at })), `all three at ${at}s`);
    assert.ok(!done(BREAKFAST, breakfastPlan({ toast: at, fan: at })), `toast and wind at ${at}s`);
  }
});

test("breakfast room: the toast and the wind each have more than two seconds to be thrown in, and neither is at the start", () => {
  const toast = window(BREAKFAST, (at) => breakfastPlan({ toast: at }), 10);
  assert.ok(toast[0] >= 1.5 && toast[1] - toast[0] >= 2.25, `the toast: ${toast}`);
  const fan = window(BREAKFAST, (at) => breakfastPlan({ fan: at }), 10);
  assert.ok(fan[0] >= 3.5 && fan[1] - fan[0] >= 2.25, `the wind: ${fan}`);
  const gap = window(BREAKFAST, (at) => breakfastPlan({ gap: at }), 13);
  assert.ok(gap[0] === 0 && gap[1] >= 9, `the gap in the floor: ${gap}`);
});

test("gun room: the ball, a bale to be fired into, the match again and a bale in the floor get him home with three stars", () => {
  const { game, events } = timed(GUNROOM, pilot(gunroomPlan()));
  assert.equal(game.phase, "home");
  assert.equal(game.stars, 3);
  assert.equal(game.cracks, 0);
  // Two bales to start with and three in the crate: four thrown, one left.
  assert.equal(game.balesLeft, GUNROOM.bales + GUNROOM.crates[0]!.bales - 4);
  const shots = events.filter((event) => event.type === "shot") as Array<Extract<GameEvent, { type: "shot" }> & { t: number }>;
  assert.deepEqual(shots.map((shot) => shot.what), ["ball", "egg"]);
  const crate = events.find((event) => event.type === "crate") as Extract<GameEvent, { type: "crate" }> & { t: number };
  assert.equal(crate.bales, 3);
  assert.equal(game.balesHad, GUNROOM.bales + 3);
  assert.ok(crate.t > shots[0]!.t && crate.t - shots[0]!.t < 0.3, "the ball is through the crate at once");
  assert.equal(count(events, "burst"), 1, "and the bale on the far wall takes him");
  game.dispose();
});

test("gun room: the crate hangs and the ball stays in until a bale is on the pan", () => {
  const game = new Game(GUNROOM);
  for (let step = 0; step < 300; step += 1) game.wait();
  assert.deepEqual(game.drain(), []);
  assert.equal(game.cannons[0]!.ball, true);
  assert.equal(game.crates[0]!.whole, true);
  assert.equal(game.balesLeft, GUNROOM.bales);
  game.dispose();
});

test("gun room: each of its four bales is wanted", () => {
  // No ball fired: the way into the barrel is there, but two bales are not enough for the rest.
  const ball = timed(GUNROOM, pilot(gunroomPlan({ ball: false })));
  assert.notEqual(ball.game.phase, "home");
  // Nothing on the far wall: it is a wall.
  const butt = timed(GUNROOM, pilot(gunroomPlan({ butt: false })));
  assert.equal(butt.game.phase, "broken");
  assert.ok(butt.events.find((event) => event.type === "broken")!.x > GUNROOM.right - 1);
  // Never fired: he lies in the barrel until the hook has him.
  const fire = timed(GUNROOM, pilot(gunroomPlan({ fire: false })));
  assert.equal(fire.game.phase, "caught");
  // No bale in the floor.
  const gap = timed(GUNROOM, pilot(gunroomPlan({ gap: false })));
  assert.equal(gap.game.phase, "fried");
  for (const each of [ball, butt, fire, gap]) each.game.dispose();
});

test("gun room: the ball is the end of him if he is in front of it, and goes through a bale", () => {
  // He is in the barrel by six seconds: the ball takes him with it.
  const late = timed(GUNROOM, pilot(gunroomPlan({ ball: 6 })));
  assert.equal(late.game.phase, "broken");
  assert.deepEqual(late.events.filter((event) => event.type === "shot").map((event) => (event as Extract<GameEvent, { type: "shot" }>).what), ["ball"]);
  // A bale on the far wall before the ball is fired is holed, and is no use to him.
  const soon = timed(GUNROOM, pilot(gunroomPlan({ butt: 0, ball: 0.5 })));
  assert.equal(count(soon.events, "holed"), 1);
  assert.equal(soon.game.phase, "broken");
  for (const each of [late, soon]) each.game.dispose();
});

test("gun room: every bale thrown at once never does it, and each has seconds to be thrown in", () => {
  for (let at = 0; at <= 14; at += 0.25) assert.ok(!done(GUNROOM, gunroomPlan({ ball: at, butt: at, fire: at, gap: at })), `all four at ${at}s`);
  const ball = window(GUNROOM, (at) => gunroomPlan({ ball: at }), 10);
  assert.ok(ball[0] === 0 && ball[1] >= 4, `the ball: ${ball}`);
  const butt = window(GUNROOM, (at) => gunroomPlan({ butt: at }), 12);
  assert.ok(butt[0] >= 0.75 && butt[1] - butt[0] >= 6, `the far wall: ${butt}`);
  const fire = window(GUNROOM, (at) => gunroomPlan({ fire: at }), 15);
  assert.ok(fire[0] >= 4.5 && fire[1] - fire[0] >= 6, `the match: ${fire}`);
});

/** A go at the stillroom in which each bale is thrown at its own moment, whatever has become of the others. */
function still(options: Parameters<typeof stillroomPlan>[0] = {}, limit = 40): { game: Game; events: Array<GameEvent & { t: number }> } {
  return timed(STILLROOM, inAnyOrder(stillroomPlan(options)), limit);
}
function stillDone(options: Parameters<typeof stillroomPlan>[0]): boolean {
  const { game } = still(options);
  const home = game.phase === "home";
  game.dispose();
  return home;
}
/** The first and last quarter second at which a bale of the stillroom's plan can be thrown and he still gets home. */
function stillWindow(plan: (at: number) => Parameters<typeof stillroomPlan>[0], to: number): [number, number] {
  const times: number[] = [];
  for (let at = 0; at <= to; at += 0.25) if (stillDone(plan(at))) times.push(at);
  return [times[0] ?? -1, times[times.length - 1] ?? -1];
}

test("stillroom: a bale on the tinderbox, three stuck to the wall as a stair and one in the cupboard get him home with three stars", () => {
  for (const hands of [pilot, inAnyOrder]) {
    const { game, events } = timed(STILLROOM, hands(stillroomPlan()));
    assert.equal(game.phase, "home");
    assert.equal(game.stars, 3);
    assert.equal(game.cracks, 0);
    assert.equal(STILLROOM.bales, 6);
    assert.equal(game.balesLeft, STILLROOM.bales - 5);
    assert.equal(count(events, "stuck"), 3);
    assert.equal(count(events, "fuse"), 1);
    assert.equal(count(events, "bang"), 1);
    assert.equal(count(events, "shaken"), 0);
    // The last stair went on after the bang, which would have had it off again.
    assert.ok(events.filter((event) => event.type === "stuck")[2]!.t > when(events, "bang"));
    game.dispose();
  }
});

test("stillroom: the treacle waits for him to be let go, and a bale sticks only where it has run", () => {
  const wall = STILLROOM.treacles[0]!;
  const game = new Game(STILLROOM);
  for (let step = 0; step < 300; step += 1) game.wait();
  assert.equal(game.treacles[0]!.front, wall.y1, "it has not started");
  game.dispose();
  // All three stairs as he is let go: the wall is dry, they fall, and so does he.
  const dry = still({ stairs: [0, 0, 0], fuse: false });
  assert.equal(count(dry.events, "stuck"), 0);
  assert.equal(dry.game.phase, "fried");
  // A stuck bale stays where it was put, leaning toward the cupboard.
  const wet = still({ cushion: false }, 5);
  const at = tile(2, 0);
  const stair = wet.game.bales.find((bale) => bale.stuck && Math.abs(bale.x - at.x) < 0.01)!;
  assert.ok(Math.abs(stair.y - at.y) < 0.01);
  assert.ok(stair.turn < -0.2, "its right end is the low one");
  for (const each of [dry, wet]) each.game.dispose();
});

test("stillroom: with no bales, or without any one of the stairs, he is in the jam", () => {
  const none = timed(STILLROOM, pilot([]));
  assert.equal(none.game.phase, "fried");
  none.game.dispose();
  for (let index = 0; index < 3; index += 1) {
    const stairs: Array<boolean | number> = [true, true, true];
    stairs[index] = false;
    assert.ok(!stillDone({ stairs }), `without stair ${index + 1}`);
  }
});

test("stillroom: one bale stuck to the wall is never enough, wherever it is", () => {
  const wall = STILLROOM.treacles[0]!;
  for (let col = 0; col < wall.cols; col += 1) {
    for (let row = 0; row < wall.rows; row += 1) {
      assert.ok(!stillDone({ tiles: [[col, row]] }), `only ${col},${row}`);
    }
  }
});

test("stillroom: without the bale in the cupboard he is home with a crack", () => {
  const { game } = still({ cushion: false });
  assert.equal(game.phase, "home");
  assert.equal(game.cracks, 1);
  assert.equal(game.stars, 2);
  assert.ok(CUSHION.x > STILLROOM.treacles[0]!.x1, "the cupboard is not treacled");
  game.dispose();
});

test("stillroom: every bale thrown at once never does it; each stair has long to be thrown in, and the first two before he is off the stub", () => {
  for (let at = 0; at <= 10; at += 0.25) assert.ok(!stillDone({ stairs: [at, at, at], cushion: at, fuse: at }), `all five at ${at}s`);
  let last = 0;
  for (let index = 0; index < 3; index += 1) {
    const span = stillWindow((at) => {
      const stairs: Array<boolean | number> = [true, true, true];
      stairs[index] = at;
      return { stairs };
    }, 9);
    assert.ok(span[0] > 0 && span[1] - span[0] >= 2.75, `stair ${index + 1}: ${span}`);
    assert.ok(span[0] > last, "each is later than the one before");
    // He is off the stub three and a half seconds after he is let go.
    if (index < 2) assert.ok(span[0] <= 2, `stair ${index + 1} can be down before he is: ${span}`);
    last = span[0];
  }
});

test("stillroom: the treacle runs to the kerb of the jam pan, and a stair can end on the bottom row of tiles", () => {
  const wall = STILLROOM.treacles[0]!;
  assert.equal(wall.rows, 7);
  const low = still({ tiles: [[1, 1], [2, 3], [4, 6]] });
  assert.equal(low.game.phase, "home");
  assert.equal(low.game.cracks, 0);
  const last = tile(4, 6);
  assert.ok(low.game.bales.some((bale) => bale.stuck && Math.abs(bale.x - last.x) < 0.01 && Math.abs(bale.y - last.y) < 0.01), "the last stair is on the bottom row");
  // It is all down in under six seconds, where it took seven to run a row less.
  assert.ok(wall.after + (wall.y1 - wall.y0) / wall.run < 6);
  low.game.dispose();
});

test("stillroom: with the keg not lit, the plank is in his way and he sits on it until the hook comes", () => {
  const keg = STILLROOM.kegs[0]!;
  const { game, events } = still({ fuse: false });
  assert.equal(game.phase, "caught");
  assert.equal(count(events, "bang"), 0);
  assert.deepEqual(game.kegs.map((each) => [each.lit, each.gone]), [[-1, false]]);
  // On the plank, over the way down, against the wall.
  assert.ok(game.egg.x > keg.plank.x0 && game.egg.y > keg.plank.y1 && game.egg.y < keg.plank.y0 + 1.2, `${game.egg.x}, ${game.egg.y}`);
  game.dispose();
});

test("stillroom: a bale on the tinderbox is gone with the spark, the fuse burns three seconds, and the bang takes the plank", () => {
  const keg = STILLROOM.kegs[0]!;
  const fresh = new Game(STILLROOM);
  // A tap at the keg is a tap at its tinderbox, until the fuse is lit.
  const seat = fresh.aim(keg.pan.x, keg.pan.y + 0.3);
  assert.deepEqual(fresh.aim(keg.x, keg.y), seat);
  assert.ok(Math.abs(seat.x - keg.pan.x) < 0.01 && seat.y > keg.pan.y);
  fresh.dispose();
  const { game, events } = still({ stairs: [false, false, false], cushion: false }, 6);
  const lit = when(events, "fuse");
  const bang = when(events, "bang");
  assert.ok(Math.abs(bang - lit - FUSE) < 0.05, `the bang is ${(bang - lit).toFixed(2)}s after the spark`);
  assert.equal(game.bales.length, 0, "the bale that struck it is gone");
  assert.equal(game.balesLeft, STILLROOM.bales - 1);
  assert.equal(game.kegs[0]!.gone, true);
  // Once it is lit, a tap there is a tap like any other.
  assert.notDeepEqual(game.aim(keg.x, keg.y), seat);
  game.dispose();
});

test("stillroom: the bang shakes off a bale stuck near it and leaves one that is not; so the last stair waits for it", () => {
  const keg = STILLROOM.kegs[0]!;
  const far = (col: number, row: number): number => Math.hypot(tile(col, row).x - keg.x, tile(col, row).y - keg.y);
  assert.ok(far(4, 4) < KEG_SHAKE && far(3, 2) > KEG_SHAKE && far(2, 0) > KEG_SHAKE);
  // The whole stair laid as soon as it can be, and the keg lit late: the bang has the last stair off before he is on it.
  const { game, events } = still({ stairs: [true, true, 3.6], cushion: 4.6, fuse: 2 });
  assert.equal(count(events, "stuck"), 3);
  assert.equal(count(events, "shaken"), 1);
  assert.equal(when(events, "shaken"), when(events, "bang"));
  assert.equal(game.bales.filter((bale) => bale.stuck).length, 2);
  assert.equal(game.phase, "fried");
  game.dispose();
});

test("stillroom: the keg can be lit at any time in the first three seconds and more, and it is the end of him if he is on it", () => {
  const span = stillWindow((at) => ({ fuse: at }), 8);
  assert.ok(span[0] === 0 && span[1] >= 3.25, `the fuse: ${span}`);
  // Lit so late that he is on the plank when it goes off.
  const { game, events } = still({ stairs: [true, true, 3.6], cushion: 4.6, fuse: 8 });
  const bang = events.find((event) => event.type === "bang") as Extract<GameEvent, { type: "bang" }>;
  assert.equal(bang.near, true);
  assert.equal(game.phase, "broken");
  game.dispose();
});

test("the house is fifteen rooms, each under the last, and only the bottom one is home", () => {
  assert.equal(LEVELS.length, 15);
  LEVELS.forEach((level, index) => {
    assert.equal(level.top, LARDER.top - STOREY * index, level.name);
    assert.equal(level.ends, index === LEVELS.length - 1 ? "nest" : "roost", level.name);
    assert.ok(PLANS[level.key], `${level.name} has a plan`);
  });
});

test("every room is done by its plan, whole and with straw to spare", () => {
  for (const level of LEVELS) {
    const { game } = run(pilot(PLANS[level.key]!()), 60, level);
    assert.equal(game.phase, "home", level.name);
    assert.equal(game.stars, 3, level.name);
  }
});

// ------------------------------------------------------------------ the Great Egg Run

/** A room of the Great Egg Run played by its plan, with what he came into it with. With `tip`, a bale goes on every pail first. */
function oneEgg(key: string, carry: Carry, tip = false, plan?: Move[]): { game: Game; events: GameEvent[] } {
  const level = RUN_LEVELS.find((each) => each.key === key)!;
  const game = new Game(level, carry);
  const events: GameEvent[] = [];
  const moment = LETS[key];
  for (let step = 0; moment && !moment(game) && step < 1200; step += 1) game.wait();
  game.drain();
  game.start();
  const moves = plan ?? PLANS[key]!();
  const hands = pilot(tip ? tipping(level, moves) : moves);
  while (!game.over && game.time < 60) {
    game.step(hands(game));
    events.push(...game.drain());
  }
  return { game, events };
}
const NEW_EGG: Carry = { cracks: 0, bales: RUN_STOCK, gilt: false };

test("egg run: the rooms are the same rooms, and a few have one thing more in them", () => {
  assert.equal(RUN_LEVELS.length, LEVELS.length);
  let extras = 0;
  RUN_LEVELS.forEach((level, index) => {
    const plain = LEVELS[index]!;
    const { crates, pails, sockets, blocks, ...rest } = level;
    const { crates: plainCrates, pails: plainPails, sockets: plainSockets, blocks: plainBlocks, ...plainRest } = plain;
    assert.deepEqual(rest, plainRest, `${level.name}: nothing in it is moved or changed`);
    assert.deepEqual(blocks, plainBlocks, `${level.name}: not a shelf of it`);
    assert.equal(plainPails.length, 0, `${plain.name}: pails are only for one egg`);
    assert.ok(plainCrates.every((crate) => !crate.wicker), `${plain.name}: so are hampers`);
    const more = crates.length - plainCrates.length + pails.length;
    assert.ok(more <= 1, `${level.name}: one thing more at most`);
    assert.equal(sockets.length - plainSockets.length, pails.length, `${level.name}: and a place to tap for each pail`);
    extras += more;
  });
  assert.equal(extras, 7, "three hampers, two sieves and two pails of limewash");
});

test("egg run: with nothing put on a pail, every room goes exactly as it does in the ordinary house", () => {
  for (const level of LEVELS) {
    const plain = run(pilot(PLANS[level.key]!()), 60, level).game;
    const one = oneEgg(level.key, NEW_EGG).game;
    assert.equal(one.phase, "home", level.name);
    assert.equal(one.time, plain.time, `${level.name}: to the step`);
    assert.equal(one.egg.x, plain.egg.x, level.name);
    assert.equal(one.cracks, 0, level.name);
  }
});

test("egg run: he comes into a room with the cracks and the straw he left the last one with", () => {
  const level = RUN_LEVELS[0]!;
  const game = new Game(level, { cracks: 1, bales: 3, gilt: true });
  assert.equal(game.carried, true);
  assert.equal(game.cracks, 1);
  assert.equal(game.gilt, true);
  assert.equal(game.balesLeft, 3, "whatever the room would have given him");
  assert.equal(game.balesHad, 3);
  assert.equal(new Game(LARDER).carried, false);
  game.dispose();
});

test("egg run: bales still whole at the roost go down with him; a burst one does not", () => {
  const { game, events } = oneEgg("larder", NEW_EGG);
  assert.equal(RUN_STOCK - game.balesLeft, 4);
  assert.equal(count(events, "burst"), 1, "he lands on one and bursts it");
  assert.equal(count(events, "fetch"), 1, "and the cat has had one");
  assert.equal(game.salvage, 2);
  assert.equal(game.salvage, game.bales.length);
  assert.deepEqual(game.carry, { cracks: 0, bales: RUN_STOCK - 2, gilt: false });
});

test("egg run: a knock that would be a first crack in the ordinary house is the end of an egg that came in with two", () => {
  const plan = (): Move[] => stillroomPlan({ cushion: false });
  assert.equal(oneEgg("stillroom", NEW_EGG, false, plan()).game.cracks, 1);
  assert.equal(oneEgg("stillroom", { cracks: 1, bales: 9, gilt: false }, false, plan()).game.cracks, 2);
  assert.equal(oneEgg("stillroom", { cracks: 2, bales: 9, gilt: false }, false, plan()).game.phase, "broken");
});

test("egg run: gilt takes one knock, of any size, and is gone", () => {
  const plan = (): Move[] => stillroomPlan({ cushion: false });
  const { game, events } = oneEgg("stillroom", { cracks: 2, bales: 9, gilt: true }, false, plan());
  assert.equal(game.phase, "home");
  assert.equal(game.cracks, 2);
  assert.equal(game.gilt, false);
  assert.equal(count(events, "flake"), 1);
  assert.equal(count(events, "crack"), 0);
  // A great fall is still only one knock to it.
  const fall = oneEgg("larder", { cracks: 0, bales: 9, gilt: true }, false, []);
  assert.equal(count(fall.events, "flake"), 1);
  assert.equal(fall.game.gilt, false);
});

test("egg run: a hamper is in his way in three rooms, he goes through it without feeling it, and the straw in it is the player's", () => {
  for (const key of ["scullery", "bakehouse", "breakfast"]) {
    const { game, events } = oneEgg(key, { cracks: 0, bales: 6, gilt: false });
    const opened = events.flatMap((event) => (event.type === "crate" ? [event] : []));
    assert.equal(opened.length, 1, key);
    assert.equal(opened[0]!.by, "egg", key);
    assert.equal(game.balesHad, 9, key);
    assert.equal(game.crates.filter((crate) => crate.def.wicker)[0]!.whole, false, key);
    assert.equal(game.phase, "home", key);
  }
  // The gun room's crate is deal boards, and still wants a cannon ball.
  assert.ok(RUN_LEVELS.find((level) => level.key === "gunroom")!.crates.every((crate) => !crate.wicker));
});

test("egg run: a bale on the gilder's sieve gilds him as he goes under it, and that bale is spent", () => {
  for (const key of ["mill", "pantry"]) {
    const plain = oneEgg(key, NEW_EGG);
    const { game, events } = oneEgg(key, NEW_EGG, true);
    assert.equal(game.phase, "home", key);
    assert.equal(game.time, plain.game.time, `${key}: it is out of his way`);
    assert.equal(count(events, "tip"), 1, key);
    assert.equal(count(events, "gilt"), 1, key);
    assert.equal(game.gilt, true, key);
    assert.equal(game.pails[0]!.done, true, key);
    assert.equal(game.carry.bales, plain.game.carry.bales - 1, `${key}: one bale is what it costs`);
    assert.equal(plain.game.gilt, false, key);
    // He is gilded already: the leaf falls on him and nothing comes of it.
    const again = oneEgg(key, { cracks: 0, bales: RUN_STOCK, gilt: true }, true);
    assert.equal(count(again.events, "gilt"), 0, key);
    assert.equal(again.game.pails[0]!.done, false, key);
  }
});

test("egg run: a bale on the pail of limewash mends one crack as he goes under it; with no crack it mends nothing", () => {
  for (const key of ["cistern", "granary"]) {
    const { game, events } = oneEgg(key, { cracks: 2, bales: RUN_STOCK, gilt: false }, true);
    assert.equal(game.phase, "home", key);
    assert.equal(count(events, "mend"), 1, key);
    assert.equal(game.cracks, 1, `${key}: one, and once`);
    assert.equal(oneEgg(key, { cracks: 2, bales: RUN_STOCK, gilt: false }).game.cracks, 2, `${key}: not without the bale`);
    const whole = oneEgg(key, NEW_EGG, true);
    assert.equal(count(whole.events, "mend"), 0, key);
    assert.equal(whole.game.cracks, 0, key);
  }
});

test("egg run: the whole house can be done on the cart he starts with, with a bale for every pail and some over", () => {
  for (const tip of [false, true]) {
    let carry = NEW_EGG;
    let least = RUN_STOCK;
    let made = 0;
    let eggs = RUN_EGGS;
    for (const level of RUN_LEVELS) {
      const top = toppedUp(carry, level);
      made += top.bales - carry.bales;
      const { game, events } = oneEgg(level.key, top, tip);
      assert.equal(game.phase, "home", `${level.name}${tip ? ", tipping" : ""}`);
      assert.equal(count(events, "empty"), 0, level.name);
      least = Math.min(least, game.balesLeft);
      // The hen keeps the gold of an egg that gets to her gilded, and it is an egg more.
      const nest = roosted(game.carry);
      eggs += nest.eggs;
      carry = nest.carry;
    }
    // Both sieves can be had, and kept as far as the roost: two eggs more than he set out with.
    assert.equal(eggs, RUN_EGGS + (tip ? 2 : 0));
    assert.equal(carry.cracks, 0);
    assert.equal(made, 0, "and the hens never have to make the cart up");
    // Played without a fault the house wants fourteen bales more than its three hampers give
    // back, and four more for the four pails.
    assert.equal(RUN_STOCK - least, tip ? 18 : 14);
    assert.ok(least >= 2 && least <= 9, `some over, and not so much that straw is no worry: ${least}`);
    // What is saved at the bottom is the cart as it stands there.
    assert.equal(runScore(RUN_LEVELS.length, RUN_EGGS, carry.bales), 15 * RUN_POINTS.room + RUN_EGGS * RUN_POINTS.egg + carry.bales * RUN_POINTS.bale);
  }
});

test("egg run: the cart is never emptier at the top of a room than the room's own stack, and every room can be done on that", () => {
  for (const level of RUN_LEVELS) {
    const top = toppedUp({ cracks: 2, bales: 0, gilt: true }, level);
    assert.deepEqual(top, { cracks: 2, bales: level.bales, gilt: true }, level.name);
    assert.equal(toppedUp({ cracks: 0, bales: 30, gilt: false }, level).bales, 30, `${level.name}: a full cart is left alone`);
    assert.equal(oneEgg(level.key, toppedUp({ cracks: 0, bales: 0, gilt: false }, level)).game.phase, "home", level.name);
  }
});

test("egg run: an egg that gets to the roost gilded is an egg more, and the hen keeps the gold", () => {
  assert.deepEqual(roosted({ cracks: 1, bales: 7, gilt: true }), { carry: { cracks: 1, bales: 7, gilt: false }, eggs: 1 });
  assert.deepEqual(roosted({ cracks: 1, bales: 7, gilt: false }), { carry: { cracks: 1, bales: 7, gilt: false }, eggs: 0 });
  // Gilt that has taken a knock on the way is gone, and earns nothing.
  const { game, events } = oneEgg("mill", { cracks: 0, bales: 9, gilt: false }, true);
  assert.equal(game.phase, "home");
  assert.equal(roosted(game.carry).eggs, count(events, "flake") === 0 ? 1 : 0);
  assert.equal(count(events, "gilt"), 1);
  // More eggs than he set out with are scored like any others.
  assert.equal(runScore(15, RUN_EGGS + 2, 0), 15 * RUN_POINTS.room + (RUN_EGGS + 2) * RUN_POINTS.egg);
});

test("sharing: what is shared is a link alone, and a challenge's link is a page with the score in its name", () => {
  const base = "https://example.org/game/";
  assert.equal(shareUrl(base), base);
  assert.equal(shareUrl(base, 3325), "https://example.org/game/beat/3325/");
  assert.equal(beatTitle(3325), "Beat 3,325 on the Great Egg Run");
  // And the game knows the score again from the page it is opened as.
  assert.equal(beatFrom("/game/beat/3325/"), 3325);
  assert.equal(beatFrom("/game/beat/3325"), 3325);
  assert.equal(beatFrom("/game/"), null);
  assert.equal(beatFrom("/game/beat/"), null);
  // A score no run ends on has no page, and goes on the end of the game's own address.
  assert.equal(beatPage(3310), null);
  assert.equal(beatPage(0), null);
  assert.equal(shareUrl(base, 3310), "https://example.org/game/?beat=3310");
  assert.equal(shareUrl(base, BEAT.top + BEAT.step), `https://example.org/game/?beat=${BEAT.top + BEAT.step}`);
});

test("sharing: there is a page for every score a run can end on", () => {
  // Everything a run is paid in is a whole number of bales' worth.
  for (const points of Object.values(RUN_POINTS)) assert.equal(points % BEAT.step, 0);
  // The most a run could ever score: every room, an egg more gilded home from each, and more straw than a cart ever held.
  const most = runScore(LEVELS.length, RUN_EGGS + LEVELS.length, RUN_STOCK * 2);
  assert.ok(most <= BEAT.top, `${most} is over the top page`);
  assert.equal(beatPage(runScore(15, 15, 6)), "beat/3150/");
  assert.equal(beatPage(100), "beat/100/");
});

test("egg run: the next egg is whole and ungilded, and has the cart as it was at the top of the room", () => {
  assert.deepEqual(nextEgg({ cracks: 2, bales: 7, gilt: true }), { cracks: 0, bales: 7, gilt: false });
  // Straw thrown by the egg that was lost is not lost with it.
  const top = toppedUp({ cracks: 0, bales: 9, gilt: false }, RUN_LEVELS[0]!);
  const lost = oneEgg("larder", top, false, larderPlan(GOOD_DROP, true, false));
  assert.equal(lost.game.phase, "broken");
  assert.ok(lost.game.balesLeft < 9);
  assert.equal(nextEgg(top).bales, 9);
});

test("egg run: a room got through is a hundred; eggs and straw are counted only at the bottom of the house", () => {
  assert.equal(runScore(0, 0, 0), 0);
  assert.equal(runScore(7, 0, 0), 700);
  assert.equal(runScore(7, 5, 9), 700, "nothing is saved until he is home");
  assert.equal(runScore(15, 1, 0), 1600);
  assert.equal(runScore(15, 15, 6), 3150);
  // Every house got through beats every one that was not; and an egg is worth four bales.
  assert.ok(runScore(15, 1, 0) > runScore(14, 15, 99));
  assert.equal(RUN_POINTS.egg, 4 * RUN_POINTS.bale);
});
