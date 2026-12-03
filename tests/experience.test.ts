import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_VARIANT, VARIANTS, isDetailed, isVariantId, pickVariant } from "../src/lib/falcon-variants.ts";
import { REST_POSE, angleDelta, behaviorAt, headingFromVelocity, key, sampleFlow, samplePose, type Keyframe } from "../src/lib/pose.ts";
import { groupByLine, splitWordTokens } from "../src/lib/split-words.ts";
import { MOODS, moodAt } from "../src/lib/moods.ts";
import { NEUTRAL_RIG, dampRig, withRig } from "../src/lib/rig-state.ts";
import { BEHAVIORS, DEFAULT_BEHAVIOR, HUNT, getBehavior, isBehaviorId } from "../src/lib/behaviors.ts";
import { bandFlights, heroFlight, perchFlight } from "../src/scripts/falcon/scenes.ts";
import { bandOf, bandScroll, pageToNdc } from "../src/lib/bands.ts";
import { APPROACH_ATTACK_UNTIL, ENTRY_APPEAR, ENTRY_SECONDS, ENTRY_SPLIT, cutPolygons, cutReach, entryState } from "../src/lib/entry.ts";

const frames: Keyframe[] = [key(0, { x: -1 }), key(0.5, { x: 0 }), key(1, { x: 1, spread: 0 })];

describe("falcon variants", () => {
  it("when listing the variants, should keep only the original SVG and the 3D peregrine", () => {
    assert.deepEqual(
      VARIANTS.map((variant) => variant.id),
      ["original", "peregrino"],
    );
    assert.equal(VARIANTS.filter((variant) => isDetailed(variant.id)).length, 1);
    assert.equal(DEFAULT_VARIANT, "peregrino");
    assert.equal(isVariantId("ouro"), false);
  });
  it("when the value is a known id, should recognise it", () => {
    assert.equal(isVariantId("peregrino"), true);
    assert.equal(isVariantId("outro"), false);
    assert.equal(isVariantId(null), false);
  });
  it("when picking a variant, should use the first valid candidate and fall back to the default", () => {
    assert.equal(pickVariant("invalido", "original", "peregrino"), "original");
    assert.equal(pickVariant(null, undefined, 42), DEFAULT_VARIANT);
    assert.equal(pickVariant(), DEFAULT_VARIANT);
  });
});

describe("pose sampling", () => {
  it("when building a keyframe, should fill what was not given from the rest pose", () => {
    const frame = key(0.3, { z: -5 });
    assert.equal(frame.z, -5);
    assert.equal(frame.f, REST_POSE.f);
    assert.equal(frame.t, 0.3);
  });
  it("when t is at or beyond the ends, should return the first and last frames", () => {
    assert.equal(samplePose(frames, -1).x, -1);
    assert.equal(samplePose(frames, 0).x, -1);
    assert.equal(samplePose(frames, 1).x, 1);
    assert.equal(samplePose(frames, 2).x, 1);
  });
  it("when t is on a frame, should return exactly that frame", () => {
    assert.equal(samplePose(frames, 0.5).x, 0);
  });
  it("when t is between frames, should ease between them without overshooting", () => {
    const quarter = samplePose(frames, 0.25);
    assert.ok(Math.abs(quarter.x - -0.5) < 1e-9, "the midpoint of an eased segment is the average");
    const late = samplePose(frames, 0.75);
    assert.ok(late.spread > 0 && late.spread < 1);
  });
  it("when sampling depth, should interpolate z like any other field", () => {
    const depth = [key(0, { z: -20 }), key(1, { z: 2 })];
    assert.ok(Math.abs(samplePose(depth, 0.5).z - -9) < 1e-9);
  });
  it("when there are no frames, should fail loudly", () => {
    assert.throws(() => samplePose([], 0.5));
  });
});

describe("split words", () => {
  it("when splitting a sentence, should keep every character in order", () => {
    const tokens = splitWordTokens("Tecnologia com  visão.");
    assert.equal(tokens.map((token) => token.value).join(""), "Tecnologia com  visão.");
    assert.deepEqual(
      tokens.filter((token) => !token.isSpace).map((token) => token.value),
      ["Tecnologia", "com", "visão."],
    );
  });
  it("when the text is empty, should return nothing", () => {
    assert.deepEqual(splitWordTokens(""), []);
  });
});

