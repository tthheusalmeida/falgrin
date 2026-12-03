import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { countWords, findOverLimit, type CopyField } from "../src/lib/copy-limits.ts";
import { ABOUT, HERO } from "../src/data/brand.ts";
import { FAQ } from "../src/data/faq.ts";
import { TEAM, initials } from "../src/data/founder.ts";
import { PRODUCTS } from "../src/data/products.ts";
import { SERVICES } from "../src/data/services.ts";

describe("copy-limits", () => {
  it("when counting words, should ignore extra spaces and line breaks", () => {
    assert.equal(countWords("  uma   frase\ncurta "), 3);
    assert.equal(countWords(""), 0);
  });
  it("when a field is over its limit, should report its path and size", () => {
    assert.deepEqual(findOverLimit([{ path: "a", text: "um dois três", maxWords: 2 }]), ["a: 3 palavras (máximo 2)"]);
    assert.deepEqual(findOverLimit([{ path: "a", text: "um dois", maxWords: 2 }]), []);
  });
});

describe("site copy", () => {
  const fields: CopyField[] = [
    { path: "HERO.subheadline", text: HERO.subheadline, maxWords: 20 },
    ...ABOUT.paragraphs.map((text, i) => ({ path: `ABOUT.paragraphs[${i}]`, text, maxWords: 40 })),
    ...SERVICES.map((s) => ({ path: `SERVICES.${s.id}.summary`, text: s.summary, maxWords: 14 })),
    ...FAQ.map((item) => ({ path: `FAQ "${item.question}"`, text: item.answer, maxWords: 32 })),
    ...TEAM.map((person) => ({ path: `TEAM.${person.id}.intro`, text: person.intro, maxWords: 16 })),
    ...PRODUCTS.map((p) => ({ path: `PRODUCTS.${p.slug}.description`, text: p.description, maxWords: 28 })),
  ];

  it("when reading the home copy, should keep every block within its word limit", () => {
    assert.deepEqual(findOverLimit(fields), []);
  });
  it("when listing product highlights, should keep at most four per product", () => {
    for (const product of PRODUCTS) assert.ok(product.features.length <= 4, product.slug);
  });
  it("when a person has no photo, should be shown by initials", () => {
    assert.equal(initials("Gabriela Rodrigues"), "GR");
    assert.equal(initials("  ana  "), "A");
  });
  it("when listing the team, should give each person a name, a role and at most three credentials", () => {
    for (const person of TEAM) {
      assert.ok(person.name && person.role, person.id);
      assert.ok(person.facts.length <= 3, person.id);
    }
  });
});
