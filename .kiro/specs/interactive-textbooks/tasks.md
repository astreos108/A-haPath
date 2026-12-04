# Tasks — Interactive Textbooks

Status legend: ✅ done | 🔲 pending

The scaffold table was initially generated ahead of the writes. Actual attribution and the throttled run are documented in docs/KIRO-BUILD-LOG.md.

## Scaffold (Kiro, 2026-12-02)

| # | Task | Status |
|---|---|---|
| S-01 | Read CONTEXT.md, PROJECT-NOTES.md, docs/Coding-Architecture-Principles.md | ✅ |
| S-02 | Create AGENTS.md | ✅ |
| S-03 | Create .kiro/steering/product.md | ✅ |
| S-04 | Create .kiro/steering/architecture.md | ✅ |
| S-05 | Create .kiro/steering/evidence.md | ✅ |
| S-06 | Create .kiro/specs/interactive-textbooks/requirements.md | ✅ |
| S-07 | Create .kiro/specs/interactive-textbooks/design.md | ✅ |
| S-08 | Create .kiro/specs/interactive-textbooks/tasks.md | ✅ |
| S-09 | Create package.json | ✅ |
| S-10 | Create tsconfig.json | ✅ |
| S-11 | Create .gitignore | ✅ |
| S-12 | Create src/core/identifiers.ts | ✅ |
| S-13 | Create src/domain/textbook.ts | ✅ |
| S-14 | Create src/contracts/textbook-repository.ts | ✅ |
| S-15 | Create src/workflows/publish-textbook.ts | ✅ |
| S-16 | Create src/projections/concept-graph.ts | ✅ |
| S-17 | Create src/adapters/in-memory-textbook-repository.ts | ✅ |
| S-18 | Create src/guidance/README.md | ✅ |
| S-19 | Create src/features/README.md | ✅ |
| S-20 | Create src/fixtures/textbooks.ts | ✅ |
| S-21 | Create tests/domain.test.ts | ✅ |
| S-22 | Create tests/publish-textbook.test.ts — completed by Codex after Kiro throttling | ✅ |
| S-23 | Create tests/graph.test.ts — completed by Codex after Kiro throttling | ✅ |
| S-24 | Create README.md — completed by Codex after Kiro throttling | ✅ |
| S-25 | Create docs/KIRO-BUILD-LOG.md — completed by Codex after Kiro throttling | ✅ |

## Verification (Codex — completed December 2, 2026)

| # | Task | Status |
|---|---|---|
| V-01 | `npm install` — materialize node_modules | ✅ |
| V-02 | `npm run check` — `tsc --noEmit` passes with zero errors | ✅ |
| V-03 | `npm test` — all three test files pass | ✅ |
| V-04 | Confirm no domain file imports from contracts, adapters, or any framework | ✅ |

## Implementation (future — not yet started)

| # | Task | Status |
|---|---|---|
| I-01 | Real AI provider adapter implementing `GuidanceProvider` | 🔲 |
| I-02 | Database adapter implementing `TextbookRepository` | 🔲 |
| I-03 | Web UI: Next.js app scaffolding | 🔲 |
| I-04 | Concept surface component | 🔲 |
| I-05 | Left rail topic/concept navigation | 🔲 |
| I-06 | Right panel: notes, resources, AI chat | 🔲 |
| I-07 | Full concept graph visualization | 🔲 |
| I-08 | Learner route overlay on graph | 🔲 |
| I-09 | Highlight-to-AI questioning action | 🔲 |
| I-10 | Author review queue UI | 🔲 |
| I-11 | Vercel deployment configuration | 🔲 |
| I-12 | Spaced review scheduling | 🔲 |
| I-13 | Full biology textbook content | 🔲 |
| I-14 | Full math textbook content | 🔲 |
| I-15 | Textbook import from external source material | 🔲 |
