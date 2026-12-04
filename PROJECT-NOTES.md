# Project discussion

Project name: A-haPath (confirmed by the user). Parent directory confirmed by the user: /Users/theprasanjitsahoo/Documents/Workspace/Products.

## Confirmed direction

- Student learning is the primary product. Authoring infrastructure lets teachers shape that experience rather than making professors the primary learner persona.
- AI drafts substantial portions of facts, concepts, and question connectors. Teachers review and edit them, curate resources, and contribute practice activities. Drafts do not silently become published truth.
- Objectives specify a demonstrated skill, the content to which it applies, and tools required for that application. For example, interpreting alveolar ventilation includes understanding and correctly using its formula.
- Highlight-to-AI questioning within a concept is a priority. Use a supported runtime AI provider contract, not a Kiro CLI subprocess behind the student web app.
- Show the complete biology and mathematics graphs, as well as each learner's actual route.
- Two small textbooks demonstrate reusable infrastructure. Hosting is intended on Vercel under Yinsightful; exact deployment target remains to be verified before publishing.
- Team membership is still being explored. Registration should describe looking for teammates rather than an established team.

- Build generalized infrastructure for authoring interactive textbooks, not only a single textbook. Professors are prospective authors; undergraduate students are learners.
- Authors can curate concept content, question-labeled connections, resources, and intended learning routes. Slides, PDFs, PowerPoints, and videos are potential source material, not automatic publishing authority.
- Facts are inspectable and expose connections to other concepts. Reused knowledge retains accessible assumptions and derivations.
- Highlighting applies a color. Double-tapping a highlight opens actions for notes, linking ideas, asking AI, and finding relevant materials; accessible alternatives must also be provided.
- Distinguish explored knowledge from demonstrated skills. Spaced review is desired; its initial scope and scheduling policy remain to be agreed.
- Biology scope should demonstrate progression toward MCAT-level respiratory and metabolic acid-base reasoning and compensation, with prerequisites made explicit.
- Use Kiro for substantive, bounded work and Codex for supporting implementation. Preserve accurate attribution and do not imply all work was performed by Kiro.
- Remain on Kiro Free. Its 50 monthly credits are metered work units, not a prompt count. No upgrades or paid add-ons are authorized.
- Kiro CLI 3.8.1 was installed on December 2, 2026 at /Users/theprasanjitsahoo/.local/bin/kiro-cli. Authentication is now confirmed; substantive Kiro scaffolding is recorded in docs/KIRO-BUILD-LOG.md.
- The supplied architecture principles are preserved at docs/Coding-Architecture-Principles.md. Use domain/workflow/projection/contract/adapter boundaries and retain user data portability.

- Audience: undergraduate students.
- Reimagine books and textbooks through question-led, nonlinear learning for later application. Do not frame the product as resurrecting HyperCard.
- The concept is the page. Connectors are natural questions from the current concept to the next concept.
- Facts can participate in many concepts. Principles arise from interactions. Related concepts form topics.
- Keep concept explanations, images, external resources, notes, highlighting, and AI together.
- Support resources such as lecture videos, Desmos activities, and 3D atlases where useful.
- The AI knows the concept graph and can suggest a relevant next concept from the learner's line of questioning.
- The map orients the learner and displays their actual learning journey.
- Use gentle prerequisite nudges that preserve the learner's question and context.
- Assess learning in multiple ways, including prediction, explanation, and application, without restricting assessment to these forms.
- Demonstrate a few topics across two disciplines. The user proposed red blood cells and derivatives.
- Defer a full multidisciplinary library, extensive personalization, large-scale content generation, and textbook imports.
- A textbook table of contents may inform coverage planning for AI-assisted content creation; sourcing, review, and the exact authoring process remain open.
- Kiro CLI is preferred to the IDE. Verify T3 integration support before promising it. Product implementation waits until the grilling session resolves scope.

## Screen sketch

Reference: user image IMG_3579.JPG, supplied December 2, 2026.

- A narrow left rail; exact navigation role remains open.
- A large central concept surface containing explanations, visuals, and selectable/highlighted passages.
- Right-side areas for notes, videos and other learning resources, and AI chat.
- AI suggestions refer to the graph and the learner's current question.
- The graph's presentation and interaction with the concept surface remain open.

## Proposals awaiting confirmation

- Biology and math, with red blood cells/oxygen transport and derivatives/rates of change, provide a coherent interdisciplinary demonstration.
- A bridge activity could relate changing blood flow to oxygen delivery, with explicit assumptions and units.
- Curiosity selects the route while objectives and application evidence maintain learning purpose.

## Positioning caveat

Books remain widely used. Present the Resurrection thesis as reimagining the static, fixed-sequence textbook format, not as an established claim that books are dead. Category acceptance remains a judging risk.

The user's reference to a lecture on question-led learning has not been identified or verified. Do not attribute a quotation, speaker name, or historical claim until the source is located.

## Floating workspace direction (December 2)

User replaced the fixed split-view shell with three floating white areas over a physics-based 3D concept graph, minimal floating wordmark, selection-only note/comment tools, and an Ask overlay. Background clicks reveal the map and actual traveled connector path. Teaching must start with physical foundations rather than present unexplained advanced mechanisms. Kiro was explicitly authorized to use available Free credits for substantive work; no upgrades. Kiro produced new foundational fixtures and tests; Codex built the floating UI, persistent local backend, source-checked corrections, and AI adapter. Secure creation of a new OpenAI key was authorized, but the OpenAI Platform connector returned a reauthentication requirement. No live API response or exact Kiro-credit spend has been observed.
