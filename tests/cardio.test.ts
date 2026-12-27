import { test } from "node:test";
import assert from "node:assert/strict";
import { cases, baseline, phases, book } from "../src/domain/cardio.ts";
import {
  initial,
  record,
  revise,
  approveVersion,
  startCase,
} from "../src/workflows/cardio.ts";
import { validateTextbook } from "../src/domain/textbook.ts";
test("isolated beats and valve sequence", () => {
  assert.deepEqual(
    phases.map((p) => p.split(" ·")[0]),
    ["Mitral opens", "Mitral closes", "Aortic opens", "Aortic closes"],
  );
  assert.ok(
    cases[0].esv > baseline.esv &&
      cases[0].edv === baseline.edv &&
      cases[1].edv > baseline.edv &&
      cases[2].esv < baseline.esv &&
      cases[3].fill > baseline.fill,
  );
  assert.equal(startCase().revealed, false);
});
test("versioned evidence and independent connectors", () => {
  assert.deepEqual(validateTextbook(book), []);
  assert.ok(book.facts.every((f) => f.provenance.startsWith("https:")));
  assert.deepEqual(initial().attempts, []);
  const s = record(initial(), {
    ...startCase(),
    answer: "Less",
    reason: "test",
    question: cases[0].question,
  });
  const next = revise(
    approveVersion(s, true),
    ["a", "b"],
    "pressure",
    "why?",
    true,
  );
  assert.equal(next.book.reviewStatus, "pending");
  assert.equal(next.book.connectors[1], book.connectors[1]);
  assert.equal(JSON.parse(JSON.stringify(next)).attempts[0].version, 1);
});

import { cardiovascular } from "../src/fixtures/cardiovascular.ts";
test("cardiac map has reusable facts, independent questions and reachable applications", () => {
  const b = cardiovascular;
  assert.deepEqual(validateTextbook(b), []);
  assert.equal(b.reviewStatus, "pending");
  for (const c of b.concepts) {
    assert.ok(c.factIds.length >= 2);
    assert.ok(b.connectors.some((q) => q.sourceConceptId === c.id));
    assert.ok(b.principles.some((p) => p.conceptIds.includes(c.id)));
  }
  const reached = new Set([b.concepts[0].id]);
  for (const _ of b.concepts)
    for (const q of b.connectors)
      if (reached.has(q.sourceConceptId)) reached.add(q.destinationConceptId);
  assert.equal(reached.size, b.concepts.length);
  assert.ok(b.objectives.every((o) => o.requiredToolIds.length));
});

import { sampleBeat, stages } from "../src/projections/heart-cycle.ts";
test("one 800 ms cycle has seven ordered landmarks and continuous pressure and volume", () => {
  assert.deepEqual(
    stages.map(([ms]) => sampleBeat(ms).i),
    [0, 1, 2, 3, 4, 5, 6],
  );
  assert.deepEqual(sampleBeat(800), sampleBeat(0));
  for (let ms = 0; ms < 800; ms++) {
    const beat = sampleBeat(ms),
      next = sampleBeat(ms + 1);
    assert.equal(beat.aortic, ms >= 55 && ms < 320);
    assert.equal(beat.mitral, ms >= 395);
    if (beat.mitral) assert.ok(next.volume >= beat.volume);
    else if (beat.aortic) assert.ok(next.volume <= beat.volume);
    else assert.equal(beat.volume, next.volume);
    assert.ok(beat.empty >= 0 && beat.empty <= 1);
    assert.ok(Math.abs(beat.pressure - next.pressure) < 2);
    assert.ok(Math.abs(beat.volume - next.volume) < 1);
  }
  assert.deepEqual(
    stages.map(([ms]) => sampleBeat(ms).volume),
    [120, 120, 75, 50, 50, 95, 105],
  );
  assert.equal(sampleBeat(170).pressure, 120);
});
