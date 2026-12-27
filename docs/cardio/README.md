# Cardiovascular physiology · Codex implementation and verification

Run npm run preview and open http://127.0.0.1:4173. The static build keeps attempts and revisions in browser storage. Only the local server supports intake, using Python 3, defusedxml and Poppler. For local JSON lines use python3 scripts/coverage.py followed by paths. Keep private output outside this repository. The existing hosted question API is separate and unused by this atlas.

## Coverage

Zero course PDFs, PPTX or PPT supplied. No course alignment or approval. Draft references cover [isolated loops](https://cvphysiology.com/cardiac-function/cf025), [compliance](https://cvphysiology.com/cardiac-function/cf013), [work](https://cvphysiology.com/cardiac-function/cf019), [coupling](https://cvphysiology.com/cardiac-function/cf027) and [jugular timing](https://www.ncbi.nlm.nih.gov/books/NBK300/). All values and graphics are illustrative.

Synthetic checks found a figure without text and a final-page marker in a two-page PDF, presentation order and a final speaker note in a minimal two-slide archive, and failure for malformed PDF. No OCR or slide rendering. Page notes are manual and ephemeral. Uploads do not establish approval or automatic citations. Faculty should confirm the opening and closing pressures, fixed ESV approximation in the preload case, and whether to show more attenuation on the surface pulse.

## 90-second walkthrough

- 0–20 s. Start with increased afterload. Explain a prediction and choose Less.
- 20–35 s. Scrub through closed valves, use Hint and retry More. Compare the left edges.
- 35–50 s. Switch to contractility and contrast the steeper line.
- 50–65 s. Open Fresh case and choose Same. The right edge changed.
- 65–90 s. Open Professor Studio, compare attempts, insert the pressure contrast, edit the curiosity question and save. Skip to explore the valve route and open PV loops to check the source.

## Changes

Codex added preview/index.html, atlas.js, atlas.css, atlas-assets.ts, local-intake.ts, src/domain/cardio.ts, src/workflows/cardio.ts, scripts/coverage.py, tests/cardio.test.ts and these docs. Updated preview/server.ts, render.ts, classroom.html and scripts/build-static.ts. Existing preview/client.js edit untouched.

npm run check, npm test (101 passed), npm run build passed. Chromium tested static and local layouts at 320, 390, 768 and 1440 pixels, keyboard scrub, reduced motion, refresh, history, revision and transfer. Screenshots show synthetic QA responses. No deployment.

## Codex update · floating cardiovascular textbook

The main entry now opens the original floating map. Use student / explore for the demo. Select One heartbeat and Play beat, inspect facts and follow a question. The prediction lab and its separate local Studio are at /lab.html and /lab.html#studio. The Studio edits the lab draft only. Map visits and lab answers are separate records. The moving left-heart cutaway is a timing schematic with equal phase lengths. The background uses a decorative Lorenz trajectory.

Added src/fixtures/cardiovascular.ts and preview/heart.js. Updated graph.js, client.js, styles.css, render.ts, server.ts, the static build, api/ask.ts and tests/cardio.test.ts. Renamed the atlas entry to lab.html. npm run check, npm test (102 passing) and npm run build passed. Chromium exercised sign-in, heartbeat animation, a fact, a question and the path overlay. See nodes.png and beat.png.

## Codex update · Three.js heart

Open /?book=cv-mechanics&concept=beat, choose Expand, then Play. The study replaces the earlier schematic in the reader. Select A–G, drag, or use arrow keys with the model focused. A 75 bpm reference beat defaults to quarter speed. It shares one time sample across the loop, ventricular morph and valve state. The separate prediction lab still uses discrete cases.

BodyParts3D 4.3 supplies the resting surfaces (see NOTICE and scripts/pack-heart.py). The teaching deformation, timing and LV pressures are illustrative. The anatomy is not segmented from a patient cine study. Only the left-sided valve events are animated. No disease simulation or inference from 3D chamber size. WebGL 2 is required for the mesh.

Targeted local course review informed the seven stages, including the distinction between peak pressure and end systole. No private slides, source text or course file paths are included. Pending review of valve excursions, chamber motion and reference timing by faculty.

Codex added the packed asset, packer, model renderer, styles and heart-cycle projection and updated the reader, preview server, build, NOTICE and tests. npm run check, npm test (103 passing), npm run build. Chromium verified surface, chamber and valve displays, time controls, object selection, keyboard rotation, zoom and a 390px layout.

## Codex update · X-ray and moving section

Open /?book=cv-mechanics&concept=beat#xray. Leave Slice enabled to inspect a moving section or turn it off to see through the outer wall. Drag to reorient the heart under the camera plane. The depth slider is relative to the ventricular center. A and D hold the same plane for comparison. The section uses an illustrative wall envelope and blood pool caps. Neither diagnostic radiography nor calibrated echo planes are simulated.

Codex updated preview/heart-model.js, heart.js and heart.css. Verified all three orientations, transparency, playback, depth control, rotation and 390px layout in Chromium. Type check, build and 103 tests passed. Reference viewers included Get3DMed and Toronto Virtual TEE. No assets from these viewers are bundled.

## Codex design pass · December 15

The map links to the expanded 3D viewer. Select a phase, drag along the trace or use the time slider to pause at a specific moment. The amber guides connect pressure and volume to the same sample as the model. On smaller screens the active phase name appears in the heading.

Local design references installed outside the repo were anthropics/skills frontend-design at c82f95bc9d46711013adb11f692bcd915f559ce0 and vercel-labs/agent-skills web-design-guidelines at 18e8440f8e9eebe072fe1617bf19af957e942a97.

- preview/heart.js:82 — added trace scrubbing with a keyboard slider alternative.
- preview/heart.js:124 — added the current phase to the narrow layout. Updated heart.css for contrast, focus and responsive sizing.
- preview/graph.js:175 — adjusted node spacing and added narrow-screen captions in styles.css.
- preview/role.js:35 — added direct demo entry with the existing credential form still available. The role switch offers no access control.
- preview/render.ts and preview/client.js — added the cardiac map shortcut.

Codex ran npm run check, npm run build and npm test (103 passed). Chromium exercised the local views at 320, 390, 768, 1024 and 1360 pixels. Static build browser checks included reduced motion, dragging A to D, pause, keyboard time control, Escape, Mathematics and Biology. Screenshots are floating-map.png and cycle-study.png.
