# A-haPath

A question-led interactive textbook workspace for undergraduate students. Concepts are the pages; natural questions connect them. Facts are reusable, and objectives join skills, content, and tools.

## Run locally

Requires Node 22.18+.

```sh
npm ci
npm run preview
```

Open http://localhost:4173, including in T3’s side browser.

The app has a two-dimensional prerequisite skill tree with colored nodes and directional connectors, 8 biology and 6 math concepts, exact connector traversal history, selection-based notes and Ask, persisted notes and highlight restoration, and a server-side AI provider boundary. Hover or focus a dot to inspect its concept; select it to read. Drag open space to pan, scroll to zoom, and use Reset map to return to the authored layout.

## AI connection

The Ask overlay and `/api/ask` route are implemented. Secure OpenAI key creation is currently blocked because the OpenAI Platform connector requires reauthentication. Once authorized key setup completes, the server reads `OPENAI_API_KEY` from ignored `.env.local`. `OPENAI_MODEL` defaults to `gpt-4.1-mini`. Keys are never sent to the browser. Missing credentials produce an explicit connection message, not a simulated AI answer. Chat inputs go to OpenAI only when an API key is configured; provider storage is disabled in the request.

## Local persistence and scope

Notes and exact journey steps are saved in ignored `.data/learners/`, isolated by an HttpOnly same-site browser session cookie. This is a local demonstration server bound to loopback, not a deployed multi-user service. Authentication and durable hosted storage are needed before public hosting. Notes are readable JSON files. The first browser verification note is labeled “Demo note.”

The graphs expose non-linear choices. Teaching starts from physical foundations, but navigation never forces a chapter order. All textbook content is a draft awaiting educator review. This is not an MCAT-complete library.

## Validation and provenance

```sh
npm run check
npm test
```

69 tests pass, including graph invariants, exact traversal validation, persistent notes, session isolation, origin checks, and tutor connector filtering. The live OpenAI path is adapter-tested with injected responses; no real provider response has been verified yet.

Kiro authored foundational domain scaffolding, the initial lesson fixtures and foundation tests, and the validation script. Codex authored the UI, persistent backend, corrections, and provider adapter. See [the build log](docs/KIRO-BUILD-LOG.md). Kiro V3’s Stop hook is configured in `.kiro/hooks/validate-project.json` and has executed successfully; see [hook evidence](docs/build-evidence/kiro-hook-last-run.json).

## Public demo deployment

`npm run build` produces a static `dist/` site for Vercel. The public demo keeps notes and visited concepts in the visitor's own browser storage. They do not sync across devices or students, and clearing browser storage removes them. The public Ask field shows an explicit unavailable message until a hosted guidance backend and durable learner store are configured. The local `npm run preview` server remains the full backend demonstration.

## License

Apache-2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE). External learning resources linked from the app retain their own terms.

## Professor studio demo

Open `/classroom.html` to inspect five fictional students across biology and mathematics. The prerequisite skill trees distinguish concepts explored from understanding demonstrated. The professor role can draft a topic, add concept narratives, prerequisites, guiding questions, and source links, then preview the result as a student. Drafts remain in this browser's local storage; the sample student states are illustrative, not live assessment data. Content requires educator review before classroom use.
