import type { Textbook, ReviewStatus } from "./textbook.ts";
import {
  conceptId,
  connectorId,
  factId,
  objectiveId,
  textbookId,
} from "../core/identifiers.ts";
export type SourceLocation = { digest: string; page: number };
export type Misconception = "pressure versus volume" | "boundary reading";
export type Challenge = {
  label: string;
  edv: number;
  esv: number;
  open: number;
  end: number;
  fill: number;
  question: string;
  correct: string;
  mechanism: string;
  hint: string;
};
export type Attempt = {
  version: number;
  caseId: number;
  question: string;
  answer: string;
  reason: string;
  hint: boolean;
  revealed: boolean;
  route: string;
  time: string;
};
export type Evidence = {
  attempts: Attempt[];
  book: Textbook;
  version: number;
  approvedAt?: string;
  reviewStatus: ReviewStatus;
};
export const refs = ["025", "013", "019", "027"]
  .map((n) => "https://cvphysiology.com/cardiac-function/cf" + n)
  .concat("https://www.ncbi.nlm.nih.gov/books/NBK300/");
export const phases = [
  "Mitral opens · filling",
  "Mitral closes · isovolumetric contraction",
  "Aortic opens · ejection",
  "Aortic closes · isovolumetric relaxation",
];
export const baseline = { edv: 120, esv: 50, open: 80, end: 100, fill: 10 };
export const cases: Challenge[] = [
  {
    ...baseline,
    label: "↑ Afterload",
    esv: 65,
    open: 105,
    end: 130,
    question:
      "Same starting volume, higher aortic pressure. How much blood stays behind?",
    correct: "More",
    hint: "A higher opening pressure delays ejection. Follow the left edge.",
    mechanism:
      "At fixed EDV and contractility, the ventricle shortens less against a greater load. End-systolic volume rises. Aortic pressure represents only part of the load on the wall.",
  },
  {
    ...baseline,
    label: "↑ Preload",
    edv: 140,
    fill: 15,
    question: "With greater filling, how much blood is ejected?",
    correct: "More",
    hint: "The right edge moves right. The left edge stays put.",
    mechanism:
      "At fixed afterload and contractility, more initial fiber stretch can increase force and stroke volume within the physiological range. This moves along the same Frank–Starling curve. Volume and pressure are proxies for stretch.",
  },
  {
    ...baseline,
    label: "↑ Contractility",
    esv: 35,
    question: "With stronger contraction, how much blood stays behind?",
    correct: "Less",
    hint: "Look for the steeper end-systolic line.",
    mechanism:
      "At comparable load and the same EDV, stronger contraction leaves less behind and shifts the cardiac function curve upward. The dotted end-systolic pressure–volume relationship steepens.",
  },
  {
    ...baseline,
    label: "↓ Compliance",
    fill: 24,
    question:
      "At the same end-diastolic volume, how much filling pressure is needed?",
    correct: "More",
    hint: "Read vertically at 120 mL.",
    mechanism:
      "A stiffer chamber requires higher pressure at fixed volume. At fixed pressure it would fill less. Compliance is dV/dP, the reciprocal of the diastolic slope dP/dV here. We hold ESV fixed for illustration. Stiffness alone cannot predict output.",
  },
  {
    ...baseline,
    label: "Transfer",
    edv: 100,
    fill: 7,
    question:
      "Compare the dashed beat with baseline. How much blood remains after ejection?",
    correct: "Same",
    hint: "Which edge marks the end of ejection?",
    mechanism:
      "Both end at 50 mL. Less filling narrowed this loop. Higher afterload also narrowed the first loop, by raising ESV. Width alone cannot identify the cause.",
  },
];
const [lv, vr] = ["lv", "return"].map(conceptId);
const facts = [
  "Loop width equals stroke volume.",
  "Flow out equals flow back at steady state.",
].map((statement, i) => ({
  statement,
  id: factId("f" + i),
  kind: "atomicKnowledge" as const,
  provenance: refs[i ? 3 : 0],
  assumptions: [i ? "Closed circulation" : "No regurgitation or shunt"],
}));
export const book: Textbook = {
  id: textbookId("cardio"),
  title: "Cardiovascular physiology",
  reviewStatus: "pending",
  facts,
  resources: [],
  tools: [],
  topics: [],
  principles: [],
  concepts: [lv, vr].map((id, i) => ({
    id,
    title: i ? "Return & output" : "Pressure–volume loops",
    body: i
      ? "Equal stroke volumes need equal heart rates to give equal outputs."
      : "Pressure can rise while both valves are closed and volume stays fixed.",
    factIds: [facts[i].id],
    resourceIds: [],
    prerequisiteConceptIds: [],
  })),
  objectives: [
    {
      id: objectiveId("predict"),
      skill: "Explain and transfer",
      content: "Changes in stroke volume",
      requiredToolIds: [],
      appliedFactIds: facts.map((f) => f.id),
    },
  ],
  connectors: [
    "Two hearts eject the same volume per beat. Must their output per minute match?",
    "What determines the filling pressure that the next beat starts with?",
  ].map((question, i) => ({
    id: connectorId("q" + i),
    question,
    sourceConceptId: i ? vr : lv,
    destinationConceptId: i ? lv : vr,
  })),
};
