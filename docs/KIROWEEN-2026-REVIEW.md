# A-haPath · Kiroween 2026 review

Prepared 2026-12-03 from the official Devpost page and public profiles. Observations about what judges may value are inferences, not statements from the judges.

## Deadline and submission gate

The official page says **December 4, 2026 at 2:00 p.m. Pacific**. It requires a public GitHub repository with a visible open source license and `.kiro/` at the root, a working app URL, a demo video under three minutes on public YouTube, a project description, and a specific Kiro usage write-up. The project must have been built during October 30–December 4, 2026. Confirm category and bonus eligibility before submission. Source: https://kiroween.devpost.com/

## Judges and implications

- **Floor Mesters, Kiro UX; Sameer Ali, coding.kitty creator:** A student should understand the first screen, open a concept, ask a question, and recover from a failed action without narration. Test with a novice, including keyboard and narrow layout. Their exact preferences are unknown.
- **Massimo Re Ferrè, Kiro product; Zezhen Xu, Kiro engineering:** Show the actual Kiro contribution with a short, truthful chain: authored spec and steering → substantive Kiro implementation → stop hook and evidence → Codex validation. A working hook and passing tests are stronger than a long list of tool names.
- **Jason Andersen, Moor Insights & Strategy; Asad Mohiuddin, Symmetry Group; Sergio Rodriguez Inclan, Jalasoft; Geethanjali Jayakumar Uma, AWS; Dustin Ellis, Rethrow; Vivek Velso, Genari AI:** Make the audience, adoption path, integration limits, cost, and realistic impact legible. Do not claim a live AI tutor when public credentials are absent. The current public demo can prove the question-led map and authored explanations but cannot prove instructor adoption.

Judge roles: https://kiroween.devpost.com/ . Jason's professional focus: https://www.sixfivemedia.com/people/jason-andersen . Kiro development context: https://kiro.dev/blog/ .

## Scorecard against official criteria

| Criterion | Current evidence | Biggest gap | Next proof |
| --- | --- | --- | --- |
| Potential impact | Real undergraduate learning problem, two authored subjects, notes, concept map | No student or professor validation | Run 3 short usability sessions; capture task completion and one professor quote with permission |
| Technological implementation | Kiro CLI implementation, steering, V3 stop hook, recorded evidence, 69 tests | Kiro contribution may be hard for a judge to see | 30-second screen segment of Kiro spec/hook output paired with the resulting feature |
| Design | Distinct monochrome question map and narrative reader | Unclear onboarding, crowded map, Ask unavailable in public demo | One guided first lesson and a clear guest/demo label |
| Innovation | Questions are graph edges; facts and resources connect across concepts | AI tutor and graph alone overlap existing products | Prove the loop: instructor publishes a question path, learner explores, instructor sees a specific misconception |
| Presentation | Working desktop demo can be recorded | No public video or submission story | Script a 2:30 live end-to-end walkthrough |

Criteria: https://kiroween.devpost.com/ .

## Product direction

The next level is **a professor-authored, question-led textbook with a visible learning loop**. A professor chooses an existing course objective, writes or reviews a short case, connects prerequisite facts and questions, then publishes a path. A student follows the narrative, answers a short reasoning prompt before each reveal, and sees coverage plus what they can explain. The professor sees aggregated confusion by concept and can revise the path. The graph should support this loop rather than be the sole product.

The first narrow vertical slice should be one biology case (for example, why oxygen loading and unloading differ) with five to eight concepts. Implement instructor draft/review/publish and one student checkpoint with feedback before adding broad import or analytics. Record a student attempt separately from a visit; coverage alone is not mastery. Use educator review for medical/scientific accuracy.

## Competitive context

Khanmigo already offers an AI tutor and teacher tools (https://www.khanacademy.org/khanmigo). OpenStax already offers highlighting and notes (https://help.openstax.org/s/article/Are-the-online-books-interactive). Perusall already offers social annotation and instructor engagement analytics (https://www.perusall.com/instructors). A-haPath should demonstrate its **author-controlled question graph plus evidence of how a learner connected facts**, not pitch chat, annotation, or analytics individually as novel.

## Demo sequence

1. A professor starts with a course question and reviews a concise concept path (20–30 seconds).
2. A student encounters a concrete case, states a prediction, follows a question connector, opens an inline source, and saves a note (70–90 seconds).
3. Return to the map: show distinct explored coverage and one reasoning checkpoint; explain what the professor can learn from it (25–35 seconds).
4. Show Kiro spec, steering, stop hook evidence, and the shipped behavior side by side (25–35 seconds).
5. Close on who would use it and what will be tested with students (10 seconds).

Do not claim professor analytics, live AI answers, or student outcome gains until implemented and measured.
