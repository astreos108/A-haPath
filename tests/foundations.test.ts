/**
 * Foundations fixture tests — structural graph validation.
 *
 * Verifies that both biologyFoundations and mathFoundations are:
 *   - structurally valid (no dangling refs, no duplicate IDs, no self-loops,
 *     no blank connector questions)
 *   - non-trivial (expected concept and connector counts)
 *   - properly set to pending review
 *   - non-linear (at least one concept with multiple outgoing connectors)
 *   - reachable from a known start concept (foundational path exists)
 *
 * Authored by Kiro. Run `npm test` to confirm passing status.
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { biologyFoundations, mathFoundations } from "../src/fixtures/foundations.ts";
import { validateTextbook } from "../src/domain/textbook.ts";
import { projectConceptGraph } from "../src/projections/concept-graph.ts";
import type { Textbook } from "../src/domain/textbook.ts";
import type { ConceptId } from "../src/core/identifiers.ts";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Returns the set of concept IDs reachable from startId by following
 * connectors (BFS), including startId itself.
 */
function reachableFrom(textbook: Textbook, startId: ConceptId): Set<string> {
  const adjacency = new Map<string, string[]>();
  for (const c of textbook.connectors) {
    const list = adjacency.get(c.sourceConceptId) ?? [];
    list.push(c.destinationConceptId);
    adjacency.set(c.sourceConceptId, list);
  }

  const visited = new Set<string>();
  const queue: string[] = [startId];
  while (queue.length > 0) {
    const current = queue.shift()!;
    if (visited.has(current)) continue;
    visited.add(current);
    for (const next of adjacency.get(current) ?? []) {
      if (!visited.has(next)) queue.push(next);
    }
  }
  return visited;
}

/**
 * Returns the number of outgoing connectors for each concept ID.
 */
function outgoingCounts(textbook: Textbook): Map<string, number> {
  const counts = new Map<string, number>();
  for (const c of textbook.connectors) {
    counts.set(c.sourceConceptId, (counts.get(c.sourceConceptId) ?? 0) + 1);
  }
  return counts;
}

// ---------------------------------------------------------------------------
// Shared structural invariants — run against both fixtures
// ---------------------------------------------------------------------------

