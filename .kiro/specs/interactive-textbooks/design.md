# Design — Interactive Textbooks

## Module map

```
src/
  core/
    identifiers.ts       — branded ID types (FactId, ConceptId, …)
  domain/
    textbook.ts          — all domain types + validateTextbook
  contracts/
    textbook-repository.ts — TextbookRepository, EventSink, GuidanceProvider
  workflows/
    publish-textbook.ts  — publishTextbook (validate → review gate → save → emit)
  projections/
    concept-graph.ts     — projectConceptGraph, projectLearnerRoute
  adapters/
    in-memory-textbook-repository.ts — test adapter
  guidance/
    README.md            — provider contract explanation
  features/
    README.md            — planned learner surface description
  fixtures/
    textbooks.ts         — biology and math typed fixtures
tests/
  domain.test.ts
  publish-textbook.test.ts
  graph.test.ts
```

## Type summary

### Core identifiers

Branded types prevent accidental ID substitution:

```typescript
type FactId      = string & { readonly _brand: "FactId" }
type ConceptId   = string & { readonly _brand: "ConceptId" }
type ConnectorId = string & { readonly _brand: "ConnectorId" }
type ToolId      = string & { readonly _brand: "ToolId" }
type ObjectiveId = string & { readonly _brand: "ObjectiveId" }
type ResourceId  = string & { readonly _brand: "ResourceId" }
type TopicId     = string & { readonly _brand: "TopicId" }
type TextbookId  = string & { readonly _brand: "TextbookId" }
```

### Domain types

```
Fact          id, kind("axiom"|"atomicKnowledge"), statement, provenance, assumptions[]
LearningTool  id, name, description
Resource      id, kind("video"|"activity"|"diagram"|"atlas"|"text"), label, url?
Concept       id, title, body, factIds[], resourceIds[]
Connector     id, question, sourceConceptId, destinationConceptId
Objective     id, skill, content, requiredToolIds[], appliedFactIds[]
Topic         id, name, conceptIds[]
Textbook      id, title, reviewStatus, facts[], tools[], resources[], concepts[],
              connectors[], objectives[], topics[]
ValidationIssue  kind(string), message, ids?[]
```

### Workflow

```
publishTextbook(textbook, repo, sink) → Promise<PublishResult>
PublishResult = { ok: true } | { ok: false; reason: "invalid"; issues: ValidationIssue[] }
                                     | { ok: false; reason: "notApproved" }
                                     | { ok: false; reason: "saveFailed"; error: unknown }
                                     | { ok: false; reason: "eventFailed"; error: unknown }
```

### Projections

```
ConceptNode   id, title
ConceptEdge   connectorId, question, sourceId, destinationId
ConceptGraph  nodes: ConceptNode[], edges: ConceptEdge[]

projectConceptGraph(textbook) → ConceptGraph
projectLearnerRoute(textbook, visitedConceptIds: ConceptId[]) → ConceptGraph
```

## Key design choices

**Validation returns a list, not an exception.** `validateTextbook` collects all issues before returning so the caller can present them all at once.

**No automatic approve.** `reviewStatus` is a plain `"pending" | "approved"` discriminated union on the textbook. No helper sets it to `"approved"`; that is the educator's action.

**Workflow errors are explicit, not swallowed.** If `repo.save` throws, the workflow returns `{ ok: false, reason: "saveFailed", error }`. Same for the event sink. This lets the caller log, retry, or report the failure.

**Projections are thin pure functions.** `projectConceptGraph` and `projectLearnerRoute` take immutable data and return plain objects. No class instances, no side effects.

**Fixtures are typed, not `as any`.** Each fixture is constructed by calling the domain type constructors with real values, so the compiler validates the fixture structure.

## Pending UI design (deferred)

- Left rail navigation (topic list, search)
- Central concept surface with inline highlights
- Right panel: notes, resources, AI chat
- Full graph visualization
- Learner route overlay on graph
- Highlight-to-AI questioning action
- Author review queue UI

## Codex verification corrections

Principles are modeled explicitly with fact/concept references. Learner-route projections require recorded connector choices, retaining ordered repeated visits separately from graph nodes. Visiting endpoints does not imply traversing an edge or demonstrating a skill. Draft fixtures remain pending educator review.
