# Product Steering — A-haPath

## What this product is

A-haPath is a question-led interactive textbook platform for undergraduate students. The concept is the page. Connectors are natural questions that lead from one concept to the next. Students follow their curiosity; the product preserves their actual learning journey and distinguishes explored content from demonstrated skills.

## Primary persona

Undergraduate student discovering a subject. Educators shape the experience as authors and reviewers; they are not the primary learner persona.

## Core product commitments

- The concept is the navigable unit. Students arrive at a concept by following a question, not by flipping a page.
- Facts are reusable across concepts. A fact records its kind (axiom or atomic knowledge), provenance, and assumptions so a student can inspect the basis of any claim.
- Connectors carry a natural question label. "How does X happen?" leads to the next concept; the question preserves the student's intent.
- The learning journey is the student's actual route, including returns and prerequisite detours. It is not the ideal curriculum path.
- The toolbox records demonstrated skills with evidence, separate from content exposure.
- AI drafts facts, concepts, and connectors. Educators review and approve before publication. No AI-drafted content silently becomes published truth.
- Highlight-to-AI questioning is a priority UI feature. It is deferred until the runtime contract and adapter are in place, but the contract shape is scaffolded now.

## Two demonstration textbooks

**Biology:** Red blood cell oxygen transport with respiratory context. Demonstrates how facts (Fick's law of diffusion, hemoglobin cooperativity, the oxygen-hemoglobin dissociation curve) and concepts (alveolar gas exchange, cooperative binding, the Bohr effect) connect through question-labeled connectors. Explicitly not a claim of medical completeness.

**Mathematics:** Average rate of change to the derivative. Demonstrates how the limit definition of a derivative emerges from repeated reasoning about average change over shrinking intervals.

## Deferred scope

- Full multidisciplinary content library
- Spaced review scheduling
- Textbook import from PDFs, slides, or PowerPoint
- Web UI implementation
- Live AI provider integration
- Deployment to Vercel

## Hosting intent

Vercel under Yinsightful. Exact deployment target to be verified before first publish.