describe("biologyFoundations — structural validity", () => {
  it("passes validateTextbook with zero issues", () => {
    const issues = validateTextbook(biologyFoundations);
    assert.deepEqual(
      issues,
      [],
      `Expected no validation issues; got: ${issues.map((i) => i.message).join("; ")}`,
    );
  });

  it("reviewStatus is pending (AI-draft gate is intact)", () => {
    assert.equal(biologyFoundations.reviewStatus, "pending");
  });

  it("has at least 8 concepts", () => {
    assert.ok(
      biologyFoundations.concepts.length >= 8,
      `Expected ≥8 concepts; got ${biologyFoundations.concepts.length}`,
    );
  });

  it("has at least 8 connectors", () => {
    assert.ok(
      biologyFoundations.connectors.length >= 8,
      `Expected ≥8 connectors; got ${biologyFoundations.connectors.length}`,
    );
  });

  it("every connector question is non-blank", () => {
    for (const conn of biologyFoundations.connectors) {
      assert.ok(
        conn.question.trim().length > 0,
        `Connector "${conn.id}" has a blank question`,
      );
    }
  });

  it("no connector is a self-loop", () => {
    for (const conn of biologyFoundations.connectors) {
      assert.notEqual(
        conn.sourceConceptId,
        conn.destinationConceptId,
        `Connector "${conn.id}" loops to itself`,
      );
    }
  });

  it("all concept IDs referenced by connectors exist in concepts array", () => {
    const ids = new Set(biologyFoundations.concepts.map((c) => c.id));
    for (const conn of biologyFoundations.connectors) {
      assert.ok(ids.has(conn.sourceConceptId), `Source "${conn.sourceConceptId}" not in concepts`);
      assert.ok(ids.has(conn.destinationConceptId), `Dest "${conn.destinationConceptId}" not in concepts`);
    }
  });

  it("all fact IDs referenced by concepts exist in facts array", () => {
    const ids = new Set(biologyFoundations.facts.map((f) => f.id));
    for (const concept of biologyFoundations.concepts) {
      for (const fid of concept.factIds) {
        assert.ok(ids.has(fid), `Concept "${concept.id}" references unknown fact "${fid}"`);
      }
    }
  });

  it("all resource IDs referenced by concepts exist in resources array", () => {
    const ids = new Set(biologyFoundations.resources.map((r) => r.id));
    for (const concept of biologyFoundations.concepts) {
      for (const rid of concept.resourceIds) {
        assert.ok(ids.has(rid), `Concept "${concept.id}" references unknown resource "${rid}"`);
      }
    }
  });

  it("all tool IDs referenced by objectives exist in tools array", () => {
    const ids = new Set(biologyFoundations.tools.map((t) => t.id));
    for (const obj of biologyFoundations.objectives) {
      for (const tid of obj.requiredToolIds) {
        assert.ok(ids.has(tid), `Objective "${obj.id}" references unknown tool "${tid}"`);
      }
    }
  });

  it("no duplicate concept IDs", () => {
    const ids = biologyFoundations.concepts.map((c) => c.id);
    const unique = new Set(ids);
    assert.equal(unique.size, ids.length, "Duplicate concept IDs found");
  });

  it("no duplicate connector IDs", () => {
    const ids = biologyFoundations.connectors.map((c) => c.id);
    const unique = new Set(ids);
    assert.equal(unique.size, ids.length, "Duplicate connector IDs found");
  });

  it("no duplicate fact IDs", () => {
    const ids = biologyFoundations.facts.map((f) => f.id);
    const unique = new Set(ids);
    assert.equal(unique.size, ids.length, "Duplicate fact IDs found");
  });
});

describe("biologyFoundations — graph topology", () => {
  it("at least one concept has two or more outgoing connectors (non-linear branching)", () => {
    const counts = outgoingCounts(biologyFoundations);
    const hasBranch = [...counts.values()].some((n) => n >= 2);
    assert.ok(hasBranch, "Expected at least one concept with ≥2 outgoing connectors");
  });

  it("cells-and-needs concept is reachable from itself and can reach alveolar-diffusion", () => {
    const startId = biologyFoundations.concepts.find(
      (c) => c.id === "bf-concept-cells-and-needs",
    )?.id;
    assert.ok(startId, "bf-concept-cells-and-needs should exist");

    const reachable = reachableFrom(biologyFoundations, startId as ConceptId);
    assert.ok(
      reachable.has("bf-concept-alveolar-diffusion"),
      "bf-concept-alveolar-diffusion should be reachable from cells-and-needs",
    );
    assert.ok(
      reachable.has("bf-concept-bohr-unloading"),
      "bf-concept-bohr-unloading should be reachable from cells-and-needs",
    );
  });

  it("all 8 biology concepts are reachable from cells-and-needs", () => {
    const startId = biologyFoundations.concepts.find(
      (c) => c.id === "bf-concept-cells-and-needs",
    )?.id as ConceptId;
    const reachable = reachableFrom(biologyFoundations, startId);
    assert.equal(
      reachable.size,
      biologyFoundations.concepts.length,
      `Expected all ${biologyFoundations.concepts.length} concepts reachable; got ${reachable.size}`,
    );
  });

  it("project concept graph produces correct node and edge counts", () => {
    const graph = projectConceptGraph(biologyFoundations);
    assert.equal(graph.nodes.length, biologyFoundations.concepts.length);
    assert.equal(graph.edges.length, biologyFoundations.connectors.length);
    assert.ok(graph.edges.every((e) => e.question.trim().length > 0));
  });

  it("contains a cycle (confirms pedagogical cycles are preserved, not stripped)", () => {
    // bohr-unloading → cells-and-needs is a deliberate cycle
    const hasBohrToCells = biologyFoundations.connectors.some(
      (c) =>
        c.sourceConceptId === "bf-concept-bohr-unloading" &&
        c.destinationConceptId === "bf-concept-cells-and-needs",
    );
    assert.ok(hasBohrToCells, "Expected cycle: bohr-unloading → cells-and-needs");
  });
});

