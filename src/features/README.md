# src/features — Planned Learner Surfaces

This directory will contain the learner-facing UI features. No implementation exists yet. This README documents the intended surface so design and implementation can proceed from a shared understanding.

## Concept surface (central panel)

The concept is the page. The central panel renders:

- The concept title and body explanation.
- Inline fact references that the learner can expand to inspect provenance and assumptions.
- A set of outgoing connectors displayed as natural questions that lead to the next concept.
- Inline and block resources (video embeds, Desmos activities, diagrams, 3D atlas links).
- Selectable text that the learner can highlight.

**Highlight actions (priority UI feature — deferred):**
When a learner double-taps or selects a highlight, a contextual action sheet appears with:
- Apply a color label.
- Add a note.
- Link to another concept.
- Ask AI (routes the selection and learner query to `GuidanceProvider`).
- Find related materials.
Accessible alternatives (keyboard-navigable menu, screen-reader labels) are required.

## Left navigation rail

- Topic list with concept counts.
- Expandable concept list per topic.
- Current concept highlighted.
- Search (future).

## Right panel

Three tabs or stacked sections:
1. **Notes** — learner's saved notes anchored to highlighted passages or the whole concept.
2. **Resources** — the concept's associated videos, activities, diagrams, and atlases.
3. **AI chat** — conversation area backed by `GuidanceProvider`. Proposals are shown as suggestions, not authoritative answers. Educator-approved proposals may surface as inline concept enrichments in a future author review flow.

## Concept graph view

- Full concept graph projected by `projectConceptGraph`, rendered as an interactive node-link diagram.
- The learner's actual route (from `projectLearnerRoute`) overlaid in a distinct color.
- Clicking a node navigates to that concept.
- The graph makes clear which concepts were visited and which objectives were demonstrated (the two are distinct).

## Author review queue (future)

- Lists AI-drafted content with `reviewStatus: "pending"`.
- Allows an educator to approve, edit, or reject each item.
- Approval routes through `publishTextbook`; it does not bypass the workflow.

## Dependency rule reminder

Features must not import directly from `src/adapters/`. Features invoke workflows and consume projections. All mutations happen in workflows.
