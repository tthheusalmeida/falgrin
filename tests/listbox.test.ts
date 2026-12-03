import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { matchByTyping, moveIndex } from "../src/lib/listbox.ts";

describe("listbox", () => {
  it("when pressing arrows, should move one option and stop at the ends", () => {
    assert.equal(moveIndex(0, "ArrowDown", 3), 1);
    assert.equal(moveIndex(2, "ArrowDown", 3), 2);
    assert.equal(moveIndex(1, "ArrowUp", 3), 0);
    assert.equal(moveIndex(0, "ArrowUp", 3), 0);
    assert.equal(moveIndex(-1, "ArrowUp", 3), 0);
  });
  it("when pressing Home or End, should go to the first or last option", () => {
    assert.equal(moveIndex(1, "Home", 4), 0);
    assert.equal(moveIndex(1, "End", 4), 3);
  });
  it("when there are no options or the key is unrelated, should not move", () => {
    assert.equal(moveIndex(0, "ArrowDown", 0), -1);
    assert.equal(moveIndex(1, "a", 3), 1);
  });
  it("when typing, should find the next option that starts with the text, ignoring case and wrapping around", () => {
    const labels = ["Automação", "Consultoria tecnológica", "Desenvolvimento de software"];
    assert.equal(matchByTyping(labels, "d", 0), 2);
    assert.equal(matchByTyping(labels, "AU", 2), 0);
    assert.equal(matchByTyping(labels, "x", 0), -1);
    assert.equal(matchByTyping(labels, "", 0), -1);
  });
});
