import { test } from "node:test";
import assert from "node:assert/strict";
import { HOLD_MS, TIMEOUT_MS, SCAN_FAILURES, startScan, updateScan, failureReason } from "./faceScan.js";

// Plays a list of [time, hasFace] images and returns the last result.
function play(images) {
  return images.reduce((scan, [now, hasFace]) => updateScan(scan, hasFace, now), startScan(0)).result;
}

test("a face seen once is not enough", () => {
  assert.equal(play([[100, true]]), "scanning");
});

test("a face that stays visible is found", () => {
  assert.equal(play([[100, true], [100 + HOLD_MS - 1, true]]), "scanning");
  assert.equal(play([[100, true], [100 + HOLD_MS, true]]), "found");
});

test("losing the face restarts the count", () => {
  assert.equal(play([[100, true], [600, false], [700, true], [1200, true]]), "scanning");
  assert.equal(play([[100, true], [600, false], [700, true], [700 + HOLD_MS, true]]), "found");
});

test("the scan fails when no face is found in time", () => {
  assert.equal(play([[100, false], [TIMEOUT_MS - 1, false]]), "scanning");
  assert.equal(play([[100, false], [TIMEOUT_MS, false]]), "noFace");
});

test("a face found exactly at the time limit is accepted", () => {
  assert.equal(play([[TIMEOUT_MS - HOLD_MS, true], [TIMEOUT_MS, true]]), "found");
});

test("each camera error has its own message", () => {
  const reason = (name) => failureReason({ name });
  assert.equal(reason("NotAllowedError"), "blocked");
  assert.equal(reason("NotFoundError"), "noCamera");
  assert.equal(reason("NotReadableError"), "busy");
  assert.equal(failureReason(new Error("anything else")), "unavailable");
  assert.equal(failureReason(undefined), "unavailable");
  for (const name of ["NotAllowedError", "NotFoundError", "NotReadableError", "Other"]) {
    assert.ok(SCAN_FAILURES[reason(name)].help, name);
  }
});
