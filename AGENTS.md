# AGENTS.md — A-haPath

Operating rules for all agents (Kiro, Codex, or other automated tools) working in this repository.

## 1. Dependency Direction

Agents must not violate the one-way dependency rule:

```
Features → Workflows, Projections
Workflows → Domain, Guidance, Contracts
Guidance → Domain, Contracts
Projections → Domain
Adapters → Contracts
Domain → Core
```

- `src/domain/` must not import from `src/contracts/`, `src/adapters/`, `src/workflows/`, or any UI/AI/database framework.
- `src/contracts/` defines interfaces only. No vendor SDKs.
- `src/adapters/` implements contracts. No business policy lives here.
- `src/projections/` produces read-only derived state. Projections must not mutate source data.
- `src/workflows/` is the sole mutation boundary. UI requests an action; it does not rebuild the logic.

Violations introduced by an agent must be reported and reverted, not silently left in place.

## 2. User Data Ownership

- Learner data (learning journeys, toolbox evidence, highlights, notes) belongs to the learner.
- No agent may introduce code that locks user data behind a paid tier, vendor-specific export, or proprietary format.
- Core data must remain readable and exportable without running the full application stack.
- Destructive or irreversible operations require explicit user confirmation in the workflow layer.

## 3. Honest Attribution

- Kiro CLI performs bounded, substantive scaffolding tasks recorded in `docs/KIRO-BUILD-LOG.md`.
- Codex performs supporting implementation, fixes, and verification; these must be recorded separately.
- Do not attribute a Codex edit to Kiro or vice versa.
- Tests are marked "authored but not yet executed" until a Codex or CI run confirms they pass.
- Do not record Kiro credit consumption until it is observed in the Kiro dashboard.

## 4. No Kiro Runtime Wrapper

- The student web app must not invoke the Kiro CLI binary as a runtime dependency.
- Kiro is a development-time agent tool, not a backend service.
- AI features use the `GuidanceProvider` contract in `src/contracts/` with a replaceable adapter.

## 5. No Automatic Publishing or Paid Services

- Agents must not deploy, publish, or push to any remote service without explicit user instruction.
- Agents must not add or configure paid add-ons or API keys.
- The Kiro Free 50-credit monthly budget is the authorized limit. No upgrades are sanctioned.
- AI-drafted textbook content requires explicit educator review before passing to `publishTextbook`. The workflow enforces this; agents must not bypass it.

## 6. Source Control of .kiro

- `.kiro/` contains steering context, specs, and project configuration that belong in version control.
- Agents must not add `.kiro/` to `.gitignore` or treat it as build output.
- `.kiro/` travels with the repository so intent and constraints are always co-located with source.

## 7. Scope Discipline

- Perform one bounded task at a time. Do not start follow-on refactors unless explicitly instructed.
- Do not modify `CONTEXT.md` domain glossary terms without first reporting the inconsistency.
- Do not generate a web UI, database schema, or deployment configuration until instructed.
- Do not install packages. Dependency installation is performed by Codex or the user.

## 8. AI Draft Gate

- AI-generated content carries `reviewStatus: "pending"`.
- `publishTextbook` enforces that only `reviewStatus: "approved"` textbooks persist.
- Agents must not write code that sets `reviewStatus` to `"approved"` without an explicit author action.
