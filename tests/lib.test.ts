import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { findPlaceholders, isPlaceholder, isUnset } from "../src/lib/placeholder.ts";
import { buildWhatsAppUrl } from "../src/lib/whatsapp.ts";
import { composeMessage, isSpam, validateContact, type ContactInput } from "../src/lib/contact-form.ts";
import { computeScrollState } from "../src/lib/scroll-progress.ts";

const validInput: ContactInput = {
  name: "Ana Souza",
  email: "ana@empresa.com.br",
  company: "",
  phone: "",
  interest: "Automação",
  message: "Preciso automatizar o fechamento mensal.",
  privacyAccepted: true,
  honeypot: "",
};

describe("placeholder", () => {
  it("when the value is empty or a placeholder, should be unset", () => {
    assert.equal(isUnset(""), true);
    assert.equal(isUnset("  "), true);
    assert.equal(isUnset("X_DEFAULT"), true);
    assert.equal(isUnset("https://exemplo.com.br"), false);
  });
  it("when the value ends with _DEFAULT, should be a placeholder", () => {
    assert.equal(isPlaceholder("CNPJ_DEFAULT"), true);
  });
  it("when the value is real data, should not be a placeholder", () => {
    assert.equal(isPlaceholder("https://github.com/tthheusalmeida"), false);
    assert.equal(isPlaceholder(42), false);
  });
  it("when scanning nested data, should list the path of each pending value", () => {
    const found = findPlaceholders({ a: "ok", b: { c: "X_DEFAULT" }, d: ["y", "Z_DEFAULT"] });
    assert.deepEqual(found, ["b.c = X_DEFAULT", "d[1] = Z_DEFAULT"]);
  });
});

describe("whatsapp", () => {
  it("when the phone has symbols, should keep only digits", () => {
    assert.equal(buildWhatsAppUrl("+55 (38) 99946-0104"), "https://wa.me/5538999460104");
  });
  it("when there is a message, should encode it in the link", () => {
    assert.equal(buildWhatsAppUrl("5538999460104", "Olá, tudo bem?"), "https://wa.me/5538999460104?text=Ol%C3%A1%2C%20tudo%20bem%3F");
  });
});

describe("contact form", () => {
  it("when every field is valid, should return no errors", () => {
    assert.deepEqual(validateContact(validInput), {});
  });
  it("when required fields are empty, should flag each one", () => {
    const errors = validateContact({ ...validInput, name: "", email: "x", interest: "", message: "oi", privacyAccepted: false });
    assert.deepEqual(Object.keys(errors).sort(), ["email", "interest", "message", "name", "privacyAccepted"]);
  });
  it("when the optional phone is filled wrongly, should flag it; when empty, should accept", () => {
    assert.ok(validateContact({ ...validInput, phone: "123" }).phone);
    assert.equal(validateContact({ ...validInput, phone: "(38) 99946-0104" }).phone, undefined);
  });
  it("when the message exceeds the limit, should flag it", () => {
    assert.ok(validateContact({ ...validInput, message: "a".repeat(1001) }).message);
  });
  it("when the honeypot is filled, should be treated as spam", () => {
    assert.equal(isSpam({ ...validInput, honeypot: "http://spam" }), true);
    assert.equal(isSpam(validInput), false);
  });
  it("when composing the message, should skip empty optional fields", () => {
    const text = composeMessage(validInput);
    assert.ok(text.includes("Nome: Ana Souza"));
    assert.ok(!text.includes("Empresa:"));
    assert.ok(!text.includes("Telefone:"));
    assert.ok(text.endsWith("Preciso automatizar o fechamento mensal."));
  });
});

describe("scroll progress", () => {
  it("when near the top, should stay hidden with no progress", () => {
    assert.deepEqual(computeScrollState(0, 3000, 1000), { progress: 0, visible: false, complete: false });
  });
  it("when past 480px, should show the button", () => {
    assert.equal(computeScrollState(481, 3000, 1000).visible, true);
    assert.equal(computeScrollState(480, 3000, 1000).visible, false);
  });
  it("when halfway, should report half of the ring", () => {
    assert.equal(computeScrollState(1000, 3000, 1000).progress, 0.5);
  });
  it("when past 93% of the page, should be complete", () => {
    assert.equal(computeScrollState(1900, 3000, 1000).complete, true);
    assert.equal(computeScrollState(1800, 3000, 1000).complete, false);
  });
  it("when the page is not scrollable, should not divide by zero", () => {
    assert.equal(computeScrollState(0, 800, 1000).progress, 0);
  });
});

import { breadcrumbSchema, faqPageSchema, serializeSchema, webSiteSchema } from "../src/lib/seo.ts";

describe("seo", () => {
  it("when there are no questions, should return no FAQPage", () => {
    assert.equal(faqPageSchema([]), null);
  });
  it("when questions exist, should map each one to a Question with its answer", () => {
    const schema = faqPageSchema([{ question: "A?", answer: "B" }]) as { mainEntity: { name: string; acceptedAnswer: { text: string } }[] };
    assert.equal(schema.mainEntity[0].name, "A?");
    assert.equal(schema.mainEntity[0].acceptedAnswer.text, "B");
  });
  it("when building a breadcrumb, should number the steps from 1", () => {
    const schema = breadcrumbSchema([{ name: "Início", url: "https://x/" }, { name: "Termos", url: "https://x/termos/" }]) as {
      itemListElement: { position: number }[];
    };
    assert.deepEqual(schema.itemListElement.map((step) => step.position), [1, 2]);
  });
  it("when the text contains a closing script tag, should escape the angle bracket", () => {
    assert.ok(!serializeSchema(webSiteSchema("</script>", "https://x/", "pt-BR")).includes("<"));
  });
});

import { idFromHash, productAnchor, serviceAnchor } from "../src/lib/anchors.ts";

describe("anchors", () => {
  it("when building anchors, should prefix by section", () => {
    assert.equal(serviceAnchor("automacao"), "servicos-automacao");
    assert.equal(productAnchor("homelab"), "produtos-homelab");
  });
  it("when the hash is empty or malformed, should return null", () => {
    assert.equal(idFromHash(""), null);
    assert.equal(idFromHash("#"), null);
    assert.equal(idFromHash("#%E0%A4%A"), null);
  });
  it("when the hash has an id, should strip the # and decode it", () => {
    assert.equal(idFromHash("#servicos-automacao"), "servicos-automacao");
  });
});