describe("moods", () => {
  const sections = [
    { id: "inicio", center: 0 },
    { id: "sobre", center: 1000 },
    { id: "produtos", center: 2000 },
  ];
  it("when before the first or after the last section, should hold that section mood", () => {
    assert.equal(moodAt(sections, -50), MOODS.inicio);
    assert.equal(moodAt(sections, 9000), MOODS.produtos);
  });
  it("when exactly on a section centre, should return its own mood", () => {
    assert.equal(moodAt(sections, 1000).intensity, MOODS.sobre.intensity);
  });
  it("when between two sections, should blend their moods", () => {
    const halfway = moodAt(sections, 500);
    const low = Math.min(MOODS.inicio.intensity, MOODS.sobre.intensity);
    const high = Math.max(MOODS.inicio.intensity, MOODS.sobre.intensity);
    assert.ok(halfway.intensity >= low && halfway.intensity <= high);
    assert.ok(Math.abs(halfway.light[0] - (MOODS.inicio.light[0] + MOODS.sobre.light[0]) / 2) < 1e-9, "the midpoint of an eased blend is the average");
  });
  it("when a section has no mood, should skip it instead of failing", () => {
    const withUnknown = [{ id: "inicio", center: 0 }, { id: "desconhecida", center: 500 }, { id: "sobre", center: 1000 }];
    assert.doesNotThrow(() => moodAt(withUnknown, 600));
  });
});

describe("rig state", () => {
  it("when building from a partial, should fill the rest with neutral values", () => {
    const rig = withRig({ flap: 0.9 });
    assert.equal(rig.flap, 0.9);
    assert.equal(rig.spreadL, NEUTRAL_RIG.spreadL);
  });
  it("when damping, should move toward the target without overshooting and reach it over time", () => {
    const current = withRig({ spreadL: 1 });
    const target = withRig({ spreadL: 0 });
    dampRig(current, target, 0.1, 0.5);
    assert.ok(current.spreadL < 1 && current.spreadL > 0);
    for (let i = 0; i < 200; i++) dampRig(current, target, 0.1, 0.5);
    assert.ok(current.spreadL < 0.001);
  });
  it("when damping, should not depend on how the time is sliced", () => {
    const a = withRig({ headYaw: 0 });
    const b = withRig({ headYaw: 0 });
    const target = withRig({ headYaw: 1 });
    dampRig(a, target, 0.4, 0.5);
    for (let i = 0; i < 4; i++) dampRig(b, target, 0.1, 0.5);
    assert.ok(Math.abs(a.headYaw - b.headYaw) < 1e-9);
  });
  it("when tau is zero, should jump straight to the target", () => {
    const current = withRig({ flap: 0 });
    dampRig(current, withRig({ flap: 1 }), 0.016, 0);
    assert.equal(current.flap, 1);
  });
});

describe("behaviors", () => {
  it("when listing the library, should have F01 to F23, each once and in order", () => {
    assert.equal(BEHAVIORS.length, 23);
    assert.deepEqual(
      BEHAVIORS.map((behavior) => behavior.code),
      Array.from({ length: 23 }, (_, index) => `F${String(index + 1).padStart(2, "0")}`),
    );
    assert.equal(new Set(BEHAVIORS.map((behavior) => behavior.id)).size, 23);
  });
  it("when reading the wings, should keep every control in a sane range", () => {
    for (const behavior of BEHAVIORS) {
      for (const field of ["spreadL", "spreadR", "sweep", "handFlex", "fan", "curve", "flap", "downBias", "tailFan", "stretch", "legReach", "toeOpen"] as const) {
        assert.ok(behavior.rig[field] >= 0 && behavior.rig[field] <= 1, `${behavior.code}.${field}`);
      }
    }
  });
  it("when diving at high speed, should fold the wings, stream the body and close the talons", () => {
    const dive = getBehavior("dive").rig;
    assert.ok(dive.spreadL < 0.2 && dive.spreadR < 0.2 && dive.stretch > 0.9 && dive.toeOpen === 0 && dive.legReach === 0);
  });
  it("when gliding, should not beat the wings, and when flapping should", () => {
    assert.ok(getBehavior("gliding").rig.flap < 0.1);
    assert.ok(getBehavior("flapping").rig.flap > 0.5);
  });
  it("when banking, should treat the two wings differently", () => {
    const left = getBehavior("bank-left").rig;
    const right = getBehavior("bank-right").rig;
    assert.ok(left.liftL < left.liftR && right.liftR < right.liftL);
    assert.ok(left.spreadL !== left.spreadR);
  });
  it("when perched, should fold the wings and keep the head free to scan", () => {
    const perch = getBehavior("perching");
    assert.ok(perch.rig.spreadL < 0.1 && perch.rig.legReach > 0.5 && perch.scan !== undefined);
  });
  it("when the id is unknown, should fall back to soaring", () => {
    assert.equal(getBehavior("inexistente").id, DEFAULT_BEHAVIOR);
    assert.equal(isBehaviorId("dive"), true);
    assert.equal(isBehaviorId("nada"), false);
  });
  it("when running the hunt, should only use known behaviors and follow search, dive and strike, with no prey", () => {
    for (const step of HUNT) assert.equal(isBehaviorId(step.id), true, step.id);
    const order = HUNT.map((step) => step.id);
    assert.ok(order.indexOf("searching") < order.indexOf("dive") && order.indexOf("dive") < order.indexOf("strike"));
    assert.ok(order.indexOf("strike") < order.indexOf("pull-out"), "after the strike the falcon recovers");
    assert.equal(order.at(-1), "soaring");
    assert.equal(BEHAVIORS.some((behavior) => behavior.id === "carrying" || behavior.id === "capture"), false, "no behavior carries prey");
  });
});

