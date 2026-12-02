import { test } from "node:test";
import assert from "node:assert/strict";
import { TRACKING_STAGES, currentStageIndex } from "./orderTracking.js";

const placedAt = 1_000_000;
const after = (seconds) => currentStageIndex(placedAt, placedAt + seconds * 1000);

test("a new order starts as confirmed", () => {
  assert.equal(after(0), 0);
});

test("each stage starts exactly on time", () => {
  TRACKING_STAGES.forEach((stage, i) => assert.equal(after(stage.startsAt), i));
});

test("an order stays delivered", () => {
  assert.equal(after(3600), TRACKING_STAGES.length - 1);
});

test("a clock that goes backwards never breaks the tracking", () => {
  assert.equal(after(-10), 0);
});
