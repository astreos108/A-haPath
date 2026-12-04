# A-haPath reading workspace

## Scope and design thesis

A desktop-first web screen for undergraduates to understand one concept and choose a meaningful next question. The user's IMG_3579 sketch is the structural authority: left navigator, large central concept with selectable passages, right stack of notes, external learning resources, and graph-aware AI. Apple HIG principles apply to web accessibility and layout; this is not a native macOS app and does not imitate window chrome or the native menu bar.

Preserve: both fixture textbooks, natural question connectors, fact reuse, objectives and tools, existing routes, educator-review status, and honest Kiro/Codex attribution. The theme retains the original green, warm canvas, and white surface, promoted to semantic tokens with dark variants. No new dependencies. No content is published. Codex implements the interface; Kiro's work stays attributed to Kiro.

## References and decisions

- Uxcel: https://mobbin.com/screens/36af4525-3467-4fc5-9f30-17808138189b — central lesson prose, left navigation, right supporting material. Take the reading/support hierarchy; leave its branding, exercise sequence, rewards, and purple palette.
- Canva: https://mobbin.com/screens/d85366a6-602e-42ca-a84e-98a9ab23b9d8 — compact navigator beside the lesson surface. Take the content emphasis and selected lesson state; leave its hero video and linear course progression.
- Duolingo and Magnific were viewed and dropped: a locked reward path and a video-led academy do not match this screen's task.

Moves: (1) Compact navigator with persistent selection, no ordinal numbering that implies a required sequence; backed by the two reading layouts, with nonlinearity specified by the user. (2) Centered reading surface with a prominent question connector; central lesson hierarchy backed by Uxcel and Canva, connector styling is our product-specific judgment. (3) Restore the sketch's right-hand stack; Uxcel supplies an example of a supporting right column, while the stack's exact contents come from the user's sketch.

## Token system

| Role | Light | Dark | Contrast against its surface, light / dark |
| --- | --- | --- | --- |
| Canvas | #f7f6f2 | #171d1a | Background |
| Surface | #ffffff | #1e2722 | Background |
| Content | #222d29 | #e9f0e9 | 14.23:1 / 13.23:1 on surface |
| Secondary content | #526357 | #b0c0b2 | 5.92:1 / 8.99:1 on canvas |
| Interactive accent | #23664f | #a0d9b8 | 5.77:1 / 7.23:1 on tint |
| Selection / question tint | #e8eee6 | #2b3d31 | Surface treatment |

Separators derive from secondary content and surface, never carry text meaning. System sans typography: 12px secondary labels, 13–14px navigation/support, 18px reading body, 29–42px title. Rem-based sizes respect browser text preferences. No font downloads. No motion or translucent content layers.

Regular: `[Library + concepts] [Concept → next question] [Notes / resources / AI]`.
Compact: `[Library + concepts]`, then `[Concept → next question]`, then `[Notes / resources / AI]`. At intermediate widths support moves under the reading pane. No content disappears.

Signature: the question connector has a branching rail and a destination concept, so the product's organizing idea is visible. Removed accessory: numeric concept labels that imply a required order. Critique: a generic reading workspace alone would not explain A-haPath; the question connector and reusable-fact links make its learning model explicit.

## Apple guideline basis

- layout.md › Visual hierarchy: “Use progressive disclosure to make layouts cleaner and easier to interact with.” Facts, tools, and prototype provenance use native disclosure controls.
- split-views.md › Best practices: “persistently highlight the current selection in each pane that leads to the detail view.” Current library, concept, and reading view have semantic selection states.
- accessibility.md › Vision: “Convey information with more than color alone.” Selection also uses weight, node fill, and aria-current. Keyboard focus is explicit.
- typography.md › Supporting Dynamic Type: “Make sure your app’s layout adapts to all font sizes.” Applied to web zoom and rem-based dimensions; no native Dynamic Type claim.
- color.md › Best practices: “Make sure all your app’s colors work well in light, dark, and increased contrast contexts.” Automatic system appearance, contrast variants, and forced-colors support.
- sidebars.md › Best practices: “In general, show no more than two levels of hierarchy in a sidebar.” Library and concepts remain shallow.

Read also designing-for-macos.md, buttons.md, and the cross-platform translation. The target is web: native AppKit menu/window conventions do not apply. No Liquid Glass is needed for this content-focused prototype.

## Limits and verification

Notes are browser-local and separate per textbook/concept, not synced or exported yet. Storage failure is reported. Text selection is optional; direct note entry is always available. AI is explicitly disconnected. Resources without URLs are labeled as not linked. The graph view is an accessible list of directed edges, not yet a spatial canvas. Advanced annotations, AI runtime, and demonstrated mastery remain future work.

Verified: strict preview TypeScript compilation, project TypeScript check, all 27 existing tests, browser-local note write, 390px and 1002px no horizontal overflow, automatic dark rendering, and computed text contrast above. Source content is unchanged and still pending review. Full screen-reader and real-device audits have not been performed.

## Superseding floating workspace

The later user direction supersedes this document's initial split-view design. The current UI uses opaque floating white panels over a Three.js physics graph, with only a floating wordmark and graph controls at the top. Notes appear on text selection; Ask opens an overlay. The graph is operable through a DOM concept list when WebGL is unavailable. Orbit/zoom, reduced-motion behavior, saved highlights, and the explicit traversal trail are implemented. The latest screenshots are `floating-workspace.png` and `floating-graph.png`.

Current verification: 69 tests pass; the browser exercised a connector traversal, persisted a labeled demo note, restored its highlight after reload, opened Ask and displayed the real missing-key response, and confirmed no horizontal overflow at 390px. Live OpenAI responses are not verified because connector reauthentication is still required. No cloud deployment has been performed.

Medical reading actually fetched for this revision: OpenStax Anatomy and Physiology 2e §3.2 (mitochondria and ATP), §22.1 (airways, alveoli, respiratory membrane), §22.4 (partial pressure, diffusion, gas/liquid distinction), and §22.5 (hemoglobin binding, cooperative saturation). The relevant pages are now linked as source reading in the app. Draft status remains pending; this is not a claim of comprehensive educator review.

## Student prerequisite map · December 3, 2026

The student map is now a flat, left-to-right prerequisite tree. The map uses a light grid and muted progression colors for concept depth; explored and current states also have distinct outlines so color is not the only cue. Connections are drawn from `prerequisiteConceptIds`, while existing question connectors supply hover text when a question matches a prerequisite. Nodes remain draggable, and the whole map pans and zooms. Small screens show the first column beside the Library and invite panning to later branches. Reset map returns the layout to its authored positions.

Glass is reserved for functional overlays such as the Library, toolbar, and Ask bar; node surfaces are opaque for legibility. This follows `apple-design` guidance in `references/hig/liquid-glass.md` under “The two layers” and “Use Liquid Glass effects sparingly.” The graph is a student exploration view; visits are still separate from demonstrated mastery.