describe("behavior along a flight", () => {
  const flight = [key(0, { behavior: "soaring" }), key(0.4, {}), key(0.6, { behavior: "dive" }), key(1, {})];
  it("when before a change, should hold the previous behavior", () => {
    assert.equal(behaviorAt(flight, 0), "soaring");
    assert.equal(behaviorAt(flight, 0.5), "soaring");
  });
  it("when at or after a change, should use the new behavior until another one is given", () => {
    assert.equal(behaviorAt(flight, 0.6), "dive");
    assert.equal(behaviorAt(flight, 1), "dive");
  });
  it("when no frame names a behavior, should return nothing", () => {
    assert.equal(behaviorAt([key(0, {}), key(1, {})], 0.5), undefined);
  });
});

describe("flight script", () => {
  const anchor = { x: 0.45, y: 0, f: 0.45 };
  const boundaries = ["sobre", "produtos", "servicos", "metodologia", "diferenciais", "fundador", "faq"];
  const all = (mobile: boolean) => [heroFlight(anchor), ...bandFlights(mobile), perchFlight({ x: 0.03, f: 0.22 })];

  it("when building the page flights, should give one empty-band flight to every divider but the first section", () => {
    for (const mobile of [false, true]) assert.deepEqual(bandFlights(mobile).map((flight) => flight.boundary), boundaries);
  });
  it("when reading the frames, should only name known behaviors and keep time increasing from 0 to 1", () => {
    for (const flight of all(false)) {
      flight.frames.forEach((frame, index) => {
        assert.equal(isBehaviorId(frame.behavior), true, `${index} ${frame.behavior}`);
        if (index > 0) assert.ok(frame.t > flight.frames[index - 1].t);
      });
      assert.equal(flight.frames[0].t, 0);
      assert.equal(flight.frames.at(-1)?.t, 1);
    }
  });
  it("when flying through a band, should start and end outside the screen so the falcon never shows over the text", () => {
    for (const flight of bandFlights(false)) {
      assert.ok(Math.abs(flight.frames[0].x) > 1.4 && Math.abs(flight.frames.at(-1)!.x) > 1.4, flight.boundary);
      for (const frame of flight.frames) assert.ok(Math.abs(frame.y) <= 0.6, `${flight.boundary} fica dentro da faixa vazia`);
    }
  });
  it("when crossing the bands, should vary the way of flying and alternate the direction", () => {
    const behaviors = new Set(bandFlights(false).flatMap((flight) => flight.frames.map((frame) => frame.behavior)));
    assert.ok(behaviors.size >= 8, "vários comportamentos");
    for (const id of ["dive", "stoop-start", "searching", "flapping"]) assert.ok(behaviors.has(id), id);
    const sides = bandFlights(false).map((flight) => Math.sign(flight.frames.at(-1)!.x - flight.frames[0].x));
    assert.ok(sides.includes(1) && sides.includes(-1));
  });
  it("when opening the page, should show the falcon diagonal, beak forward to the right and towards the camera, beating the wings", () => {
    const first = heroFlight(anchor).frames[0];
    assert.equal(first.behavior, "flapping", "depois da entrada fica batendo as asas");
    assert.ok(first.ry < -2.2 && first.ry > -2.9, "em diagonal: bico para a direita e para a câmera, rosto à vista");
    assert.ok(getBehavior("flapping").rig.flap >= 0.7, "batida firme e constante");
    assert.ok(heroFlight(anchor).frames.at(-1)!.x > 1.5, "sai pela direita ao rolar");
  });
  it("when landing, should arrive from the left in profile, keep the wings open until the end and stop exactly at the perch", () => {
    const perch = { x: 0.03, f: 0.22 };
    const landing = perchFlight(perch);
    const last = landing.frames.at(-1)!;
    assert.equal(last.behavior, "perching");
    assert.ok(Math.abs(last.x - perch.x) < 1e-9 && last.y === 0, "pousa no ponto medido");
    assert.ok(landing.frames[0].x < -1, "chega da esquerda");
    assert.ok(landing.frames.every((frame) => Math.abs(frame.ry) > 1.2 && Math.abs(frame.ry) < 1.8), "de lado o tempo todo");
    assert.deepEqual(
      landing.frames.slice(0, -1).map((frame) => getBehavior(frame.behavior).rig.spreadL >= 0.9),
      [true, true, true, true],
      "asas abertas até o pouso",
    );
    assert.equal(landing.follow?.(1), 0);
    assert.ok((landing.follow?.(0.3) ?? 0) > 0.99);
  });
  it("when scrolling back up to the hero, should keep the beak on the flight line and only turn to the hero pose on arrival", () => {
    const hero = heroFlight({ x: 0.45, y: 0, f: 0.3 });
    assert.ok((hero.follow?.(0.2, -1) ?? 0) > 0.99, "subindo, ainda de bico para onde vai (não de ré)");
    assert.ok((hero.follow?.(0.2, 1) ?? 1) < 0.5, "descendo, ainda na pose do hero logo depois da partida");
    assert.equal(hero.follow?.(0, -1), 0, "no lugar vale a pose do hero");
    assert.equal(hero.follow?.(0, 1), 0);
  });
  it("when beating the wings, should keep one slow, constant cadence in every behavior", () => {
    const rates = new Set(BEHAVIORS.filter((behavior) => behavior.rig.flap > 0.3).map((behavior) => behavior.rig.flapRate));
    for (const rate of rates) assert.ok(rate <= 1, "bate rápido demais");
    assert.ok(rates.size <= 2, "a cadência não deve variar de um comportamento para outro");
    assert.equal("burst" in NEUTRAL_RIG, false, "sem rajadas: a batida é contínua");
  });
});

