/**
 * Typed fixture textbooks for tests and local development.
 *
 * Both fixtures are original; they do not reproduce text from any published
 * textbook. They are intentionally minimal — enough to exercise the full
 * domain model, not enough to constitute a complete course.
 *
 * Biology: red blood cell oxygen transport with respiratory context.
 *   Disclaimer: this is a learning scaffold, not a clinically complete account.
 *
 * Math: average rate of change to the derivative.
 */

import {
  factId,
  conceptId,
  connectorId,
  toolId,
  objectiveId,
  resourceId,
  topicId,
  textbookId,
} from "../core/identifiers.ts";
import type { Textbook } from "../domain/textbook.ts";

// ---------------------------------------------------------------------------
// Biology fixture — oxygen transport
// ---------------------------------------------------------------------------

export const biologyTextbook: Textbook = {
  id: textbookId("bio-oxygen-transport-v1"),
  title: "Oxygen Transport in Red Blood Cells",
  reviewStatus: "pending",

  facts: [
    {
      id: factId("bio-fact-fick"),
      kind: "atomicKnowledge",
      statement:
        "Net diffusion of a gas across a membrane is proportional to the surface area and partial pressure gradient, and inversely proportional to membrane thickness.",
      provenance: "Fick's Law of Diffusion (Adolf Fick, 1855).",
      assumptions: [
        "The membrane is uniform in composition and thickness.",
        "Temperature is held constant.",
        "The diffusing molecule is small relative to the membrane pores.",
      ],
    },
    {
      id: factId("bio-fact-hb-cooperativity"),
      kind: "atomicKnowledge",
      statement:
        "Hemoglobin binds oxygen cooperatively: binding at one heme site increases the affinity of the remaining sites for oxygen.",
      provenance:
        "Established from X-ray crystallography and binding kinetics studies; derivation available in biochemistry resources.",
      assumptions: [
        "Normal adult hemoglobin A (α2β2 tetramer) is assumed.",
        "No significant hemoglobin variants (HbS, HbF) are present.",
      ],
    },
    {
      id: factId("bio-fact-bohr-effect"),
      kind: "atomicKnowledge",
      statement:
        "Increased CO2 and decreased pH reduce hemoglobin's affinity for oxygen, shifting the oxygen-hemoglobin dissociation curve rightward and promoting oxygen release to tissues.",
      provenance:
        "Bohr effect, described by Christian Bohr (1904); mechanism involves allosteric protonation of histidine residues.",
      assumptions: [
        "Applies to hemoglobin A under physiological temperature.",
        "2,3-BPG concentration is assumed at a normal resting level.",
      ],
    },
    {
      id: factId("bio-fact-partial-pressure"),
      kind: "axiom",
      statement:
        "In a gas mixture, the partial pressure of each component equals its mole fraction multiplied by the total pressure.",
      provenance: "Dalton's Law of Partial Pressures.",
      assumptions: ["Ideal gas behavior is assumed."],
    },
  ],

  tools: [
    {
      id: toolId("bio-tool-odc"),
      name: "Oxygen-Hemoglobin Dissociation Curve",
      description:
        "A sigmoidal curve relating hemoglobin oxygen saturation (%) to partial pressure of oxygen (mmHg). Used to determine how much oxygen hemoglobin carries or releases at a given partial pressure.",
    },
    {
      id: toolId("bio-tool-fick-formula"),
      name: "Fick's Law Formula",
      description:
        "J = −D · A · (ΔP / Δx), where J is diffusion flux, D is the diffusion coefficient, A is surface area, ΔP is the partial pressure gradient, and Δx is membrane thickness.",
    },
  ],

  resources: [
    {
      id: resourceId("bio-res-odc-diagram"),
      kind: "diagram",
      label: "Oxygen-hemoglobin dissociation curve with Bohr shift",
    },
    {
      id: resourceId("bio-res-alveolus-atlas"),
      kind: "atlas",
      label: "3D alveolar capillary interface",
    },
    {
      id: resourceId("bio-res-cooperativity-video"),
      kind: "video",
      label: "Cooperative binding and the sigmoidal saturation curve",
    },
  ],

  concepts: [
    {
      id: conceptId("bio-concept-alveolar-exchange"),
      title: "Gas Exchange at the Alveolus",
      body:
        "Oxygen moves from alveolar air into pulmonary capillary blood by diffusion down a partial pressure gradient. The thin alveolar-capillary membrane and large total surface area of the lungs make this exchange rapid. Carbon dioxide moves in the opposite direction by the same mechanism. The driving force for each gas is its partial pressure difference across the membrane.",
      factIds: [factId("bio-fact-fick"), factId("bio-fact-partial-pressure")],
      resourceIds: [resourceId("bio-res-alveolus-atlas")],
    },
    {
      id: conceptId("bio-concept-hb-loading"),
      title: "Hemoglobin Oxygen Loading",
      body:
        "In the pulmonary capillaries, the high partial pressure of oxygen causes hemoglobin to load oxygen cooperatively. Because of cooperative binding, once one heme site binds oxygen the remaining sites bind more readily, producing the characteristic sigmoidal shape of the dissociation curve. At the typical partial pressure found in the lungs, hemoglobin reaches about 98% saturation.",
      factIds: [factId("bio-fact-hb-cooperativity"), factId("bio-fact-partial-pressure")],
      resourceIds: [resourceId("bio-res-cooperativity-video"), resourceId("bio-res-odc-diagram")],
    },
    {
      id: conceptId("bio-concept-bohr-effect"),
      title: "The Bohr Effect and Tissue Oxygen Delivery",
      body:
        "Active tissues produce CO2 and lactic acid, lowering local pH. This triggers the Bohr effect: hemoglobin's affinity for oxygen decreases, shifting the dissociation curve rightward so that more oxygen is released at any given partial pressure. The same hemoglobin molecule that loaded efficiently in the lungs unloads efficiently in metabolically active tissue — a precisely tuned delivery mechanism.",
      factIds: [factId("bio-fact-bohr-effect"), factId("bio-fact-hb-cooperativity")],
      resourceIds: [resourceId("bio-res-odc-diagram")],
    },
  ],

  connectors: [
    {
      id: connectorId("bio-conn-fick-to-loading"),
      question: "Once oxygen crosses the alveolar membrane, how does the blood carry so much of it?",
      sourceConceptId: conceptId("bio-concept-alveolar-exchange"),
      destinationConceptId: conceptId("bio-concept-hb-loading"),
    },
    {
      id: connectorId("bio-conn-loading-to-bohr"),
      question: "If hemoglobin holds oxygen so tightly, what makes it let go in the tissues?",
      sourceConceptId: conceptId("bio-concept-hb-loading"),
      destinationConceptId: conceptId("bio-concept-bohr-effect"),
    },
    {
      id: connectorId("bio-conn-bohr-to-fick"),
      question: "How does the partial pressure of oxygen in tissue compare to the lungs, and why does that matter?",
      sourceConceptId: conceptId("bio-concept-bohr-effect"),
      destinationConceptId: conceptId("bio-concept-alveolar-exchange"),
    },
  ],

  objectives: [
    {
      id: objectiveId("bio-obj-read-odc"),
      skill: "Interpret",
      content:
        "Given a partial pressure of oxygen, read the corresponding hemoglobin saturation from the oxygen-hemoglobin dissociation curve and explain what a rightward Bohr shift means for tissue delivery.",
      requiredToolIds: [toolId("bio-tool-odc")],
      appliedFactIds: [factId("bio-fact-bohr-effect"), factId("bio-fact-hb-cooperativity")],
    },
    {
      id: objectiveId("bio-obj-fick-calculation"),
      skill: "Calculate",
      content:
        "Apply Fick's Law to predict the direction and relative rate of oxygen diffusion given surface area, membrane thickness, and partial pressure data.",
      requiredToolIds: [toolId("bio-tool-fick-formula")],
      appliedFactIds: [factId("bio-fact-fick"), factId("bio-fact-partial-pressure")],
    },
  ],

  principles: [],

  topics: [
    {
      id: topicId("bio-topic-respiratory-transport"),
      name: "Respiratory Oxygen Transport",
      conceptIds: [
        conceptId("bio-concept-alveolar-exchange"),
        conceptId("bio-concept-hb-loading"),
        conceptId("bio-concept-bohr-effect"),
      ],
    },
  ],
};

