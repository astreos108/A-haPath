# Requirements — Interactive Textbooks

## Context

A-haPath is a question-led interactive textbook platform for undergraduate students. This spec covers the foundational domain model and infrastructure required before any UI or live AI integration.

## Functional requirements

### FR-1 Textbook structure
- A textbook owns a named collection of facts, learning tools, concepts, connectors, objectives, resources, and topics.
- A textbook has a unique identifier and a `reviewStatus` of `"pending"` or `"approved"`.
- A textbook may contain multiple topics; a topic groups related concepts.

### FR-2 Facts
- A fact has a unique ID, a kind (`axiom` or `atomicKnowledge`), a human-readable statement, a provenance string, and a list of explicit assumptions.
- An axiom is a starting assumption accepted without derivation in this context.
- Atomic knowledge is a previously established result reused without reconstructing its derivation here.
- Multiple concepts may reference the same fact.

### FR-3 Concepts
- A concept has a unique ID, a title, a body explanation, a list of fact IDs it draws on, and a list of resource IDs.
- A concept belongs to exactly one textbook.
- Concepts are the navigable unit: students arrive at and leave concepts via connectors.

### FR-4 Connectors
- A connector has a unique ID, a non-blank natural-language question label, a source concept ID, and a destination concept ID.
- Connectors may form cycles. Pedagogically useful return paths are allowed; the domain does not enforce DAG topology.
- Self-loops (source == destination) are invalid.

### FR-5 Learning tools and objectives
- A learning tool (formula, diagram, model, procedure) has a unique ID, a name, and a description.
- An objective specifies: the skill to demonstrate, the content it applies to, and one or more required learning tool IDs.
- An objective may also reference fact IDs that the skill applies to.

### FR-6 Validation
The domain validates a textbook and returns all issues as a structured list. Issues cover:
- Duplicate IDs (facts, concepts, connectors, tools, objectives, resources, topics)
- Dangling fact references in concepts
- Dangling resource references in concepts
- Dangling fact references in objectives
- Dangling tool references in objectives
- Blank connector questions
- Self-loop connectors
- Connectors whose source or destination concept ID does not belong to this textbook

### FR-7 Publish workflow
- `publishTextbook` accepts a textbook and runs validation.
- If validation fails, no data is saved and the caller receives the list of issues.
- If the textbook `reviewStatus` is not `"approved"`, publication is refused with an explicit error.
- If validation passes and status is approved, the textbook is saved through a `TextbookRepository` contract.
- After a successful save, a `TextbookPublished` fact is emitted to an `EventSink`.
- Repository and event-sink errors propagate to the caller; they are not silently swallowed.

### FR-8 Concept graph projection
- `projectConceptGraph` derives all nodes (concepts) and labeled edges (connectors) for a full textbook.
- `projectLearnerRoute` accepts a textbook and an ordered list of visited concept IDs; it returns the sub-graph of concepts and connectors actually traversed.
- Visiting a concept does not imply the learner demonstrated any skill. The projection does not assign toolbox evidence.

### FR-9 Repository and event contracts
- `TextbookRepository` has `save(textbook)` and `load(id)` methods.
- `EventSink` has a single `emit(event)` method.
- Both are interfaces; the domain does not import them.

### FR-10 Guidance contract
- `GuidanceProvider` accepts a concept graph context and a learner question, and returns a reviewable `GuidanceProposal`.
- A proposal carries a `reviewStatus` of `"pending"`.
- The Kiro CLI binary is never invoked at runtime.

## Non-functional requirements

- Pure TypeScript; no runtime dependencies.
- Strict type-checking (`strict: true`, `noEmit: true`, `NodeNext`).
- Tests use `node:test` and `node:assert/strict` only.
- Domain code has no dependency on contracts, adapters, or any framework.