describe("empty bands", () => {
  it("when the free space is small, should keep a margin from the text and a minimum height", () => {
    const tight = bandOf({ top: 1000, freeAbove: 10, freeBelow: 20 });
    assert.ok(tight.half >= 36);
    const roomy = bandOf({ top: 1000, freeAbove: 120, freeBelow: 260 });
    assert.ok(roomy.center > 1000 && roomy.half > tight.half, "a faixa cresce com o espaço livre, sem passar do texto");
    assert.ok(roomy.center + roomy.half <= 1000 + 260, "não invade o texto de baixo");
  });
  it("when scrolling, should run the flight while the band crosses the screen, from below to above", () => {
    const { start, end } = bandScroll(2000, 900);
    assert.ok(pageToNdc(2000, start, 900) < -1, "no começo a faixa está abaixo da tela");
    assert.ok(pageToNdc(2000, end, 900) > 1, "no fim está acima da tela");
    assert.ok(Math.abs(pageToNdc(2000, 2000 - 450, 900)) < 1e-9, "no meio da rolagem está no centro da tela");
  });
});

describe("opening", () => {
  const base = { x: 0.45, y: 0.05 };
  it("when starting, should enter from the left on the middle line, in stoop start, and switch to the high speed dive", () => {
    const start = entryState(0, base);
    assert.ok(start.x < -1.4 && start.y === 0, "fora da tela, na linha do meio");
    assert.equal(start.behavior, "stoop-start");
    assert.equal(entryState(0.05, base).behavior, "dive");
  });
  it("when crossing, should go left to right along the middle line, all the way out, attacking until then", () => {
    let previous = -Infinity;
    for (let i = 0; i < 60; i++) {
      const state = entryState((i / 60) * ENTRY_SPLIT * 0.999, base);
      assert.equal(state.y, 0);
      assert.ok(state.x >= previous, "só para a direita");
      assert.equal(state.crossing, true);
      assert.ok(state.behavior === "stoop-start" || state.behavior === "dive");
      previous = state.x;
    }
    assert.ok(previous > 1.4, "passa por inteiro, até sumir na direita");
  });
  it("when crossing, should be very quick (about half a second) and speed up", () => {
    assert.ok(ENTRY_SPLIT * ENTRY_SECONDS < 0.6, "o cruzamento dura cerca de meio segundo");
    const first = entryState(ENTRY_SPLIT * 0.01, base).x - entryState(0, base).x;
    const last = entryState(ENTRY_SPLIT * 0.999, base).x - entryState(ENTRY_SPLIT * 0.989, base).x;
    assert.ok(last > first, "acelera no mergulho");
  });
  it("when the falcon is gone, should stay out of sight for a moment before showing up", () => {
    const hidden = entryState((ENTRY_SPLIT + ENTRY_APPEAR) / 2, base);
    assert.equal(hidden.opacity, 0);
    assert.ok(hidden.x > 1.4);
    assert.ok(ENTRY_APPEAR > ENTRY_SPLIT);
  });
  it("when coming back, should come from far away, small and transparent, towards the screen, for a long time, to the hero spot", () => {
    assert.ok((1 - ENTRY_APPEAR) * ENTRY_SECONDS > 3, "a volta do fundo leva mais de três segundos");
    const first = entryState(ENTRY_APPEAR + 0.001, base);
    assert.ok(first.z < -25 && first.opacity < 0.05, "no fundo e quase invisível");
    assert.equal(first.crossing, false);
    let depth = -Infinity;
    let opacity = -Infinity;
    for (let i = 0; i <= 100; i++) {
      const state = entryState(ENTRY_APPEAR + (i / 100) * (1 - ENTRY_APPEAR), base);
      assert.ok(state.z >= depth - 1e-9 && state.opacity >= opacity - 1e-9, "só vem para a frente e ganha opacidade");
      depth = state.z;
      opacity = state.opacity;
    }
    assert.equal(entryState(ENTRY_APPEAR + 0.001, base).turn, 0, "vem de bico para a tela");
    assert.equal(entryState(1, base).turn, 1, "no final já está na diagonal do hero");
    const end = entryState(1, base);
    assert.ok(Math.abs(end.z) < 1e-9 && end.opacity === 1 && end.x === base.x && end.y === base.y);
  });
  it("when coming back, should dive in attack position, then brake and open the wings in attack preparation", () => {
    assert.equal(entryState(ENTRY_APPEAR + 0.001, base).behavior, "dive");
    assert.equal(entryState(1, base).behavior, "attack-prep");
    const at = (u: number) => entryState(ENTRY_APPEAR + u * (1 - ENTRY_APPEAR), base);
    assert.ok(at(APPROACH_ATTACK_UNTIL - 0.01).behavior === "dive" && at(APPROACH_ATTACK_UNTIL + 0.01).behavior === "attack-prep");
    const early = at(0.1).z - at(0).z;
    const late = at(1).z - at(0.9).z;
    assert.ok(late < early / 4, "freia ao chegar: anda bem menos no final que no começo");
    assert.equal(at(0.5).turn, 0, "ainda seguindo a linha do voo no meio da descida");
  });
  it("when coming back, should descend diagonally from the upper left, not straight at the screen", () => {
    const start = entryState(ENTRY_APPEAR + 0.001, base);
    assert.ok(start.x < base.x - 1 && start.y > base.y + 0.5, "surge no alto à esquerda");
    let x = -Infinity;
    let y = Infinity;
    for (let i = 0; i <= 100; i++) {
      const state = entryState(ENTRY_APPEAR + (i / 100) * (1 - ENTRY_APPEAR), base);
      assert.ok(state.x >= x - 1e-9 && state.y <= y + 1e-9, "anda para a direita e para baixo");
      x = state.x;
      y = state.y;
    }
  });
  it("when tearing, should follow the falcon and finish the whole width once it is gone", () => {
    assert.ok(cutReach(0, base) < 0.05);
    assert.ok(cutReach(ENTRY_SPLIT / 2, base) > 0.1 && cutReach(ENTRY_SPLIT / 2, base) < 0.95);
    assert.equal(cutReach(0.6, base), 1);
  });
  it("when drawing the halves, should join them at the middle with no tear and part them off the screen when open", () => {
    const whole = cutPolygons(0, 0);
    assert.ok(whole.upper.startsWith("polygon(") && whole.lower.startsWith("polygon("));
    assert.ok(whole.upper.includes("50.00%"), "sem rasgo, as metades se encontram no meio");
    assert.notEqual(cutPolygons(0.5, 0).upper, whole.upper, "o rasgo muda o recorte");
    const open = cutPolygons(1, 1);
    assert.ok(open.upper.includes("-1.00%") && open.lower.includes("101.00%"), "abertas, saem da tela");
  });
});

