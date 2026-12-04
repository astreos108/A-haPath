# Purpose
- Build software that is trustworthy, understandable, adaptable, and safe to change.
- Optimize for clear product behavior, durable data, recoverability, and small ownership boundaries, not merely for shipping a working screen quickly (i.e. finishing the task to just finish).

## 1. Model the Real Domain First
Represent meaningful business concepts explicitly.
- Use domain types that reflect real product concepts and states.
- Define invariants close to the domain model.
- Prefer explicit value types, enums, and identifiers over magic values, sentinel dates, unclear booleans, or loosely structured dictionaries.
- Do not let a UI shortcut become the source of product truth.
- Avoid duplicate sources of truth. Each important fact has one authoritative owner.
A useful test: if the UI disappeared, would the core model and business rules still make sense?

## 2. Separate Truth, Workflow, Projection, and Presentation

Keep these responsibilities distinct:
- **Domain** owns durable product truth and business invariants.
- **Workflows** coordinate meaningful state changes across domain rules and external contracts.
- **Projections** derive safe, interaction-ready state from domain truth for a particular surface.
- **Features / UI** render projections, collect deliberate user intent, and invoke workflows.
- **Adapters** implement external technologies such as databases, APIs, analytics, system services, and device integrations.

Views should not become hidden business-rule engines. Storage schemas should not determine domain design.

## 3. Enforce One-Way Dependencies

Use a dependency direction that protects the core from volatile details:

```text
Features -> Workflows, Projections, Design System
Workflows -> Domain, Guidance, Contracts
Guidance -> Domain, Contracts
Projections -> Domain
Adapters -> Contracts
Domain -> Core
```
- Domain code must not import UI frameworks, persistence frameworks, analytics SDKs, system-calendar APIs, or AI SDKs.
- Features must not directly depend on infrastructure adapters.
- Adapters must not contain business policy.
- External services are replaceable implementation details, not the center of the product.
- Enforce important dependency rules through module structure, tests, linting, or CI where possible.

## 4. Make Workflows the Mutation Boundary

Meaningful state changes belong in workflows.
- A workflow validates intent, applies domain rules, persists truth through contracts, and emits meaningful facts.
- UI code requests an action; it does not recreate the business logic behind that action.
- Guidance may recommend or prepare an action, but a workflow confirms and applies it.
- Keep workflow APIs small, intentional, and named after product actions, not generic manager methods.

Prefer names such as `scheduleCommitment` and `completeFocusSession` over `updateThing`, `processData`, or `handleAction`.

## 5. Record Meaningful Facts, Not UI Noise

Maintain a canonical action ledger or event stream for meaningful product facts.

Examples include an item being created, a commitment being scheduled or moved, a focus session being completed, a review being completed, or a restore being performed.

Do not treat raw UI behavior as product truth: button taps, sheets opening, row expansion, or debug gestures.

Analytics, progression, reporting, automations, and future intelligence should consume canonical workflow facts rather than inventing their own interpretation of UI events.

## 6. Keep Derived State Derived

Progress indicators, summaries, lists, dashboards, rankings, recommendations, and UI models should normally be derived from canonical truth.

- Do not store a derived value unless there is a clear performance, history, or operational reason.
- If storing a projection or cache, make its authority and invalidation rules explicit.
- Never allow a projection to silently become a competing source of truth.

## 7. Preserve User Trust and Ownership

Trust is an architectural requirement.

- Keep core user data understandable, recoverable, exportable, and restorable.
- Do not make a paid feature the only path to access, retain, or recover user-owned data.
- Make destructive or irreversible actions explicit and recoverable where possible.
- Design for local usefulness even when external services are unavailable.
- Use privacy-respecting data collection and keep analytics separate from product truth.

## 8. Treat AI as Guidance, Not Silent Authority

AI systems may transform, suggest, classify, summarize, or recommend. They must not silently alter important truth.

- AI output should be reviewable and routed through a workflow before it changes durable state.
- Keep AI provider details behind contracts.
- Do not embed provider-specific models throughout the domain or UI.
- Preserve a useful non-AI path for core ownership and essential workflows.
- Make entitlement rules separate from AI and business rules.

## 9. Prefer Small Interfaces and Deep Implementations

Choose narrow, intentional interfaces.

- Expose the smallest API that supports the actual use case.
- Hide volatile implementation details behind contracts.
- Avoid god services, giant view models, and generic utility layers that know too much.
- Split modules by ownership and responsibility, not arbitrary file count.
- Prefer a few well-designed abstractions over many shallow wrappers.

## 10. Design for Change and Parallel Work

Good architecture reduces collision.

- Assign clear ownership for shared seams and file clusters.
- Work on one scoped task at a time.
- Define allowed edit scope before implementation.
- Avoid unrelated cleanup during a focused change.
- When changing a shared seam, update its specification, architecture note, or decision record.
- Use module boundaries and contracts to make independent work safe.

## 11. Test the Important Boundaries

Test behavior at the layer where it belongs.
- Domain tests verify invariants and state transitions.
- Workflow tests verify orchestration, persistence requests, and meaningful fact emission.
- Projection tests verify derived state and edge cases.
- Adapter tests verify infrastructure integration.
- UI tests verify essential user journeys, not every implementation detail.
Prioritize tests for correctness, recoverability, authorization, lifecycle transitions, and data-loss prevention.

## 12. Make Decisions Explicit

Use lightweight Architecture Decision Records (ADRs) for consequential choices.

Create an ADR when a decision affects durable-truth ownership, dependency direction, cross-module contracts, data portability or privacy, entitlement boundaries, external-service integration, or a shared seam used by multiple features.

An ADR should state:

1. Context and problem.
2. Decision.
3. Rules and constraints.
4. Consequences and tradeoffs.
5. Follow-up actions.

## 13. Maintain Clear Naming and Product Language

Names should describe the product's real concepts.

- Prefer domain language over generic technical labels.
- Use one term consistently for one concept.
- Avoid vague names such as `DataManager`, `Helper`, `Utils`, `Thing`, or `State`.
- Avoid inventing multiple names for the same product object.
- Let names reveal responsibility and ownership.

## 14. Keep Observability Separate From Control

Logging, analytics, and diagnostics should observe the system without becoming the system.

- Never rely on analytics events as the source of business truth.
- Do not let logging failures block essential user actions.
- Record enough structured context to diagnose failures safely.
- Avoid leaking sensitive user data into logs.

## 15. Default Decision Checklist

Before implementing a change, ask:

1. What durable product truth changes?
2. Which domain type owns that truth?
3. Which workflow owns the mutation?
4. Is this a fact, a projection, or UI-only state?
5. Does this introduce a duplicate source of truth?
6. Does it violate the dependency direction?
7. Does an external system need a contract and adapter?
8. Can AI or automation propose this rather than silently decide it?
9. Does the user retain ownership and a recovery path?
10. What test verifies the meaningful behavior?
11. Does this change a shared architectural seam requiring an ADR or specification update?

## Guiding Standard

Prefer code that is:

- explicit over clever
- durable over convenient
- product-meaningful over UI-driven
- recoverable over irreversible
- composable over tightly coupled
- tested at boundaries over superficially covered
- small in interface and deep in implementation
- easy for the next developer or agent to change safely

## Source Material

This reusable reference consolidates the architecture and engineering principles expressed in Kairo's `ARCHITECTURE.md`, `ADR-0001-learning-position-loop.md`, `ADR-0002-dependency-rule.md`, `ADR-0003-guidance-and-entitlements.md`, `ADR-0004-action-ledger-ownership.md`, `CURRENT_TO_TARGET_MAP.md`, and `AGENTS.md`.
