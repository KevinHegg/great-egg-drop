import assert from "node:assert/strict";
import { before, test } from "node:test";
import { LEVELS, loadPhysics } from "../src/sim/kitchen";
import { play, type Tap } from "../src/sim/referee";
import { LOW, TOWERS } from "../src/sim/towers";

before(async () => {
  await loadPhysics();
});

/** The intended way through each room of the slow tower: throws as `[seconds, x, y]`, with heights as if the room stood at the top. */
const ANSWERS: Record<string, Array<[number, number, number]>> = {
  "low-fall": [
    [1.5, 3.2, 21.7],
    [5, 0.6, 17.3],
  ],
  "low-wind": [
    [0.3, 3, 27],
    [6, 3.1, 19.5],
  ],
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

const tower = TOWERS.rocket!;
const taps = (key: string, down: number, skip = -1): Tap[] => ANSWERS[key]!.filter((_, index) => index !== skip).map(([at, x, y]) => ({ at, x, y: y - down, what: "bale" }));

test("the slow tower is five rooms, each under the same law, and none of them is the kitchen's", () => {
  assert.equal(tower.levels.length, 5);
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
