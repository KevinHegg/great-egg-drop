import assert from "node:assert/strict";
import { before, test } from "node:test";
import { LEVELS, loadPhysics } from "../src/sim/kitchen";
import { ROOM, play, type Tap } from "../src/sim/referee";
import { TOWERS, TOWER_DOORS } from "../src/sim/towers";

before(async () => {
  await loadPhysics();
});

/** The intended way through each room of the Dart Gun Tower: throws as `[seconds, x, y]`, with heights as if the room stood at the top. */
const ANSWERS: Record<string, Array<[number, number, number]>> = {
  // A bale on the bracket, and then one on the gun's pan.
  "toy-pop": [
    [1, 2, 21],
    [5, -3.2, 18.2],
  ],
  // The gun twice: before he is off the shelf, and when he is in front of it.
  "toy-balloon": [
    [3, -3.2, 18.2],
    [14, -3.2, 18.2],
  ],
  // The bracket, the first gun, and the second.
  "toy-parcel": [
    [1, 2.05, 19.5],
    [5, -3.2, 20.6],
    [7.2, 2.9, 16],
  ],
  // The top gun, once, as he comes to the end of the straw.
  "toy-after": [[4.5, 3.2, 25.7]],
  // The gun through the balloon; the left-hand gun, to knock the bale out from under him; and the right-hand one, home.
  "toy-chair": [
    [2.5, -3.2, 26.6],
    [5.5, -3.2, 19.1],
    [8, 3.2, 25.1],
  ],
  // The bracket, the top gun, and the gun beside the cup.
  "toy-party": [
    [1, -3.2, 22.2],
    [4.5, 3.2, 25.7],
    [8.5, -3.2, 19],
  ],
};

const tower = TOWERS.darts!;
const room = (key: string) => {
  const level = tower.levels.find((each) => each.key === key)!;
  return { level, down: tower.levels[0]!.top - level.top };
};
const taps = (key: string, down: number, skip = -1): Tap[] => ANSWERS[key]!.filter((_, index) => index !== skip).map(([at, x, y]) => ({ at, x, y: y - down, what: "bale" }));
const count = (did: string, what: string): number => did.split(" ").filter((each) => each === what).length;

test("the Dart Gun Tower is six rooms under the kitchen's own law, each with a dart gun in it, and the kitchen has none", () => {
  assert.equal(tower.levels.length, 6);
  assert.equal(tower.run.eggs, 6);
  assert.deepEqual(TOWER_DOORS.map((each) => each.key), ["darts", "windy"]);
  const kitchen = new Set(LEVELS.map((level) => level.key));
  for (const level of tower.levels) {
    assert.equal(level.gravity, undefined, `${level.name} falls as hard as the kitchen`);
    assert.ok((level.darts ?? []).length > 0, `${level.name} has a dart gun`);
    assert.ok(!kitchen.has(level.key), `${level.key} is not a kitchen room`);
    assert.ok(level.words, `${level.name} brings its own words`);
    assert.ok(ANSWERS[level.key], `${level.name} has an answer here`);
    assert.ok(level.bales <= tower.run.stock, `${level.name} can be stocked from the run's cart`);
  }
  for (const level of LEVELS) assert.ok(!level.darts && !level.balloons, `${level.name} has no dart gun and no balloon`);
});

test("a dart goes on to the wall with him unless straw stops it: in the Popgun that is a pan, or the roost", () => {
  const { level, down } = room("toy-pop");
  const fired = play(level, [{ at: 5, x: -3.2, y: 18.2 - down, what: "bale" }], true);
  assert.equal(fired.phase, "fried");
  assert.equal(count(fired.did, "ride"), 1);
  assert.equal(count(fired.did, "balloon"), 2, "and it pops what is in its way");
});

test("one dart lets go of both bales in the Balloon Seller, and they are his bridges", () => {
  const { level, down } = room("toy-balloon");
  const early = play(level, [{ at: 3, x: -3.2, y: 18.2 - down, what: "bale" }], true);
  assert.equal(early.phase, "caught", "he gets as far as the gun, and waits there");
  assert.equal(count(early.did, "ride"), 0);
  assert.equal(play(level, [], true).phase, "fried");
});

test("in One Thing After Another one bale fires both guns", () => {
  const { level, down } = room("toy-after");
  const outcome = play(level, taps("toy-after", down), true);
  assert.equal(count(outcome.did, "dart"), 2);
  assert.equal(outcome.balesLeft, 1);
  const soon = play(level, [{ at: 1.5, x: 3.2, y: 25.7 - down, what: "bale" }], true);
  assert.equal(soon.phase, "fried", "fired before he is at the end of the straw, the second dart goes without him");
});

