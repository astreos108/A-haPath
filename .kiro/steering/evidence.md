# Evidence Steering — A-haPath

This file records what is in place, what is pending verification, and what remains to be built.

## Scaffolded (Kiro-authored, 2026-12-02)

| Artifact | Status |
|---|---|
| `AGENTS.md` | Written |
| `.kiro/steering/product.md` | Written |
| `.kiro/steering/architecture.md` | Written |
| `.kiro/steering/evidence.md` | Written |
| `.kiro/specs/interactive-textbooks/requirements.md` | Written |
| `.kiro/specs/interactive-textbooks/design.md` | Written |
| `.kiro/specs/interactive-textbooks/tasks.md` | Written |
| `package.json` | Written |
| `tsconfig.json` | Written |
| `.gitignore` | Written |
| `src/core/identifiers.ts` | Written |
| `src/domain/textbook.ts` | Written |
| `src/contracts/textbook-repository.ts` | Written |
| `src/workflows/publish-textbook.ts` | Written |
| `src/projections/concept-graph.ts` | Written |
| `src/adapters/in-memory-textbook-repository.ts` | Written |
| `src/guidance/README.md` | Written |
| `src/features/README.md` | Written |
| `src/fixtures/textbooks.ts` | Written |
| `tests/domain.test.ts` | Written, not yet executed |
| `tests/publish-textbook.test.ts` | Written, not yet executed |
| `tests/graph.test.ts` | Written, not yet executed |
| `README.md` | Written |
| `docs/KIRO-BUILD-LOG.md` | Written |

## Pending verification (Codex or CI)

- `npm install` to materialize `node_modules`
- `npm run check` (`tsc --noEmit`) must pass with zero errors
- `npm test` must run and all test assertions must pass
- Tests are authored but not yet executed; they are not confirmed passing

## Pending implementation (future work)

- Web UI (React / Next.js components)
- Real AI provider adapter implementing `GuidanceProvider`
- Database adapter implementing `TextbookRepository`
- Vercel deployment configuration
- Spaced review scheduling
- Textbook import from external source material
- Full biology and math textbook content (fixtures are intentionally minimal)
- Highlight-to-AI UI action

## Kiro credit usage

Credit consumption for this scaffold session has not been measured. The figure will be recorded here once observed in the Kiro dashboard.

## Attribution

This scaffold was authored by Kiro CLI. Subsequent edits by Codex must be recorded separately in `docs/KIRO-BUILD-LOG.md` and must not be attributed to Kiro.
