# A-haPath · Kiroween submission draft

Field names follow the five pages in the signed-in Devpost submission. Copy each answer into its matching field. Items in square brackets need the submitter's input.

## Project overview

**Project name**

A-haPath

**Elevator pitch**

A textbook you can enter through a question. Teachers map the ideas, students choose where to begin, and tutors can see the path a learner took.

**Thumbnail**

Use a current capture of the oxygen map with a short black learner trail and one concept in focus.

## Manage team

Devpost generates the private invitation link. Invite actual teammates if applicable and review the displayed roster.

## Project details

**About the project**

### Inspiration

Suppose a student asks, “Why does oxygen leave my blood when I run?” A biology teacher might start with the working muscle. A tutor might ask the student to trace a breath from the lungs. Both can lead to the same explanation. A book or video gives an author room to develop one sequence carefully. We wanted the teacher to be able to offer several sequences and the student to choose the first question.

Sugata Mitra’s work on self-organized learning gave us an example of starting with a big question and letting learners investigate. Our own concern is what happens as curricula grow. A student needs practice choosing the few ideas that will help explain a new problem. That choice is itself a skill. [Sugata Mitra, Build a School in the Cloud](https://www.ted.com/talks/sugata_mitra_build_a_school_in_the_cloud)

### What it does

For Resurrection, we brought back the textbook as an atlas. Teachers decide which landmarks belong on the map, which ideas connect them and which sources a student should read. Students choose where to enter. A-haPath supplies the tools to build another atlas for another subject.

In our biology chapter, you can begin with cells, airways or partial pressure. Follow a question, open its explanation and highlight the sentence you want to discuss. Return to the map. The orange-to-purple arrows show prerequisites. A separate black line traces your visits, including a return to an earlier idea. Type “What carries oxygen in red blood cells?” in the map field. A model on your device selects a passage and names its source concept. A tutor can use that sequence to choose a follow-up question. To learn whether the student understands gas exchange, the tutor can ask them to predict what happens when the pressure gradient reverses and listen to their reasoning.

### How we built it

We separated facts, concepts, prerequisites, questions and learner visits in TypeScript. Kiro helped build the domain foundation, biology and mathematics fixtures, and graph tests. A Kiro Stop hook runs project validation. The browser draws the map and keeps the public demo’s notes and path on the same device. A professor can draft a small textbook and preview it from the learner’s side.

### Challenges

A prerequisite and a learner’s next question can point in different directions. A student may go back to an earlier idea or jump ahead. We had to store visits in order and preserve repeated visits so a teacher could reconstruct what actually happened.

### What we’re proud of

A judge can start with a blank topic, add two concepts, connect them with a question and read the resulting lesson. The same professor studio shows how different sample learners approached the same chapter.

### What we learned

Two students can open the same pages in a different order. The order gives a tutor something concrete to ask about. Understanding takes separate evidence, such as an explanation or a prediction.

### What’s next

We want to test one chapter with a professor and students. At one fork, we'll ask learners to explain their choice, let the professor respond, and see whether the student can apply that idea to a new example.

**Built with**

TypeScript, JavaScript, Three.js, SVG, KaTeX, Transformers.js, DistilBERT, Node.js, Kiro, GitHub, Vercel

**Try it out links**

- https://a-hapath.vercel.app/
- https://a-hapath.vercel.app/classroom.html
- https://github.com/astreos108/A-haPath

**Image gallery**

Use the [biology map](gallery/map.png), [concept reader](gallery/reader.png), [answered question](gallery/question.png), [same-browser professor review](gallery/professor-route.png) and [authored lesson](gallery/authored-textbook.png).

**Demo video URL**

[Insert the public YouTube URL for the final demo under three minutes. No verified video URL is on file.]

## Additional information

**Sponsor / Special Prizes** — Select applicable prizes after checking eligibility.

**Submitter Country of Residence; age of majority; eligible jurisdiction** — [Enter your actual country and attest personally for the eligible team.]

**Category** — Resurrection

**Public GitHub repo URL** — https://github.com/astreos108/A-haPath

**Working demo URL** — https://a-hapath.vercel.app/

**Testing instructions or credentials**

Student username: student. Password: explore. Open Biology, choose a starting dot, read its explanation and follow a question. Return to the map to inspect your route. Select a passage to save a note. For the professor demo, open https://a-hapath.vercel.app/classroom.html and use username professor, password studio. Choose Biology and inspect a sample learner. On the same browser, select This browser to review your own route. In the editor, create a topic, add a starting concept, then add a second concept with the first as its prerequisite. Choose Preview as student. Both sign-ins are public demo credentials. Drafts and learner records are stored on this device.

**Explain how your project meets the main technology requirement**

We used Kiro during development to turn our question-led textbook specification into TypeScript domain scaffolding, draft chapter fixtures, graph tests and a validation script. Its review helped us distinguish visiting two concepts from following the question between them. On the map, Kiro implemented the 3D projection and directional arrows. In the studio it built the numbered route review. Codex integrated the two and separated the real browser route from the five fictional profiles. We also ran a Kiro Stop hook and kept its result. The repository includes our .kiro specs and steering, the hook configuration and a build log distinguishing Kiro’s work from Codex’s implementation and verification. Judges can inspect https://github.com/astreos108/A-haPath/blob/main/docs/KIRO-BUILD-LOG.md and https://github.com/astreos108/A-haPath/tree/main/.kiro.

**Disclose pre-existing code or work**

We used Corey Haines’s open source marketing skills to prepare positioning and presentation materials. Biology resources link to OpenStax and the mathematics chapter links to external learning resources such as Desmos. Those resources retain their own attribution. Project-specific implementation and tool contributions are documented in the public build log. [Confirm any other pre-existing materials your team supplied.]

**Which Bonus Prizes are you entering?** — [Select only entries you qualify for and can document.]

| Conditional field | What to enter if selected |
|---|---|
| Startup Project | [Founder confirmation, your LinkedIn URL, startup website.] |
| Best Student | [Each eligible team member's LinkedIn, student email, year, degree and school. Enter privately in Devpost.] |
| Best Kiro Crew App | [Crew app repo URL and what the Crew app does. Kiro IDE or CLI usage alone does not establish this.] |
| Social Blitz | [Public post URL. Devpost requires the post to start with #KiroweenHackathon26.] |
| Blog Prize | [Public URL of your Kiro blog post published during the submission period.] |

**Registered for Kiroween 2025; employee of AWS** — [Answer both from your own history.]

**Submitter Type** — [Choose Individual, Team or Organization as applicable.] If submitting on behalf of Astreos Learning LLC, use that legal name in the organization field.

**How much did this hackathon help you develop new skills or knowledge?** — [Your self-assessment.]

**How likely are you to use Kiro again?** — [Your own rating.]

## Finalization

Review all fields, the public video and the team roster. The submitter must review and accept the Official Rules and Devpost Terms of Service. This file is a draft.
