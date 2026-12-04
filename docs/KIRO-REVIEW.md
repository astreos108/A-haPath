# KIRO-REVIEW.md — Scaffold Review

**Author:** Kiro CLI  
**Date:** 2026-12-02  
**Scope:** Objective skill/content/tool model and learner-route projection semantics.  
**Basis:** Local read of `src/domain/textbook.ts`, `src/projections/concept-graph.ts`, `tests/graph.test.ts`, `docs/KIRO-BUILD-LOG.md`, `README.md`, and direct execution of `npm run check` and `npm test`.

---

## Verified facts (confirmed by tool output)

**`npm run check` exits 0.** `tsc --noEmit` with strict, NodeNext, `noUnusedLocals`, `noUnusedParameters`, and `exactOptionalPropertyTypes` all pass. The dependency rule is enforced structurally: `src/domain/` imports only from `src/core/`; no framework or vendor type leaks in.

**27 tests pass, 0 failures.** Output from `npm test`:

```
# tests 27
# pass  27
# fail  0
```

This covers domain validation, the publish workflow (review gate, save-before-emit ordering, failure paths), graph projection completeness, and learner-route semantics.

**Fixtures are correctly marked pending.** Codex corrected Kiro's initial `reviewStatus: "approved"` on both fixtures to `"pending"`. This is the right state: AI-drafted content requires explicit educator action before publication. The `publish-textbook.test.ts` file asserts `mathTextbook.reviewStatus === "pending"` and confirms the workflow rejects it.

**Fick's Law re-classified.** Kiro originally labelled Fick's Law as `kind: "axiom"`. Codex corrected it to `"atomicKnowledge"`. This is accurate: Fick's Law is an empirically derived relationship, not a mathematical axiom accepted without derivation. The distinction matters for how a learner inspects provenance.

---

## Objective skill/content/tool model — assessment

The model is structurally sound and covers the stated requirements.

**What it gets right:**

- `Objective.skill` is a free-text string rather than an enum. This is intentionally flexible: "Interpret", "Calculate", "Derive", "Apply" are all valid and distinguishable by content without over-constraining future author vocabulary.
- `requiredToolIds` creates a concrete, validated link between an objective and the specific tools a learner must use to demonstrate it. The `objectiveDanglingTool` check in `validateTextbook` enforces referential integrity at publish time. An educator cannot accidentally reference a tool that does not exist in the textbook.
- `appliedFactIds` is similarly validated. Declaring which facts an objective exercises is useful for authors building assessment activities and for future AI suggestions about what to review before attempting an objective.
- Both biology objectives and all three math objectives use tool-backed `requiredToolIds` as intended by the spec. The math `Interpret` objective also references the graphing tool, which correctly captures that graphical reasoning is a required mode of demonstration, not just algebraic manipulation.

**One gap worth noting for future work:**

There is currently no field that records whether a learner has demonstrated a given objective. `Objective` describes what must be shown; the learner's toolbox evidence (the `Toolbox` concept from `CONTEXT.md`) is not yet modelled. The projection explicitly guards against this confusion — `projectLearnerRoute` carries a comment that visiting a concept is exposure, not evidence of demonstrated skill — but the domain has no `ToolboxEntry` or equivalent type yet. When that is added, the dependency rule requires it to live in domain or a separate learner-data module, not in the projection.

---

## Learner-route projection semantics — assessment

Codex's rewrite of `projectLearnerRoute` is a meaningful improvement over Kiro's original design, and the semantic difference matters.

**Kiro's original** accepted `visitedConceptIds: ConceptId[]` and inferred edges by checking whether both endpoints of a connector appeared in the visited set. This was incorrect: a learner could visit concept A and concept B via completely different paths, and the projection would draw the connector between them even if the learner never traversed it.

**Codex's replacement** accepts `steps: JourneyStep[]`, where each step records the concept arrived at and optionally the specific connector used to get there. The projection draws only edges that correspond to recorded connector choices. It validates that the declared connector actually connects the declared source to the declared destination and throws rather than silently corrupting the graph if a step is inconsistent.

This is the correct model for the product: the learning journey is the learner's actual route, including which questions they chose to follow, not a post-hoc inference from which concepts they happened to visit.

**Test coverage confirms the semantics:**

- Visiting all concept nodes without any `viaConnectorId` produces a graph with zero edges, confirming that exposure alone draws no connections.
- Recording a cycle (A→B via forward connector, then B→A via back connector) draws exactly those two edges in the right order.
- An unchosen connector between two visited concepts does not appear in the route graph.
- An invalid or mismatched connector ID throws rather than silently ignoring the error.

**One minor observation:** `projectLearnerRoute` throws `Error` for unknown concepts or mismatched connectors. For a future UI caller, a structured error type (similar to `ValidationIssue`) would make it easier to surface a recoverable error message rather than catch a generic Error. This is a low-priority improvement, not a correctness problem.

---

## Remaining issues

None that block the current foundation. Items worth tracking for future work:

1. **No `ToolboxEntry` domain type.** The learner toolbox (demonstrated skills with evidence) is described in `CONTEXT.md` and noted in `src/features/README.md`, but the domain has no type for it. The projection correctly avoids conflating exposure with mastery, but there is nothing yet to record mastery.

2. **Event-sink and save are not atomic.** The README correctly documents this: a save succeeds, then the event emit may fail, leaving the book saved but the publication fact unrecorded. A production adapter needs an outbox or two-phase commit. This is a known and recorded limitation, not a defect in the current in-memory setup.

3. **`Principle` type is present in `Textbook` but absent from fixtures.** Both fixtures have `principles: []`. This is fine — empty arrays are valid — but no test currently exercises a `Principle` with actual content. The `danglingPrincipleReference` validation path is covered by the graph test via inline construction. A fixture with at least one principle would make the type easier to work with as authors start using it.

4. **Fick's Law provenance gap.** The statement now correctly says `atomicKnowledge`, but the provenance string still says "(Adolf Fick, 1855)" without a URL or accessible primary source. For a platform that lets students inspect the basis of any claim, a more concrete provenance (a textbook citation or stable URL) would serve the stated product goal better. This is a content quality issue for educator review, not a code defect.

---

## Deferred UI and runtime work (not reviewed here)

The following are explicitly out of scope for this review and are recorded only to avoid future confusion:

- React/Next.js concept surface, left rail, right panel
- Real `GuidanceProvider` adapter (no AI provider is connected)
- Highlight-to-AI questioning action
- Database persistence adapter
- Vercel deployment
- Full respiratory acid-base and calculus content
- Spaced review scheduling
- Author review queue UI
- Learner toolbox and skill-evidence model

---

## Summary

The scaffold is structurally correct and all 27 tests pass. The objective model enforces tool and fact references at validation time and correctly separates skill declaration from skill demonstration. The learner-route projection records actual connector choices rather than inferring traversal from visited sets — the right semantic for a product whose purpose is to preserve the learner's actual journey. The main gap is the absence of a `ToolboxEntry` domain type to close the loop between objective declaration and demonstrated mastery.

No source files were modified in the course of this review. Codex fixes are attributed in `docs/KIRO-BUILD-LOG.md`.
