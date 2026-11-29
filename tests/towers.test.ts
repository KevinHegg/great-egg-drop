import assert from "node:assert/strict";
import { before, test } from "node:test";
import { LEVELS, RUN_POINTS, loadPhysics, runScore } from "../src/sim/kitchen";
import { play, type Tap } from "../src/sim/referee";
import { LOW, TOWERS } from "../src/sim/towers";

before(async () => {
  await loadPhysics();
});

/** The intended way through each room of the Windy Tower: throws as `[seconds, x, y]`, with heights as if the room stood at the top. */
const ANSWERS: Record<string, Array<[number, number, number]>> = {
  "low-fall": [
    [1.5, 3.2, 21.7],
    [5, 0.6, 17.3],
  ],
  "low-wind": [
    [0.3, 3, 27],
    [6, 3.1, 19.5],
  ],
  "low-up": [[8.5, 3.1, 20]],
  "low-flue": [[9.3, -1, 17]],
  "low-toast": [
    [2.5, 0.4, 15.5],
    [6.5, -3.1, 26],
  ],
  "low-jelly": [
    [3, 2, 23],
    [7, -0.4, 16.6],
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
  const level = tower.levels.find((each) => each.key === "low-up")!;
  const outcome = play(level, [], true);
  assert.equal(outcome.phase, "caught");
  assert.equal(outcome.cracks, 0, "he comes to no harm on the wind");
  assert.ok(outcome.time > 15, "and the hook is slow to come for him there");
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

  test(`${level.name}: every one of those throws is needed`, () => {
    for (let skip = 0; skip < ANSWERS[level.key]!.length; skip += 1) {
      const outcome = play(level, taps(level.key, down, skip), true);
      assert.ok(outcome.phase !== "home" || outcome.cracks > 0, `without throw ${skip + 1} of room ${index + 1} he is home whole all the same`);
    }
  });
}
