import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createQualityMeter, initialTier, settingsFor } from "../src/lib/quality.ts";

const feed = (meter: ReturnType<typeof createQualityMeter>, frameMs: number, frames: number): (0 | 1 | 2 | null)[] =>
  Array.from({ length: frames }, () => meter.push(frameMs));

describe("initial quality", () => {
  it("when the device has few cores or little memory, should start at the lightest tier", () => {
    assert.equal(initialTier({ cores: 2, mobile: true }), 2);
    assert.equal(initialTier({ memoryGb: 2, mobile: false }), 2);
  });
  it("when the device is a phone or mid-range, should start one tier down", () => {
    assert.equal(initialTier({ cores: 8, mobile: true }), 1);
    assert.equal(initialTier({ cores: 4, memoryGb: 8, mobile: false }), 1);
  });
  it("when the device is strong or reports nothing, should start at full quality", () => {
    assert.equal(initialTier({ cores: 8, memoryGb: 8, mobile: false }), 0);
    assert.equal(initialTier({ mobile: false }), 0);
  });
});

describe("quality meter", () => {
  it("when frames stay near 60 fps, should keep the tier", () => {
    const meter = createQualityMeter(0);
    assert.ok(feed(meter, 16.7, 400).every((result) => result === null));
    assert.equal(meter.tier(), 0);
  });
  it("when frames run slow for a whole window, should step down one tier", () => {
    const meter = createQualityMeter(0);
    const changes = feed(meter, 40, 200).filter((result) => result !== null);
    assert.deepEqual(changes, [1]);
  });
  it("when frames stay slow, should keep stepping down until the lightest tier and stop there", () => {
    const meter = createQualityMeter(0);
    const changes = feed(meter, 40, 1000).filter((result) => result !== null);
    assert.deepEqual(changes, [1, 2]);
    assert.equal(meter.tier(), 2);
  });
  it("when a single long pause happens, should not condemn the device", () => {
    const meter = createQualityMeter(0);
    feed(meter, 16.7, 60);
    meter.push(5000);
    assert.ok(feed(meter, 16.7, 200).every((result) => result === null));
  });
  it("when frames recover, should never climb back up", () => {
    const meter = createQualityMeter(1);
    feed(meter, 16.7, 400);
    assert.equal(meter.tier(), 1);
  });
});

describe("tier settings", () => {
  it("when going down a tier, should lower pixel ratio and background cost", () => {
    for (const mobile of [false, true]) {
      const [a, b, c] = ([0, 1, 2] as const).map((tier) => settingsFor(tier, mobile));
      assert.ok(a.falconPixelRatio > b.falconPixelRatio && b.falconPixelRatio >= c.falconPixelRatio);
      assert.ok(a.backdropScale > b.backdropScale && b.backdropScale > c.backdropScale);
      assert.ok(a.falconMinMs < b.falconMinMs && b.falconMinMs < c.falconMinMs);
    }
  });
});