describe("flow between key frames", () => {
  const path = [key(0, { x: -1 }), key(0.5, { x: 0.2 }), key(1, { x: 1 })];
  it("when sampling, should pass exactly through each key frame and end at rest", () => {
    assert.ok(Math.abs(sampleFlow(path, 0.5).x - 0.2) < 1e-9);
    assert.equal(sampleFlow(path, 1).x, 1);
    assert.equal(sampleFlow(path, 0).x, -1);
    const nearEnd = sampleFlow(path, 0.999).x;
    assert.ok(Math.abs(1 - nearEnd) < 1e-3, "chega ao fim sem velocidade");
  });
  it("when the path only moves one way, should never overshoot or go back (no bouncing)", () => {
    let previous = -Infinity;
    for (let i = 0; i <= 200; i++) {
      const x = sampleFlow(path, i / 200).x;
      assert.ok(x >= previous - 1e-9 && x <= 1 + 1e-9, `recuou ou passou do ponto em ${i / 200}`);
      previous = x;
    }
  });
  it("when crossing a key frame, should not stop there", () => {
    const before = sampleFlow(path, 0.49).x;
    const after = sampleFlow(path, 0.51).x;
    assert.ok((after - before) / 0.02 > 0.5, "velocidade no quadro-chave");
  });
});