test("in the High Chair the hook waits while he is on the balloon, and he lands on the bale that lies across the cup", () => {
  const { level, down } = room("toy-chair");
  assert.equal(level.laid?.length, 1, "one bale is lying in the room already");
  const alone = play(level, [], true);
  assert.equal(alone.phase, "caught");
  assert.ok(alone.time > 8, `the hook took ${alone.time.toFixed(1)} s`);
  // Popped and left on the bale, he is out of both guns' reach and the hook has him there: with the bale not burst.
  const sat = play(level, [{ at: 2.5, x: -3.2, y: 26.6 - down, what: "bale" }], true);
  assert.equal(sat.phase, "caught");
  assert.equal(sat.cracks, 0);
  assert.equal(count(sat.did, "burst"), 0, "the bale under him is not burst");
  // Nor is it if the balloon is popped before he has got to it, and he comes down the whole chimney on to the bale.
  const fast = play(level, [{ at: 0.1, x: -3.2, y: 26.6 - down, what: "bale" }, { at: 4, x: 3.2, y: 25.1 - down, what: "bale" }], true);
  assert.equal(count(fast.did, "burst"), 0);
  assert.notEqual(fast.phase, "home", "so there is no way round the bale");
});

test("in the High Chair a dart with nobody on it knocks the bale away, and which gun does it is the room", () => {
  const { level, down } = room("toy-chair");
  const top: Tap = { at: 2.5, x: -3.2, y: 26.6 - down, what: "bale" };
  const left = (at: number): Tap => ({ at, x: -3.2, y: 19.1 - down, what: "bale" });
  const right = (at: number): Tap => ({ at, x: 3.2, y: 25.1 - down, what: "bale" });
  // From the right the bale goes into the roost, and all the right-hand gun can do after that is put him down on top of it.
  const lid = play(level, [top, right(5.5), right(8)], true);
  assert.equal(count(lid.did, "clout"), 1);
  assert.equal(lid.phase, "caught");
  // From the left it goes the other way; and then the left-hand gun again is the pan.
  const pan = play(level, [top, left(5.5), left(8)], true);
  assert.equal(pan.phase, "fried");
  // Knocked away before he has come down on it, there is nothing between him and the stone: home, but not whole.
  const early = play(level, [left(1), { ...top, at: 3 }, right(7)], true);
  assert.equal(early.phase, "home");
  assert.equal(early.cracks, 1);
  // And a dart with him on it does not knock a bale anywhere: it stops at it, as it always did.
  const stop = room("toy-pop");
  const stopped = play(stop.level, taps("toy-pop", stop.down), true);
  assert.equal(count(stopped.did, "clout"), 0);
});

for (const [index, level] of tower.levels.entries()) {
  const down = tower.levels[0]!.top - level.top;

  test(`${level.name}: left alone he does not get home`, () => {
    assert.notEqual(play(level, [], true).phase, "home");
  });

  test(`${level.name}: the intended throws get him home whole, with straw to spare`, () => {
    const outcome = play(level, taps(level.key, down), true);
    assert.equal(outcome.phase, "home");
    assert.equal(outcome.cracks, 0);
    assert.equal(outcome.stars, 3);
  });

  test(`${level.name}: each of those throws can be made a little early or a little late`, () => {
    const answer = ANSWERS[level.key]!;
    for (let which = 0; which < answer.length; which += 1) {
      for (const off of [-ROOM / 2, ROOM / 2]) {
        const moved = answer.map(([at, x, y], each) => ({ at: each === which ? Math.max(0.05, at + off) : at, x, y: y - down, what: "bale" }));
        const outcome = play(level, moved, true);
        assert.ok(outcome.phase === "home" && outcome.cracks === 0, `throw ${which + 1} of room ${index + 1}, ${off < 0 ? "early" : "late"} by ${Math.abs(off)} s: ${outcome.phase}, ${outcome.cracks} cracks`);
      }
    }
  });

  test(`${level.name}: every one of those throws is needed`, () => {
    for (let skip = 0; skip < ANSWERS[level.key]!.length; skip += 1) {
      const outcome = play(level, taps(level.key, down, skip), true);
      assert.ok(outcome.phase !== "home" || outcome.cracks > 0, `without throw ${skip + 1} of room ${index + 1} he is home whole all the same`);
    }
  });
}
