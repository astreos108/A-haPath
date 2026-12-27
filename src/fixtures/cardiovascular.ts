import {
  conceptId,
  connectorId,
  factId,
  objectiveId,
  principleId,
  resourceId,
  textbookId,
  toolId,
  topicId,
} from "../core/identifiers.ts";
import type { Textbook } from "../domain/textbook.ts";
import { cases, refs } from "../domain/cardio.ts";
import { cardiovascularChecks } from "./cardiovascular-checks.ts";
const facts: [string, string, string, number][] = [
  [
    "gradient",
    "An open valve permits forward flow when upstream pressure exceeds downstream pressure.",
    "Ideal valves, ignoring flow inertia.",
    0,
  ],
  [
    "closed",
    "With both valves closed, ventricular volume stays fixed even as pressure changes.",
    "No leaks or shunts.",
    0,
  ],
  [
    "width",
    "Stroke volume is end-diastolic volume minus end-systolic volume.",
    "One beat without regurgitation.",
    0,
  ],
  [
    "load",
    "Greater opposing load can leave more blood behind.",
    "First beat at fixed EDV and contractility.",
    0,
  ],
  [
    "stretch",
    "Greater initial stretch can increase the force of contraction.",
    "Physiological filling range at constant inotropy.",
    0,
  ],
  [
    "force",
    "Stronger contraction can lower end-systolic volume.",
    "Comparable loading conditions.",
    0,
  ],
  [
    "compliance",
    "Compliance measures volume change per unit pressure change.",
    "Local slope of the passive volume versus pressure relation.",
    1,
  ],
  [
    "output",
    "Cardiac output equals heart rate times stroke volume.",
    "Representative beats over one minute.",
    3,
  ],
  [
    "balance",
    "Venous return and cardiac output agree at steady state.",
    "Closed circulation with no net accumulation.",
    3,
  ],
  [
    "atrial",
    "Right atrial contraction produces the a wave.",
    "Illustrative sinus rhythm.",
    4,
  ],
];
const entries: [string, string, string, string[], string[]][] = [
  [
    "beat",
    "One heartbeat",
    "Why can pressure rise without a drop in volume? Follow the left ventricle through one beat. The mitral valve admits blood from the left atrium. The aortic valve lets blood leave for the body.\n\nDuring contraction both valves briefly close. Pressure climbs until the ventricle can eject. After ejection both valves close again as pressure falls. Watch the vertical sides of the loop.",
    ["gradient", "closed"],
    [],
  ],
  [
    "width",
    "Reading a loop",
    "Read volume horizontally and pressure vertically. Follow filling to the right and ejection to the left. Both vertical segments hold volume constant.\n\nThe right edge is end-diastolic volume (EDV). The left is end-systolic volume (ESV). A beat from 120 to 50 mL ejects 70 mL. Width measures volume ejected. Enclosed area measures stroke work.",
    ["closed", "width"],
    ["beat"],
  ],
  [
    "filling",
    "Preload",
    "How does filling change the next beat?\n\n" + cases[1].mechanism,
    ["stretch", "width"],
    ["width"],
  ],
  [
    "load",
    "Afterload",
    "Two beats start at 120 mL. One ends at 50 mL, the other at 65 mL. The second ejects 15 mL less. Why?\n\n" +
      cases[0].mechanism,
    ["gradient", "width", "load"],
    ["width"],
  ],
  [
    "force",
    "Contractility",
    "Imagine the same filling and opposing load, but a stronger squeeze. Which edge will move?\n\n" +
      cases[2].mechanism,
    ["force", "width"],
    ["width"],
  ],
  [
    "stiff",
    "Compliance",
    "Does a higher filling pressure always mean more blood inside?\n\n" +
      cases[3].mechanism,
    ["stretch", "compliance"],
    ["filling"],
  ],
  [
    "transfer",
    "Two narrower loops",
    "Beat A begins at 120 mL and ends at 65 mL. Beat B begins at 105 mL and ends at 50 mL. Sketch both beats. Which ejects more?\n\nA single measurement cannot tell you whether the starting volume fell or the residual volume rose. Check each boundary independently.",
    ["width", "load", "stretch", "force"],
    ["load", "filling", "force"],
  ],
  [
    "return",
    "Flow and return",
    "A heart ejecting 70 mL at 60 beats per minute delivers 4.2 L/min. At 90 beats per minute the same stroke volume yields 6.3 L/min.\n\nAt steady state, flow back matches flow out. Higher right atrial pressure reduces the return gradient at fixed upstream pressure and resistance. Greater filling can increase output. The two curves meet at a shared operating point.",
    ["output", "balance", "gradient"],
    ["width"],
  ],
  [
    "pulse",
    "The jugular pulse",
    "A left ventricular loop cannot identify the right atrial waveform. Look at the right side over time.\n\nAtrial contraction produces a, early ventricular contraction contributes to c, and filling against a closed tricuspid valve builds v. Relaxation and downward valve motion help produce the x descent. Rapid emptying follows opening and produces y.",
    ["atrial", "gradient", "closed"],
    ["return"],
  ],
];
const questions = [
  ["beat", "width", "How much blood actually leaves with each beat?"],
  ["beat", "load", "What if the outlet is harder to open?"],
  ["width", "beat", "Why are the sides vertical?"],
  ["width", "filling", "Could the heart eject more just by filling more?"],
  [
    "width",
    "return",
    "If two hearts eject the same volume, must their output match?",
  ],
  ["filling", "stiff", "Can filling pressure rise without extra filling?"],
  ["filling", "force", "Does extra stretch work like stronger muscle?"],
  ["load", "beat", "How can pressure rise before any blood leaves?"],
  ["load", "transfer", "Can two loops narrow for different reasons?"],
  ["force", "load", "Could a higher load hide a stronger contraction?"],
  ["force", "transfer", "Can I infer strength from width alone?"],
  ["stiff", "return", "What sets the pressure for the next beat?"],
  ["transfer", "width", "Which boundary should I measure first?"],
  ["transfer", "return", "What happens over a whole minute?"],
  ["return", "pulse", "Can I see right atrial pressure in the neck?"],
  ["pulse", "beat", "Which valve events can I recognize on both sides?"],
];
const ids = entries.map((e) => conceptId(e[0]));
export const cardiovascular: Textbook = {
  id: textbookId("cv-mechanics"),
  title: "Cardiovascular physiology",
  reviewStatus: "pending",
  facts: facts.map(([id, statement, a, i]) => ({
    id: factId(id),
    statement,
    kind: "atomicKnowledge",
    assumptions: [a],
    provenance: refs[i],
  })),
  concepts: entries.map(([id, title, body, fs, pre]) => ({
    id: conceptId(id),
    title,
    body,
    factIds: fs.map(factId),
    prerequisiteConceptIds: pre.map(conceptId),
    resourceIds: [
      ...new Set(
        fs
          .map((f) => facts.find((row) => row[0] === f)![3])
          .concat(id === "width" ? [2] : []),
      ),
    ].map((i) => resourceId("ref" + i)),
  })),
  resources: refs.map((url, i) => ({
    id: resourceId("ref" + i),
    label: [
      "Ventricular loops",
      "Compliance",
      "Stroke work",
      "Flow curves",
      "Jugular pulse",
    ][i],
    kind: "text",
    url,
  })),
  topics: [
    {
      id: topicId("cv"),
      name: "Cardiovascular physiology · Faculty review pending",
      conceptIds: ids,
    },
  ],
  connectors: questions.map(([a, b, question]) => ({
    id: connectorId(a + "-" + b),
    question,
    sourceConceptId: conceptId(a),
    destinationConceptId: conceptId(b),
  })),
  checks: cardiovascularChecks,
  principles: [
    {
      id: principleId("valves"),
      statement:
        "A pressure difference drives flow only when a pathway is open.",
      conceptIds: ["beat", "pulse", "return"].map(conceptId),
      factIds: ["gradient", "closed"].map(factId),
    },
    {
      id: principleId("boundaries"),
      statement:
        "Different changes in filling and emptying can yield the same stroke volume. Compare both edges before inferring a cause.",
      conceptIds: ids.slice(1, 7),
      factIds: ["width", "load", "stretch"].map(factId),
    },
  ],
  tools: [
    {
      id: toolId("plot"),
      name: "Read a pressure–volume loop",
      description:
        "Trace a beat counterclockwise. Subtract the left volume from the right.",
    },
    {
      id: toolId("rate"),
      name: "Compare flows",
      description: "Multiply beats/min by mL/beat. Divide by 1,000 for L/min.",
    },
  ],
  objectives: [
    {
      id: objectiveId("explain"),
      skill: "Predict and explain",
      content:
        "Use valve timing and loop boundaries to explain a change in stroke volume.",
      requiredToolIds: [toolId("plot")],
      appliedFactIds: ["width", "closed", "compliance"].map(factId),
    },
    {
      id: objectiveId("minute"),
      skill: "Compare",
      content: "Relate flow per minute to venous return.",
      requiredToolIds: [toolId("rate")],
      appliedFactIds: ["balance", "atrial"].map(factId),
    },
  ],
};