describe("heading", () => {
  it("when flying left, should face left (beak towards the destination)", () => {
    const heading = headingFromVelocity(-1, 0, 0, -1)!;
    assert.ok(Math.abs(heading.ry - Math.PI / 2) < 1e-9 && Math.abs(heading.rx) < 1e-9);
  });
  it("when flying right, should face right; and when diving, should point the nose down", () => {
    assert.ok(Math.abs(headingFromVelocity(1, 0, 0, 1)!.ry + Math.PI / 2) < 1e-9);
    assert.ok(headingFromVelocity(0.3, -1, 0, 1)!.rx < -0.5);
  });
  it("when flying straight at the camera, should lean to the given side instead of showing only the chest", () => {
    const heading = headingFromVelocity(0, 0, 1, -1)!;
    assert.ok(heading.ry > 1.7 && heading.ry < 2.9);
  });
  it("when scrolling back up, should face the opposite way of the way down", () => {
    const down = headingFromVelocity(1, -0.2, 0, 1)!;
    const up = headingFromVelocity(-1, 0.2, 0, -1)!;
    assert.ok(Math.abs(angleDelta(down.ry, up.ry)) > 2.5, "vira de frente para o outro destino");
    assert.ok(down.rx < 0 && up.rx > 0);
  });
  it("when not moving, should have no heading", () => {
    assert.equal(headingFromVelocity(0, 0, 0, 1), null);
  });
  it("when turning, should take the shortest way round", () => {
    assert.ok(Math.abs(angleDelta(3, -3) - (2 * Math.PI - 6)) < 1e-9);
    assert.equal(angleDelta(1, 1), 0);
  });
});

describe("groupByLine", () => {
  it("when words share almost the same height, should put them on the same line", () => {
    assert.deepEqual(groupByLine([0, 1, 0, 30, 31, 61]), [[0, 1, 2], [3, 4], [5]]);
  });
  it("when there are no words, should return no lines", () => {
    assert.deepEqual(groupByLine([]), []);
  });
});
