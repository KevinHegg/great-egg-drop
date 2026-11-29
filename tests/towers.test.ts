import assert from "node:assert/strict";
import { before, test } from "node:test";
import { LEVELS, RUN_POINTS, loadPhysics, runScore } from "../src/sim/kitchen";
import { ROOM, play, type Tap } from "../src/sim/referee";
import { LOW, TOWERS } from "../src/sim/towers";

before(async () => {
  await loadPhysics();
});

/** The intended way through each room of the Windy Tower: throws as `[seconds, x, y]`, with heights as if the room stood at the top. */
const ANSWERS: Record<string, Array<[number, number, number]>> = {
  "low-fall": [
    [0.5, 1.3, 17],
    [1.5, 1.3, 17.8],
    [2, -0.7, 16.4],
  ],
  "low-wind": [
    [1, 3, 27],
    [7.5, 3, 14.6],
    [9, 3, 14.6],
  ],
  "low-up": [
    [0.3, 3, 19],
    [2.5, 3, 27],
    [9.6, -0.4, 17],
  ],
  "low-flue": [
    [8.2, -1.7, 17],
    [9.2, 0.4, 15.5],
    [12.3, -3.15, 26.3],
  ],
  "low-toast": [
    [3, -0.75, 15.5],
    [6.5, -3.2, 24.3],
    [10.6, 1.37, 18.5],
    [14.8, -3.2, 29.9],
  ],
  "low-jelly": [
    [2, -3.1, 25.5],
    [3, 3.25, 23.8],
    [5.5, 0.8, 17.5],
  ],
  "low-nest": [
    [1, 3.25, 20],
    [3, -0.9, 15.5],
    [7, -3.1, 26],
  ],
};

const tower = TOWERS.windy!;
const taps = (key: string, down: number, skip = -1): Tap[] => ANSWERS[key]!.filter((_, index) => index !== skip).map(([at, x, y]) => ({ at, x, y: y - down, what: "bale" }));

test("the Windy Tower is seven rooms, each under the same law, and none of them is the kitchen's", () => {
  assert.equal(tower.levels.length, 7);
  assert.equal(TOWERS.rocket, tower, "the name it had as the Slow Tower still opens it");
  assert.ok(tower.levels.some((level) => level.fans.some((fan) => fan.up)), "it has a wind tower in it");
  const kitchen = new Set(LEVELS.map((level) => level.key));
  for (const level of tower.levels) {
    assert.equal(level.gravity, LOW, `${level.name} falls slowly`);
    assert.ok(!kitchen.has(level.key), `${level.key} is not a kitchen room`);
    assert.ok(level.words, `${level.name} brings its own words`);
    assert.ok(ANSWERS[level.key], `${level.name} has an answer here`);
  }
  assert.equal(tower.levels.at(-1)!.ends, "nest");
  // Its clock runs a little fast, and only a little: slow falling is still the look of it.
  assert.ok(tower.pace! > 1 && tower.pace! * tower.pace! * LOW < 0.75, "shown faster than it falls, and still slower than the kitchen");
  assert.equal(TOWERS.darts!.pace, undefined, "the Dart Gun Tower keeps the kitchen's time");
  for (const level of LEVELS) assert.equal(level.gravity, undefined, `${level.name} is under the kitchen's own law`);
});

test("a tower's Great Egg Run is scored like the kitchen's, over its own number of rooms", () => {
  const rooms = tower.levels.length;
  assert.equal(runScore(rooms, 3, 2, rooms), rooms * RUN_POINTS.room + 3 * RUN_POINTS.egg + 2 * RUN_POINTS.bale);
  assert.equal(runScore(rooms - 1, 3, 2, rooms), (rooms - 1) * RUN_POINTS.room, "eggs and straw count only at the bottom");
  assert.equal(runScore(15, 3, 2), 15 * RUN_POINTS.room + 3 * RUN_POINTS.egg + 2 * RUN_POINTS.bale, "and the kitchen's is as it was");
  // The cart at the top is never less than the first room wants, and there are eggs to lose.
  assert.ok(tower.run.stock >= tower.levels[0]!.bales);
  assert.ok(tower.run.eggs >= 3);
});

test("a wind tower holds him up, and left to it the hook has him", () => {
  const level = tower.levels.find((each) => each.key === "low-flue")!;
  const outcome = play(level, [], true);
  assert.equal(outcome.phase, "caught");
  assert.equal(outcome.cracks, 0, "he comes to no harm on the wind");
  assert.ok(outcome.time > 15, "and the hook is slow to come for him there");
});

test("the Updraught's top fan is wanted once: stopped before he has passed it he is in the pan under the hatch, and never stopped it has him off the tower", () => {
  const level = tower.levels.find((each) => each.key === "low-up")!;
  const down = tower.levels[0]!.top - level.top;
  const low = { at: 0.3, x: 3, y: 19 - down, what: "bale" as const };
  const top = (at: number) => ({ at, x: 3, y: 27 - down, what: "bale" as const });
  assert.equal(play(level, [low, top(0.3)], true).phase, "fried");
  assert.equal(play(level, [low], true).phase, "fried");
  // With both fans stopped the tower has him, and will not let him go: the hook, and not soon.
  const held = play(level, [low, top(2.5)], true);
  assert.equal(held.phase, "caught");
  assert.ok(held.time > 20, `the hook came for him in the wind after only ${held.time.toFixed(1)} s`);
});

test("a bale that comes down on him in a wind tower's hole pins him there, and the hook is quick about it", () => {
  const level = tower.levels.find((each) => each.key === "low-up")!;
  const down = tower.levels[0]!.top - level.top;
  const pinned = play(level, [
    { at: 0.3, x: 3, y: 19 - down, what: "bale" },
    { at: 3, x: -0.4, y: 17 - down, what: "bale" },
  ], true);
  assert.equal(pinned.phase, "caught");
  assert.ok(pinned.time < 15, `he sat under the bale for ${pinned.time.toFixed(1)} s`);
});

test("the Flue's lid starts a clock: with no toast he is on the wires, and the wall fan cannot get him out of the flue", () => {
  const level = tower.levels.find((each) => each.key === "low-flue")!;
  const down = tower.levels[0]!.top - level.top;
  assert.equal(play(level, [{ at: 9.3, x: -1.7, y: 17 - down, what: "bale" }], true).phase, "fried");
  assert.equal(play(level, [{ at: 5.5, x: -3.15, y: 26.3 - down, what: "bale" }], true).phase, "caught");
});

test("no room of the tower can be got through whole with one bale's worth of thought: each answer is two throws or more", () => {
  for (const level of tower.levels) assert.ok(ANSWERS[level.key]!.length >= 2, level.name);
});

for (const [index, level] of tower.levels.entries()) {
  const down = tower.levels[0]!.top - level.top;

  test(`${level.name}: left alone he does not get home`, () => {
    const outcome = play(level, [], true);
    assert.notEqual(outcome.phase, "home");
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
        const moved = answer.map(([at, x, y], index) => ({ at: index === which ? Math.max(0.05, at + off) : at, x, y: y - down, what: "bale" }));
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
