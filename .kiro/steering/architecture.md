# Architecture Steering — A-haPath

## Dependency rule (enforced, non-negotiable)

```
Features → Workflows, Projections
Workflows → Domain, Guidance, Contracts
Guidance → Domain, Contracts
Projections → Domain
Adapters → Contracts
Domain → Core
```

No layer may import from a layer above it. The domain must not import React, any database SDK, any AI provider SDK, or any analytics library.

## Module responsibilities

| Layer | Directory | Responsibility |
|---|---|---|
| Core | `src/core/` | Branded identifier types. No business logic. |
| Domain | `src/domain/` | Durable truth, invariants, validation. Pure TypeScript. |
| Contracts | `src/contracts/` | Narrow interfaces for persistence and AI guidance. No vendor code. |
| Workflows | `src/workflows/` | Mutation boundary. Validates, persists via contracts, emits facts. |
| Projections | `src/projections/` | Read-only derived state from domain data. |
| Adapters | `src/adapters/` | Implement contracts. In-memory for tests; real providers later. |
| Guidance | `src/guidance/` | Runtime AI guidance contract. Provider-independent. |
| Features | `src/features/` | Planned learner UI surfaces. No implementation yet. |
| Fixtures | `src/fixtures/` | Typed test data for domain and workflow tests. |

## Key design decisions

**No event-sourcing framework.** A `TextbookPublished` fact is emitted to a narrow `EventSink` interface after a successful save. This records the meaningful fact without committing to an event-store infrastructure.

**Pedagogical cycles are allowed.** The domain does not assert DAG topology. A student may legitimately return to a concept (e.g., revisit hemoglobin after learning the Bohr effect). Connectors may form cycles. The projection derives the full graph without enforcing acyclicity.

**Facts are shared, not duplicated.** Multiple concepts may reference the same `FactId`. The fact itself lives once; concepts point to it.

**Validation returns structured issues.** `validateTextbook` returns `ValidationIssue[]`, not a thrown exception, so callers can present all problems at once rather than stopping at the first.

**AI guidance is replaceable.** `GuidanceProvider` in `src/contracts/` takes a concept graph context and returns a reviewable proposal. The workflow enforces review before the proposal affects durable state. The Kiro CLI binary is never called at runtime.

**Review gate is structural.** `publishTextbook` checks `reviewStatus === "approved"` before writing. This is a domain-level guard, not a UI convention.

## What is explicitly out of scope now

- React, Next.js, or any UI framework
- Database schemas (Postgres, SQLite, etc.)
- Authentication or authorization
- Vercel deployment configuration
- Live AI provider calls
- Spaced review scheduling
