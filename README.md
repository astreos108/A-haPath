# A-haPath

A question-led interactive textbook workspace for undergraduate students. Concepts are the pages; natural questions connect them. Facts are reusable, and objectives join skills, content, and tools.

## Run locally

Requires Node 22.18+.

```sh
npm ci
npm run preview
```

Open http://localhost:4173, including in T3’s side browser.

Student sign-in is **student / explore**. Open Biology or Mathematics and select a dot to read that concept. The toolbar opens the library, the map, Ask and search (Cmd/Ctrl+K). Hollow dots are unopened, gray dots are read, and a ring marks where you are. Arrows show prerequisites. **Your path** numbers concepts in the order you discovered them. Drag empty space to rotate, drag a dot to move it, or pause the motion.

In the cardiovascular book each concept asks for a prediction before its explanation and a new case after it. A dot turns gray once read and black once a new case is answered correctly. Answers and reasons appear in Professor studio under **Cardiovascular**. The questions in `src/fixtures/cardiovascular-checks.ts` are drafts awaiting instructor review.

## Ask a question

The public map runs extractive question answering in the browser. The first question downloads a quantized DistilBERT model (about 65 MB). The answer identifies the chapter concept supplying the passage. The local preview can also use a configured OpenAI adapter.

## Local persistence and scope

Notes and exact journey steps are saved in ignored `.data/learners/`, isolated by an HttpOnly same-site browser session cookie. This is a local demonstration server bound to loopback, not a deployed multi-user service. Authentication and durable hosted storage are needed before public hosting. Notes are readable JSON files. The first browser verification note is labeled “Demo note.”

The graphs expose non-linear choices. Teaching starts from physical foundations, but navigation never forces a chapter order. All textbook content is a draft awaiting educator review. This is not an MCAT-complete library.

## Validation and provenance

```sh
npm run check
npm test
```

Tests cover graph invariants, traversal validation, notes, session isolation and tutor connector filtering. See the [build log](docs/KIRO-BUILD-LOG.md) and [Kiro Stop hook evidence](docs/build-evidence/kiro-hook-last-run.json).

## Public demo deployment

`npm run build` produces a static `dist/` site for Vercel. The public demo keeps notes and visited concepts in the visitor's own browser storage. They do not sync across devices or students, and clearing browser storage removes them.

## License

Apache-2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE). External learning resources linked from the app retain their own terms.

## Professor studio demo

Sign in as **professor / studio** at `/classroom.html` to inspect five fictional students across biology and mathematics. **Students**, **Questions** and **Build** are separate views. The prerequisite trees distinguish concepts explored from understanding demonstrated. The professor role can draft a topic, add concept narratives, prerequisites, guiding questions, and source links, then preview the result as a student. Drafts remain in this browser's local storage; the sample student states are illustrative, not live assessment data. Content requires educator review before classroom use.

### Hosted Gemini questions

Production uses Gemini 3.1 Flash-Lite when all three server settings exist at build and runtime: `GEMINI_API_KEY`, `UPSTASH_REDIS_REST_URL`, and `UPSTASH_REDIS_REST_TOKEN`. Use an unbilled Google AI Studio project and a free Redis database. Redeploy after adding or removing these settings. The API key and Redis token remain server-side. Google sets model availability and free quota by project.

Before each hosted request, Redis atomically reserves capacity across all function instances: 3 requests per IP per minute, 10 per learner browser per UTC day, 5 per minute and 50 per UTC day across the app. Browser identity is local to the device and can be reset. Requests denied by quotas, unavailable providers and quota-store failures use the browser model. Professor-authored source passages are processed locally.