// ---------------------------------------------------------------------------
// Math foundations
// ---------------------------------------------------------------------------

describe("mathFoundations — structural validity", () => {
  it("passes validateTextbook with zero issues", () => {
    const issues = validateTextbook(mathFoundations);
    assert.deepEqual(
      issues,
      [],
      `Expected no validation issues; got: ${issues.map((i) => i.message).join("; ")}`,
    );
  });

  it("reviewStatus is pending (AI-draft gate is intact)", () => {
    assert.equal(mathFoundations.reviewStatus, "pending");
  });

  it("has at least 6 concepts", () => {
    assert.ok(
      mathFoundations.concepts.length >= 6,
      `Expected ≥6 concepts; got ${mathFoundations.concepts.length}`,
    );
  });

  it("has at least 6 connectors", () => {
    assert.ok(
      mathFoundations.connectors.length >= 6,
      `Expected ≥6 connectors; got ${mathFoundations.connectors.length}`,
    );
  });

  it("every connector question is non-blank", () => {
    for (const conn of mathFoundations.connectors) {
      assert.ok(
        conn.question.trim().length > 0,
        `Connector "${conn.id}" has a blank question`,
      );
    }
  });

  it("no connector is a self-loop", () => {
    for (const conn of mathFoundations.connectors) {
      assert.notEqual(
        conn.sourceConceptId,
        conn.destinationConceptId,
        `Connector "${conn.id}" loops to itself`,
      );
    }
  });

  it("all concept IDs referenced by connectors exist in concepts array", () => {
    const ids = new Set(mathFoundations.concepts.map((c) => c.id));
    for (const conn of mathFoundations.connectors) {
      assert.ok(ids.has(conn.sourceConceptId), `Source "${conn.sourceConceptId}" not in concepts`);
      assert.ok(ids.has(conn.destinationConceptId), `Dest "${conn.destinationConceptId}" not in concepts`);
    }
  });

  it("all fact IDs referenced by concepts exist in facts array", () => {
    const ids = new Set(mathFoundations.facts.map((f) => f.id));
    for (const concept of mathFoundations.concepts) {
      for (const fid of concept.factIds) {
        assert.ok(ids.has(fid), `Concept "${concept.id}" references unknown fact "${fid}"`);
      }
    }
  });

  it("all resource IDs referenced by concepts exist in resources array", () => {
    const ids = new Set(mathFoundations.resources.map((r) => r.id));
    for (const concept of mathFoundations.concepts) {
      for (const rid of concept.resourceIds) {
        assert.ok(ids.has(rid), `Concept "${concept.id}" references unknown resource "${rid}"`);
      }
    }
  });

  it("all tool IDs referenced by objectives exist in tools array", () => {
    const ids = new Set(mathFoundations.tools.map((t) => t.id));
    for (const obj of mathFoundations.objectives) {
      for (const tid of obj.requiredToolIds) {
        assert.ok(ids.has(tid), `Objective "${obj.id}" references unknown tool "${tid}"`);
      }
    }
  });

  it("no duplicate concept IDs", () => {
    const ids = mathFoundations.concepts.map((c) => c.id);
    const unique = new Set(ids);
    assert.equal(unique.size, ids.length, "Duplicate concept IDs found");
  });

  it("no duplicate connector IDs", () => {
    const ids = mathFoundations.connectors.map((c) => c.id);
    const unique = new Set(ids);
    assert.equal(unique.size, ids.length, "Duplicate connector IDs found");
  });

  it("no duplicate fact IDs", () => {
    const ids = mathFoundations.facts.map((f) => f.id);
    const unique = new Set(ids);
    assert.equal(unique.size, ids.length, "Duplicate fact IDs found");
  });
});

