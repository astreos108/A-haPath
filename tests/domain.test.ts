/**
 * Domain tests — validateTextbook invariants.
 *
 * Initial tests authored by Kiro; fixture compatibility updated by Codex.
 * Confirm passing status after running: npm test
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  factId,
  conceptId,
  connectorId,
  toolId,
  objectiveId,
  resourceId,
  topicId,
  textbookId,
} from "../src/core/identifiers.ts";
import { validateTextbook } from "../src/domain/textbook.ts";
import type { Textbook } from "../src/domain/textbook.ts";
import { biologyTextbook, mathTextbook } from "../src/fixtures/textbooks.ts";

// ---------------------------------------------------------------------------
// Helper: build a minimal valid textbook, then override fields per test.
// ---------------------------------------------------------------------------

function minimalTextbook(overrides: Partial<Textbook> = {}): Textbook {
  return {
    id: textbookId("test-tb"),
    title: "Test Textbook",
    reviewStatus: "approved",
    facts: [
      {
        id: factId("f1"),
        kind: "axiom",
        statement: "A test fact.",
        provenance: "Test.",
        assumptions: [],
      },
    ],
    tools: [
      {
        id: toolId("t1"),
        name: "Test Tool",
        description: "A tool for testing.",
      },
    ],
    resources: [
      {
        id: resourceId("r1"),
        kind: "text",
        label: "A test resource",
      },
    ],
    concepts: [
      {
        id: conceptId("c1"),
        title: "Concept One",
        body: "Body of concept one.",
        factIds: [factId("f1")],
        resourceIds: [resourceId("r1")],
      },
      {
        id: conceptId("c2"),
        title: "Concept Two",
        body: "Body of concept two.",
        factIds: [factId("f1")],
        resourceIds: [],
      },
    ],
    connectors: [
      {
        id: connectorId("conn1"),
        question: "What connects c1 to c2?",
        sourceConceptId: conceptId("c1"),
        destinationConceptId: conceptId("c2"),
      },
    ],
    objectives: [
      {
        id: objectiveId("obj1"),
        skill: "Apply",
        content: "Apply the test fact using the test tool.",
        requiredToolIds: [toolId("t1")],
        appliedFactIds: [factId("f1")],
      },
    ],
    principles: [],
    topics: [
      {
        id: topicId("topic1"),
        name: "Test Topic",
        conceptIds: [conceptId("c1"), conceptId("c2")],
      },
    ],
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// Fixture validity
// ---------------------------------------------------------------------------

describe("fixture textbooks", () => {
  it("biologyTextbook passes validation", () => {
    const issues = validateTextbook(biologyTextbook);
    assert.deepEqual(issues, []);
  });

  it("mathTextbook passes validation", () => {
    const issues = validateTextbook(mathTextbook);
    assert.deepEqual(issues, []);
  });
});

// ---------------------------------------------------------------------------
// Minimal valid textbook
// ---------------------------------------------------------------------------

describe("validateTextbook – valid textbook", () => {
  it("returns no issues for a minimal well-formed textbook", () => {
    const issues = validateTextbook(minimalTextbook());
    assert.deepEqual(issues, []);
  });
});

// ---------------------------------------------------------------------------
// Duplicate IDs
// ---------------------------------------------------------------------------

describe("validateTextbook – duplicate IDs", () => {
  it("reports duplicate fact ID", () => {
    const tb = minimalTextbook({
      facts: [
        { id: factId("f1"), kind: "axiom", statement: "S1", provenance: "P", assumptions: [] },
        { id: factId("f1"), kind: "axiom", statement: "S2", provenance: "P", assumptions: [] },
      ],
    });
    const issues = validateTextbook(tb);
    assert.ok(issues.some((i) => i.kind === "duplicateId" && i.ids?.includes("f1")));
  });

  it("reports duplicate concept ID", () => {
    const tb = minimalTextbook({
      concepts: [
        { id: conceptId("c1"), title: "A", body: "B", factIds: [], resourceIds: [] },
        { id: conceptId("c1"), title: "C", body: "D", factIds: [], resourceIds: [] },
      ],
      connectors: [],
    });
    const issues = validateTextbook(tb);
    assert.ok(issues.some((i) => i.kind === "duplicateId" && i.ids?.includes("c1")));
  });

  it("reports duplicate connector ID", () => {
    const tb = minimalTextbook({
      connectors: [
        {
          id: connectorId("conn1"),
          question: "Q1?",
          sourceConceptId: conceptId("c1"),
          destinationConceptId: conceptId("c2"),
        },
        {
          id: connectorId("conn1"),
          question: "Q2?",
          sourceConceptId: conceptId("c2"),
          destinationConceptId: conceptId("c1"),
        },
      ],
    });
    const issues = validateTextbook(tb);
    assert.ok(issues.some((i) => i.kind === "duplicateId" && i.ids?.includes("conn1")));
  });
});

// ---------------------------------------------------------------------------
// Dangling references
// ---------------------------------------------------------------------------

describe("validateTextbook – dangling references", () => {
  it("reports a concept referencing a fact that does not exist", () => {
    const tb = minimalTextbook({
      concepts: [
        {
          id: conceptId("c1"),
          title: "C1",
          body: "B",
          factIds: [factId("does-not-exist")],
          resourceIds: [],
        },
        {
          id: conceptId("c2"),
          title: "C2",
          body: "B",
          factIds: [],
          resourceIds: [],
        },
      ],
    });
    const issues = validateTextbook(tb);
    assert.ok(issues.some((i) => i.kind === "danglingFactRef"));
  });

  it("reports a concept referencing a resource that does not exist", () => {
    const tb = minimalTextbook({
      concepts: [
        {
          id: conceptId("c1"),
          title: "C1",
          body: "B",
          factIds: [factId("f1")],
          resourceIds: [resourceId("no-such-resource")],
        },
        {
          id: conceptId("c2"),
          title: "C2",
          body: "B",
          factIds: [],
          resourceIds: [],
        },
      ],
    });
    const issues = validateTextbook(tb);
    assert.ok(issues.some((i) => i.kind === "danglingResourceRef"));
  });

  it("allows multiple concepts to share the same fact (no issue)", () => {
    const tb = minimalTextbook({
      concepts: [
        {
          id: conceptId("c1"),
          title: "C1",
          body: "B",
          factIds: [factId("f1")],
          resourceIds: [],
        },
        {
          id: conceptId("c2"),
          title: "C2",
          body: "B",
          factIds: [factId("f1")],
          resourceIds: [],
        },
      ],
    });
    const issues = validateTextbook(tb);
    assert.deepEqual(issues, []);
  });
});

// ---------------------------------------------------------------------------
// Connector rules
// ---------------------------------------------------------------------------

describe("validateTextbook – connector rules", () => {
  it("reports a blank connector question", () => {
    const tb = minimalTextbook({
      connectors: [
        {
          id: connectorId("conn1"),
          question: "   ",
          sourceConceptId: conceptId("c1"),
          destinationConceptId: conceptId("c2"),
        },
      ],
    });
    const issues = validateTextbook(tb);
    assert.ok(issues.some((i) => i.kind === "blankConnectorQuestion"));
  });

  it("reports a self-loop connector", () => {
    const tb = minimalTextbook({
      connectors: [
        {
          id: connectorId("conn1"),
          question: "Can a concept loop to itself?",
          sourceConceptId: conceptId("c1"),
          destinationConceptId: conceptId("c1"),
        },
      ],
    });
    const issues = validateTextbook(tb);
    assert.ok(issues.some((i) => i.kind === "selfLoopConnector"));
  });

  it("reports a connector whose source concept is not in this textbook", () => {
    const tb = minimalTextbook({
      connectors: [
        {
          id: connectorId("conn1"),
          question: "Where does this come from?",
          sourceConceptId: conceptId("foreign-concept"),
          destinationConceptId: conceptId("c2"),
        },
      ],
    });
    const issues = validateTextbook(tb);
    assert.ok(issues.some((i) => i.kind === "connectorConceptNotOwned"));
  });

  it("allows a legal cycle (c1→c2 and c2→c1) without issues", () => {
    const tb = minimalTextbook({
      connectors: [
        {
          id: connectorId("fwd"),
          question: "Forward question?",
          sourceConceptId: conceptId("c1"),
          destinationConceptId: conceptId("c2"),
        },
        {
          id: connectorId("back"),
          question: "Return question?",
          sourceConceptId: conceptId("c2"),
          destinationConceptId: conceptId("c1"),
        },
      ],
    });
    const issues = validateTextbook(tb);
    assert.deepEqual(issues, []);
  });
});

// ---------------------------------------------------------------------------
// Objective rules
// ---------------------------------------------------------------------------

describe("validateTextbook – objective rules", () => {
  it("reports an objective referencing a tool that does not exist", () => {
    const tb = minimalTextbook({
      objectives: [
        {
          id: objectiveId("obj1"),
          skill: "Use",
          content: "Use a missing tool.",
          requiredToolIds: [toolId("no-such-tool")],
          appliedFactIds: [],
        },
      ],
    });
    const issues = validateTextbook(tb);
    assert.ok(issues.some((i) => i.kind === "objectiveDanglingTool"));
  });

  it("reports an objective referencing a fact that does not exist", () => {
    const tb = minimalTextbook({
      objectives: [
        {
          id: objectiveId("obj1"),
          skill: "Apply",
          content: "Apply a missing fact.",
          requiredToolIds: [toolId("t1")],
          appliedFactIds: [factId("ghost-fact")],
        },
      ],
    });
    const issues = validateTextbook(tb);
    assert.ok(issues.some((i) => i.kind === "objectiveDanglingFact"));
  });
});

// ---------------------------------------------------------------------------
// All issues are returned, not just the first
// ---------------------------------------------------------------------------

describe("validateTextbook – returns all issues", () => {
  it("returns multiple issues when multiple problems exist", () => {
    const tb = minimalTextbook({
      concepts: [
        {
          id: conceptId("c1"),
          title: "C1",
          body: "B",
          factIds: [factId("missing-fact")],
          resourceIds: [resourceId("missing-resource")],
        },
        {
          id: conceptId("c2"),
          title: "C2",
          body: "B",
          factIds: [],
          resourceIds: [],
        },
      ],
      connectors: [
        {
          id: connectorId("conn1"),
          question: "",
          sourceConceptId: conceptId("c1"),
          destinationConceptId: conceptId("c1"),
        },
      ],
    });
    const issues = validateTextbook(tb);
    assert.ok(issues.length >= 3, `Expected at least 3 issues, got ${issues.length}`);
  });
});
