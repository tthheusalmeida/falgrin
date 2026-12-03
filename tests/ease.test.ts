import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { EASE, clamp01 } from "../src/lib/ease.ts";

describe("easing curves", () => {
  it("when the curve starts and ends, should map 0 to 0 and 1 to 1", () => {
    for (const curve of Object.values(EASE)) {
      assert.equal(curve(0), 0);
      assert.equal(curve(1), 1);
    }
  });
  it("when halfway, should ease out ahead of linear and ease in behind it", () => {
    assert.ok(EASE.out3(0.5) > 0.5);
    assert.ok(EASE.in2(0.5) < 0.5);
    assert.equal(EASE.inOut3(0.5), 0.5);
  });
  it("when clamping, should keep values between 0 and 1", () => {
    assert.equal(clamp01(-3), 0);
    assert.equal(clamp01(4), 1);
    assert.equal(clamp01(0.3), 0.3);
  });
});