// ---------------------------------------------------------------------------
// Math fixture — average rate of change to the derivative
// ---------------------------------------------------------------------------

export const mathTextbook: Textbook = {
  id: textbookId("math-derivative-v1"),
  title: "From Average Change to the Derivative",
  reviewStatus: "pending",

  facts: [
    {
      id: factId("math-fact-secant-slope"),
      kind: "axiom",
      statement:
        "The slope of the secant line through (a, f(a)) and (a+h, f(a+h)) equals [f(a+h) − f(a)] / h, the average rate of change of f over the interval [a, a+h].",
      provenance: "Definition of slope applied to two points on a curve.",
      assumptions: [
        "h ≠ 0.",
        "f is defined at both a and a+h.",
      ],
    },
    {
      id: factId("math-fact-limit-definition"),
      kind: "axiom",
      statement:
        "The derivative of f at a is defined as f′(a) = lim_{h→0} [f(a+h) − f(a)] / h, provided this limit exists.",
      provenance: "Limit definition of the derivative (Newton, Leibniz, formalized in 19th century).",
      assumptions: [
        "f is defined in an open interval containing a.",
        "The limit must exist and be finite for f to be differentiable at a.",
      ],
    },
    {
      id: factId("math-fact-tangent-line"),
      kind: "atomicKnowledge",
      statement:
        "The tangent line to f at x = a has slope f′(a) and passes through (a, f(a)).",
      provenance:
        "Consequence of the limit definition of the derivative; derivation available in calculus resources.",
      assumptions: ["f is differentiable at a."],
    },
  ],

  tools: [
    {
      id: toolId("math-tool-difference-quotient"),
      name: "Difference Quotient",
      description:
        "[f(a+h) − f(a)] / h — evaluates the average rate of change of f over an interval of width h starting at a.",
    },
    {
      id: toolId("math-tool-limit-eval"),
      name: "Limit Evaluation",
      description:
        "The process of determining the value that [f(a+h) − f(a)] / h approaches as h → 0, using algebraic simplification and limit laws.",
    },
    {
      id: toolId("math-tool-graphing"),
      name: "Graphing Tool (e.g., Desmos)",
      description:
        "Interactive graph used to visualize secant lines approaching a tangent line as h shrinks, reinforcing the geometric meaning of the derivative.",
    },
  ],

  resources: [
    {
      id: resourceId("math-res-desmos-secant"),
      kind: "activity",
      label: "Desmos: secant lines converging to a tangent",
      url: "https://www.desmos.com",
    },
    {
      id: resourceId("math-res-limit-diagram"),
      kind: "diagram",
      label: "Diagram: secant slope as h approaches 0",
    },
  ],

  concepts: [
    {
      id: conceptId("math-concept-average-rate"),
      title: "Average Rate of Change",
      body:
        "The average rate of change of a function f over an interval [a, a+h] measures how much the output changes per unit of input across that entire interval. Geometrically it is the slope of the secant line through the two endpoints on the graph. It answers: 'On average, how fast is f changing over this stretch?'",
      factIds: [factId("math-fact-secant-slope")],
      resourceIds: [resourceId("math-res-desmos-secant"), resourceId("math-res-limit-diagram")],
    },
    {
      id: conceptId("math-concept-shrinking-interval"),
      title: "What Happens as the Interval Shrinks",
      body:
        "If we keep the left endpoint a fixed and let h get smaller and smaller, the secant line rotates around the point (a, f(a)). Its slope changes with each value of h. We can watch the numerical value of [f(a+h) − f(a)] / h as h approaches 0 and ask whether it converges to a single number. That convergence, when it exists, is the core idea of the derivative.",
      factIds: [factId("math-fact-secant-slope"), factId("math-fact-limit-definition")],
      resourceIds: [resourceId("math-res-desmos-secant")],
    },
    {
      id: conceptId("math-concept-derivative"),
      title: "The Derivative as Instantaneous Rate of Change",
      body:
        "Taking the limit of the difference quotient as h → 0 yields the derivative f′(a) — the instantaneous rate of change of f at a. Geometrically, the secant line becomes the tangent line. The derivative answers: 'Exactly how fast is f changing at this single moment?' It is defined only where the limit exists; functions can be continuous without being differentiable.",
      factIds: [factId("math-fact-limit-definition"), factId("math-fact-tangent-line")],
      resourceIds: [resourceId("math-res-limit-diagram")],
    },
  ],

  connectors: [
    {
      id: connectorId("math-conn-avg-to-shrink"),
      question: "What happens to the secant line's slope if we make the interval shorter and shorter?",
      sourceConceptId: conceptId("math-concept-average-rate"),
      destinationConceptId: conceptId("math-concept-shrinking-interval"),
    },
    {
      id: connectorId("math-conn-shrink-to-deriv"),
      question: "If the secant slopes converge to a single value as h → 0, what does that value represent?",
      sourceConceptId: conceptId("math-concept-shrinking-interval"),
      destinationConceptId: conceptId("math-concept-derivative"),
    },
    {
      id: connectorId("math-conn-deriv-to-avg"),
      question: "Now that we have the instantaneous rate, how does it relate back to what the average rate was measuring?",
      sourceConceptId: conceptId("math-concept-derivative"),
      destinationConceptId: conceptId("math-concept-average-rate"),
    },
  ],

  objectives: [
    {
      id: objectiveId("math-obj-compute-dq"),
      skill: "Compute",
      content:
        "Given a function f and a point a, write and evaluate the difference quotient [f(a+h) − f(a)] / h for a specific h.",
      requiredToolIds: [toolId("math-tool-difference-quotient")],
      appliedFactIds: [factId("math-fact-secant-slope")],
    },
    {
      id: objectiveId("math-obj-derive-from-limit"),
      skill: "Derive",
      content:
        "Apply the limit definition to find f′(a) for a polynomial function by simplifying the difference quotient algebraically and evaluating the limit as h → 0.",
      requiredToolIds: [toolId("math-tool-difference-quotient"), toolId("math-tool-limit-eval")],
      appliedFactIds: [factId("math-fact-secant-slope"), factId("math-fact-limit-definition")],
    },
    {
      id: objectiveId("math-obj-interpret-graphically"),
      skill: "Interpret",
      content:
        "Use a graphing tool to visualize how secant lines approach the tangent line as h decreases, and explain the geometric meaning of the derivative.",
      requiredToolIds: [toolId("math-tool-graphing")],
      appliedFactIds: [factId("math-fact-tangent-line"), factId("math-fact-limit-definition")],
    },
  ],

  principles: [],

  topics: [
    {
      id: topicId("math-topic-rates-of-change"),
      name: "Rates of Change and the Derivative",
      conceptIds: [
        conceptId("math-concept-average-rate"),
        conceptId("math-concept-shrinking-interval"),
        conceptId("math-concept-derivative"),
      ],
    },
  ],
};