describe("mathFoundations — graph topology", () => {
  it("at least one concept has two or more outgoing connectors (non-linear branching)", () => {
    const counts = outgoingCounts(mathFoundations);
    const hasBranch = [...counts.values()].some((n) => n >= 2);
    assert.ok(hasBranch, "Expected at least one concept with ≥2 outgoing connectors");
  });

  it("functions concept is reachable from itself and can reach derivative", () => {
    const startId = mathFoundations.concepts.find(
      (c) => c.id === "mf-concept-functions",
    )?.id;
    assert.ok(startId, "mf-concept-functions should exist");

    const reachable = reachableFrom(mathFoundations, startId as ConceptId);
    assert.ok(
      reachable.has("mf-concept-derivative"),
      "mf-concept-derivative should be reachable from functions",
    );
    assert.ok(
      reachable.has("mf-concept-derivative-interpretation"),
      "mf-concept-derivative-interpretation should be reachable from functions",
    );
  });

  it("all 6 math concepts are reachable from functions", () => {
    const startId = mathFoundations.concepts.find(
      (c) => c.id === "mf-concept-functions",
    )?.id as ConceptId;
    const reachable = reachableFrom(mathFoundations, startId);
    assert.equal(
      reachable.size,
      mathFoundations.concepts.length,
      `Expected all ${mathFoundations.concepts.length} concepts reachable; got ${reachable.size}`,
    );
  });

  it("project concept graph produces correct node and edge counts", () => {
    const graph = projectConceptGraph(mathFoundations);
    assert.equal(graph.nodes.length, mathFoundations.concepts.length);
    assert.equal(graph.edges.length, mathFoundations.connectors.length);
    assert.ok(graph.edges.every((e) => e.question.trim().length > 0));
  });

  it("contains a cycle back to functions (interpretation → functions)", () => {
    const hasCycle = mathFoundations.connectors.some(
      (c) =>
        c.sourceConceptId === "mf-concept-derivative-interpretation" &&
        c.destinationConceptId === "mf-concept-functions",
    );
    assert.ok(hasCycle, "Expected cycle: derivative-interpretation → functions");
  });

  it("derivative concept can reach average-rate (bidirectional path exists)", () => {
    const startId = "mf-concept-derivative" as ConceptId;
    const reachable = reachableFrom(mathFoundations, startId);
    assert.ok(
      reachable.has("mf-concept-average-rate"),
      "mf-concept-average-rate should be reachable from derivative via cycle",
    );
  });
});

// ---------------------------------------------------------------------------
// Cross-fixture: facts may be shared across concepts (domain rule)
// ---------------------------------------------------------------------------

describe("both fixtures — shared facts rule", () => {
  it("biologyFoundations: a fact is referenced by more than one concept (facts are reusable)", () => {
    const factUsage = new Map<string, number>();
    for (const concept of biologyFoundations.concepts) {
      for (const fid of concept.factIds) {
        factUsage.set(fid, (factUsage.get(fid) ?? 0) + 1);
      }
    }
    const sharedFact = [...factUsage.entries()].some(([, count]) => count > 1);
    assert.ok(sharedFact, "Expected at least one fact to be referenced by multiple biology concepts");
  });

  it("mathFoundations: a fact is referenced by more than one concept (facts are reusable)", () => {
    const factUsage = new Map<string, number>();
    for (const concept of mathFoundations.concepts) {
      for (const fid of concept.factIds) {
        factUsage.set(fid, (factUsage.get(fid) ?? 0) + 1);
      }
    }
    const sharedFact = [...factUsage.entries()].some(([, count]) => count > 1);
    assert.ok(sharedFact, "Expected at least one fact to be referenced by multiple math concepts");
  });
});
