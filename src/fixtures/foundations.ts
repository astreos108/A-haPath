/**
 * Foundations fixtures — zero-assumption concept paths for biology and mathematics.
 *
 * Both fixtures are original text. They do not reproduce passages from any
 * published textbook. They are intentionally instructional, written from scratch
 * for the A-haPath graph model.
 *
 * Biology (biologyFoundations): oxygen transport from cellular need to tissue
 *   delivery, starting from zero — cells, energy, air, anatomy, circulation,
 *   diffusion, partial pressure, hemoglobin loading, Bohr unloading.
 *   8 concepts. Pedagogical cycles allowed; at least two outgoing connectors at
 *   key branch points.
 *
 * Mathematics (mathFoundations): from function input/output through change,
 *   average rate, shrinking intervals, derivative, and interpretation.
 *   6 concepts. Builds toward the limit definition without assuming prior calculus.
 *
 * Both fixtures carry reviewStatus: "pending" — AI-drafted, educator review
 * required before publication.
 *
 * Provenance note: concept body text, fact statements, and connectors are original
 * drafts authored by Kiro. No external URL is cited unless it was actually fetched
 * and confirmed in this session. All provenance fields are labeled accordingly and
 * require source review before approval.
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

// ============================================================================
// Biology foundations — oxygen transport from cellular need to tissue delivery
// ============================================================================

export const biologyFoundations: Textbook = {
  id: textbookId("bio-foundations-v1"),
  title: "How Does Your Body Get Oxygen Where It Needs It?",
  reviewStatus: "pending",

  // --------------------------------------------------------------------------
  // Facts
  // --------------------------------------------------------------------------
  facts: [
    {
      id: factId("bf-fact-aerobic-respiration"),
      kind: "atomicKnowledge",
      statement:
        "Aerobic respiration is the process cells use to convert glucose and oxygen into ATP (usable energy), carbon dioxide, and water. The net reaction is: C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O, with energy captured in ATP. The ATP yield varies with cell conditions.",
      provenance:
        "Standard biochemistry curriculum. Original draft — requires source review before approval.",
      assumptions: [
        "Normal mitochondrial function assumed.",
        "Glucose is the substrate; fatty acid and amino acid oxidation omitted for simplicity.",
      ],
    },
    {
      id: factId("bf-fact-fick"),
      kind: "atomicKnowledge",
      statement:
        "Net diffusion of a gas across a membrane is proportional to the surface area and the partial pressure gradient, and inversely proportional to membrane thickness (Fick's Law).",
      provenance:
        "Fick's Law of Diffusion (Adolf Fick, 1855). Original draft — requires source review before approval.",
      assumptions: [
        "Membrane is uniform in composition and thickness.",
        "Temperature held constant.",
        "Diffusing molecule is small relative to membrane pores.",
      ],
    },
    {
      id: factId("bf-fact-dalton"),
      kind: "atomicKnowledge",
      statement:
        "In a gas mixture, each gas exerts a pressure proportional to its mole fraction of the total pressure. The partial pressure of oxygen in air at sea level (21% O₂, 760 mmHg) is approximately 160 mmHg.",
      provenance:
        "Dalton's Law of Partial Pressures. Original draft — requires source review before approval.",
      assumptions: ["Ideal gas behavior assumed.", "Sea-level atmospheric pressure (760 mmHg)."],
    },
    {
      id: factId("bf-fact-capillary-structure"),
      kind: "atomicKnowledge",
      statement:
        "Capillaries are the smallest blood vessels, with walls one cell thick. Their thin walls and large combined surface area enable rapid exchange of gases, nutrients, and waste products between blood and surrounding tissue.",
      provenance:
        "Standard anatomy and physiology curriculum. Original draft — requires source review before approval.",
      assumptions: [
        "Healthy, non-diseased capillary beds assumed.",
        "Exchange direction depends on concentration and pressure gradients.",
      ],
    },
    {
      id: factId("bf-fact-rbc-hemoglobin"),
      kind: "atomicKnowledge",
      statement:
        "Red blood cells (erythrocytes) carry hemoglobin, a protein with four iron-containing heme groups. Each heme can reversibly bind one oxygen molecule, so each hemoglobin can carry up to four oxygen molecules.",
      provenance:
        "Standard biochemistry and physiology curriculum. Original draft — requires source review before approval.",
      assumptions: [
        "Normal adult hemoglobin A (α₂β₂ tetramer) assumed.",
        "Iron is in the ferrous (Fe²⁺) state for oxygen binding.",
      ],
    },
    {
      id: factId("bf-fact-cooperativity"),
      kind: "atomicKnowledge",
      statement:
        "Hemoglobin binds oxygen cooperatively: binding at one heme site increases the affinity of the remaining sites. This produces the characteristic sigmoidal shape of the oxygen-hemoglobin dissociation curve.",
      provenance:
        "Established from X-ray crystallography and binding kinetics studies. Original draft — requires source review before approval.",
      assumptions: [
        "Normal adult hemoglobin A assumed.",
        "No significant hemoglobin variants (HbS, HbF) present.",
      ],
    },
    {
      id: factId("bf-fact-bohr-effect"),
      kind: "atomicKnowledge",
      statement:
        "Increased CO₂ and decreased pH reduce hemoglobin's affinity for oxygen, shifting the oxygen-hemoglobin dissociation curve rightward and promoting oxygen release to tissues (Bohr effect).",
      provenance:
        "Bohr effect, described by Christian Bohr (1904). Original draft — requires source review before approval.",
      assumptions: [
        "Applies to hemoglobin A under physiological temperature.",
        "2,3-BPG concentration assumed at a normal resting level.",
      ],
    },
    {
      id: factId("bf-fact-alveolar-anatomy"),
      kind: "atomicKnowledge",
      statement:
        "Alveoli are tiny air sacs at the ends of the bronchial tree. An adult human has roughly 300–500 million alveoli, giving a total surface area of 50–70 m². Each alveolus is surrounded by a dense capillary network.",
      provenance:
        "Standard pulmonary anatomy curriculum. Original draft — requires source review before approval.",
      assumptions: [
        "Healthy, non-diseased lung assumed.",
        "Values are averages; individual variation is significant.",
      ],
    },
  ],

  // --------------------------------------------------------------------------
  // Learning tools
  // --------------------------------------------------------------------------
  tools: [
    {
      id: toolId("bf-tool-odc"),
      name: "Oxygen-Hemoglobin Dissociation Curve",
      description:
        "A sigmoidal graph of hemoglobin oxygen saturation (%) against partial pressure of oxygen (mmHg). Used to predict how much oxygen hemoglobin loads or unloads at any given partial pressure, and to show the effect of Bohr shifts.",
    },
    {
      id: toolId("bf-tool-fick-formula"),
      name: "Fick's Law Formula",
      description:
        "J = D · A · (ΔP / Δx), where J is diffusion flux, D is diffusion coefficient, A is surface area, ΔP is partial pressure gradient, and Δx is membrane thickness. Used to predict direction and rate of gas movement.",
    },
  ],

  // --------------------------------------------------------------------------
  // Resources
  // --------------------------------------------------------------------------
  resources: [
    {
      id: resourceId("bf-res-cell-diagram"),
      kind: "text",
      label: "OpenStax: cells, mitochondria, and ATP",
      url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/3-2-the-cytoplasm-and-cellular-organelles",
    },
    {
      id: resourceId("bf-res-lung-diagram"),
      kind: "text",
      label: "OpenStax: airways and alveoli",
      url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/22-1-organs-and-structures-of-the-respiratory-system",
    },
    {
      id: resourceId("bf-res-alveolus-capillary"),
      kind: "text",
      label: "OpenStax: the respiratory membrane",
      url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/22-1-organs-and-structures-of-the-respiratory-system",
    },
    {
      id: resourceId("bf-res-circulation-diagram"),
      kind: "diagram",
      label: "Diagram: systemic and pulmonary circulation loops",
    },
    {
      id: resourceId("bf-res-rbc-diagram"),
      kind: "text",
      label: "OpenStax: red cells and hemoglobin",
      url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/22-5-transport-of-gases",
    },
    {
      id: resourceId("bf-res-odc-diagram"),
      kind: "text",
      label: "OpenStax: oxygen binding and saturation",
      url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/22-5-transport-of-gases",
    },
    {
      id: resourceId("bf-res-diffusion-animation"),
      kind: "text",
      label: "OpenStax: partial pressure and gas exchange",
      url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/22-4-gas-exchange",
    },
  ],

  // --------------------------------------------------------------------------
  // Concepts (8 total)
  // --------------------------------------------------------------------------
  concepts: [
    // 1. Cells and what they need
    {
      id: conceptId("bf-concept-cells-and-needs"),
      prerequisiteConceptIds: [],
      title: "Cells and their energy needs",
      body:
        "Your body is made of cells: small living units enclosed by a membrane, a thin boundary that separates their inside from their surroundings. Cells do jobs such as moving a muscle or sending a nerve signal. Those jobs require energy. Food supplies molecules, including the sugar glucose, that can be broken down to release energy.\n\nCells transfer some of that energy into ATP, a small molecule that can supply energy to other chemical reactions. Most human cells have mitochondria, structures where oxygen helps complete an efficient energy-releasing process called aerobic respiration. Oxygen is used, and carbon dioxide and water are produced. Some cells are exceptions: mature red blood cells have no mitochondria and make ATP without using the oxygen they carry.\n\nThis creates a transport problem. How can oxygen from the air reach cells deep inside your body, and how can their carbon dioxide get back out? Your lungs exchange gases with the air; your circulating blood carries gases between lungs and tissues.",
      factIds: [factId("bf-fact-aerobic-respiration")],
      resourceIds: [resourceId("bf-res-cell-diagram")],
    },

    // 2. How air reaches the alveoli
    {
      id: conceptId("bf-concept-air-to-alveoli"),
      prerequisiteConceptIds: [],
      title: "Airways and alveoli",
      body:
        "Air passes down the trachea, or windpipe, into two branching tubes called bronchi. Their smaller branches, called bronchioles, end in clusters of tiny air sacs called alveoli. An alveolus is one of these sacs; alveoli is the plural. Its inside contains air, while tiny blood vessels wrap around its outside. Air and blood normally stay in separate spaces.\n\nThe diaphragm is a broad muscle below the lungs. When it contracts, the chest expands and pressure inside the lungs falls slightly below the pressure outside. Air then flows inward. When the breathing muscles relax during a quiet breath, the lungs recoil and air flows out. This movement refreshes the air in the sacs.\n\nThe sacs have thin walls. A gas must cross this thin boundary to get from the air to the surrounding blood. Breathing brings air close to blood; it does not, by itself, explain how oxygen crosses that boundary.",
      factIds: [factId("bf-fact-alveolar-anatomy")],
      resourceIds: [resourceId("bf-res-lung-diagram"), resourceId("bf-res-alveolus-capillary")],
    },

    // 3. Partial pressure — what it is and why it matters
    {
      id: conceptId("bf-concept-partial-pressure"),
      prerequisiteConceptIds: [],
      title: "Partial pressure",
      body:
        "Gas molecules move and collide with surrounding surfaces. Those collisions create pressure. The pressure contributed by just one kind of gas is its partial pressure. For an ideal gas mixture, its partial pressure equals its fraction of the mixture multiplied by total pressure.\n\nFor example, dry air containing 21% oxygen at a total pressure of 760 mmHg has an oxygen partial pressure of about 160 mmHg: 0.21 × 760. Here mmHg is a pressure unit, and 760 mmHg is the assumed total pressure. Air inside the lungs is warmed, humidified, and mixed with gas already present, so this dry-air value is not the oxygen pressure in an alveolus.\n\nOxygen also dissolves in liquid. Its dissolved partial pressure describes its tendency to leave the liquid for a gas phase. Across a gas-permeable boundary, a higher oxygen partial pressure on one side than the other supports net movement toward the lower side. Oxygen bound to hemoglobin adds carrying capacity but does not directly set dissolved oxygen partial pressure.",
      factIds: [factId("bf-fact-dalton"), factId("bf-fact-fick")],
      resourceIds: [resourceId("bf-res-diffusion-animation")],
    },

    // 4. Diffusion across the alveolar membrane
    {
      id: conceptId("bf-concept-alveolar-diffusion"),
      prerequisiteConceptIds: [conceptId("bf-concept-air-to-alveoli"), conceptId("bf-concept-partial-pressure")],
      title: "Gas exchange at the alveolus",
      body:
        "An alveolus is a tiny air sac with a thin wall. A capillary is a tiny blood vessel alongside it. Their walls and the thin space between them form the air–blood exchange barrier. Oxygen can dissolve into this barrier and cross it by diffusion: random molecular motion with a net flow down a partial-pressure difference.\n\nFor an illustrative healthy resting comparison, assume alveolar oxygen partial pressure is about 100 mmHg and blood arriving at the lung capillary is about 40 mmHg. Oxygen therefore moves into the blood overall. These are approximate pressures, not percentages of hemoglobin saturation. As blood gains oxygen, its dissolved oxygen pressure rises and the difference becomes smaller.\n\nA broad exchange surface and a thin barrier help this happen rapidly. Carbon dioxide usually has the opposite pressure difference, so it diffuses from blood toward alveolar air and can then be breathed out. Diffusion explains crossing; blood circulation explains delivery to distant cells.",
      factIds: [factId("bf-fact-fick"), factId("bf-fact-dalton"), factId("bf-fact-alveolar-anatomy")],
      resourceIds: [resourceId("bf-res-alveolus-capillary"), resourceId("bf-res-diffusion-animation")],
    },

    // 5. Circulation and capillaries — getting blood to tissues
    {
      id: conceptId("bf-concept-circulation"),
      prerequisiteConceptIds: [conceptId("bf-concept-cells-and-needs")],
      title: "Blood circulation and capillaries",
      body:
        "Blood is a moving liquid containing cells. Its liquid component is plasma. Red blood cells are small cells suspended in the plasma that carry most of the blood's oxygen. The heart is a muscular pump that keeps blood moving through tubes called blood vessels.\n\nBlood takes two connected trips. From the right side of the heart it travels through the lungs and returns to the left side. From the left side it travels through the rest of the body and returns to the right side. These are the pulmonary and systemic circuits. Arteries carry blood away from the heart; veins return it. Those names describe direction, not oxygen content.\n\nBetween arteries and veins are networks of tiny vessels called capillaries. Their thin walls place blood close to nearby cells without mixing blood directly into those cells. In the lungs, capillaries wrap around air sacs. In tissues, capillaries pass near working cells. These two locations let the same moving blood pick up oxygen in one place and release it in another.",
      factIds: [factId("bf-fact-capillary-structure")],
      resourceIds: [resourceId("bf-res-circulation-diagram")],
    },

    // 6. Red blood cells and hemoglobin loading
    {
      id: conceptId("bf-concept-hemoglobin-loading"),
      prerequisiteConceptIds: [conceptId("bf-concept-circulation"), conceptId("bf-concept-alveolar-diffusion")],
      title: "Red cells and hemoglobin loading",
      body:
        "A little oxygen dissolves in blood plasma, its liquid component. Much more binds to hemoglobin, a protein packed inside red blood cells. Binding is reversible: oxygen can attach and later detach. Each normal adult hemoglobin molecule has four iron-containing sites, and each site can bind one oxygen molecule.\n\nBinding one oxygen makes other sites more likely to bind it. This is cooperative binding. A graph of oxygen pressure against the fraction of occupied sites therefore has a bent, S-like shape rather than a straight line. Saturation is the percentage of available binding sites occupied by oxygen. It is different from partial pressure, which concerns dissolved oxygen.\n\nIn the lungs, high oxygen partial pressure favors binding. In a typical resting example, incoming mixed venous blood at about 40 mmHg is roughly 75% saturated; at about 100 mmHg it approaches 97–98% saturation. These are approximations for healthy adult hemoglobin under ordinary conditions, not fixed values for every person.",
      factIds: [factId("bf-fact-rbc-hemoglobin"), factId("bf-fact-cooperativity"), factId("bf-fact-dalton")],
      resourceIds: [resourceId("bf-res-rbc-diagram"), resourceId("bf-res-odc-diagram")],
    },

    // 7. Tissue oxygen unloading and the Bohr effect
    {
      id: conceptId("bf-concept-bohr-unloading"),
      prerequisiteConceptIds: [conceptId("bf-concept-hemoglobin-loading"), conceptId("bf-concept-partial-pressure")],
      title: "Oxygen unloading and the Bohr effect",
      body:
        "Working cells consume oxygen. This lowers oxygen partial pressure near them relative to the blood that arrives. Dissolved oxygen diffuses from blood toward the cells, and some oxygen bound to hemoglobin detaches to replace it. The falling pressure therefore favors unloading.\n\nCells also produce carbon dioxide. Some carbon dioxide reacts with water through a series of reactions that can increase hydrogen-ion concentration. The pH scale describes this: a lower pH means a higher hydrogen-ion concentration. Increased carbon dioxide and lower pH reduce hemoglobin's oxygen affinity, meaning its tendency to hold oxygen at a given oxygen pressure. This is the Bohr effect.\n\nOn an oxygen–hemoglobin curve, reduced affinity appears as a rightward shift: at the same oxygen partial pressure, fewer binding sites remain occupied. More oxygen can be released to tissue. This supplements the pressure-driven unloading; it does not require all working tissues to produce lactate or become severely acidic.",
      factIds: [factId("bf-fact-bohr-effect"), factId("bf-fact-cooperativity"), factId("bf-fact-dalton")],
      resourceIds: [resourceId("bf-res-odc-diagram")],
    },

    // 8. Random molecular motion and diffusion from first principles
    {
      id: conceptId("bf-concept-diffusion-mechanism"),
      prerequisiteConceptIds: [conceptId("bf-concept-partial-pressure")],
      title: "Diffusion from random motion",
      body:
        "At ordinary temperatures, molecules already move randomly. Imagine many oxygen molecules on one side of a thin, permeable boundary and fewer on the other. Molecules cross in both directions. More start on the crowded side, so more cross from that side during the same interval. The difference between the two crossing rates is net movement.\n\nThis spreading is diffusion. It does not need a molecular pump or direct ATP spending at the crossing point. Movement in both directions continues even when there is no net movement. For oxygen crossing between air and liquid, compare oxygen partial pressures, not simply the total numbers of oxygen molecules in different materials.\n\nA larger exchange area provides more places to cross. A thinner boundary shortens the crossing distance. A larger partial-pressure difference increases the net drive. These relationships explain why lung air sacs are numerous and their exchange walls are thin.",
      factIds: [factId("bf-fact-fick"), factId("bf-fact-dalton")],
      resourceIds: [resourceId("bf-res-diffusion-animation")],
    },
  ],

  // --------------------------------------------------------------------------
  // Connectors — non-linear; multiple outgoing paths at key branch concepts
  // --------------------------------------------------------------------------
  connectors: [
    // From cells-and-needs
    {
      id: connectorId("bf-conn-cells-to-air"),
      question: "Since most cells use oxygen continuously, how does the body even get oxygen from the air to begin with?",
      sourceConceptId: conceptId("bf-concept-cells-and-needs"),
      destinationConceptId: conceptId("bf-concept-air-to-alveoli"),
    },
    {
      id: connectorId("bf-conn-cells-to-circulation"),
      question: "Cells are deep inside tissues — how does oxygen-carrying blood even reach them?",
      sourceConceptId: conceptId("bf-concept-cells-and-needs"),
      destinationConceptId: conceptId("bf-concept-circulation"),
    },

    // From air-to-alveoli
    {
      id: connectorId("bf-conn-air-to-pressure"),
      question: "Air reaches the alveoli — but what actually drives oxygen molecules to cross into the blood?",
      sourceConceptId: conceptId("bf-concept-air-to-alveoli"),
      destinationConceptId: conceptId("bf-concept-partial-pressure"),
    },
    {
      id: connectorId("bf-conn-air-to-diffusion-mechanism"),
      question: "What is the physical mechanism that moves gas molecules from one side of a membrane to the other?",
      sourceConceptId: conceptId("bf-concept-air-to-alveoli"),
      destinationConceptId: conceptId("bf-concept-diffusion-mechanism"),
    },

    // From partial-pressure
    {
      id: connectorId("bf-conn-pressure-to-alveolar-diffusion"),
      question: "Now that I know what partial pressure is, how does it drive oxygen across the alveolar membrane specifically?",
      sourceConceptId: conceptId("bf-concept-partial-pressure"),
      destinationConceptId: conceptId("bf-concept-alveolar-diffusion"),
    },
    {
      id: connectorId("bf-conn-pressure-to-bohr"),
      question: "How does the partial pressure of oxygen in tissue compare to the lungs, and what does that mean for unloading?",
      sourceConceptId: conceptId("bf-concept-partial-pressure"),
      destinationConceptId: conceptId("bf-concept-bohr-unloading"),
    },

    // From diffusion-mechanism
    {
      id: connectorId("bf-conn-diffusion-to-alveolar"),
      question: "How is this random-motion diffusion process specifically set up at the alveolar-capillary interface?",
      sourceConceptId: conceptId("bf-concept-diffusion-mechanism"),
      destinationConceptId: conceptId("bf-concept-alveolar-diffusion"),
    },

    // From alveolar-diffusion
    {
      id: connectorId("bf-conn-alveolar-to-loading"),
      question: "Once oxygen crosses into the blood, how does the blood carry so much of it without just dissolving it?",
      sourceConceptId: conceptId("bf-concept-alveolar-diffusion"),
      destinationConceptId: conceptId("bf-concept-hemoglobin-loading"),
    },
    {
      id: connectorId("bf-conn-alveolar-to-circulation"),
      question: "After loading in the lungs, how does oxygenated blood get distributed to every tissue in the body?",
      sourceConceptId: conceptId("bf-concept-alveolar-diffusion"),
      destinationConceptId: conceptId("bf-concept-circulation"),
    },

    // From circulation
    {
      id: connectorId("bf-conn-circulation-to-loading"),
      question: "Blood reaches the lungs — what happens to it there to pick up oxygen?",
      sourceConceptId: conceptId("bf-concept-circulation"),
      destinationConceptId: conceptId("bf-concept-hemoglobin-loading"),
    },
    {
      id: connectorId("bf-conn-circulation-to-bohr"),
      question: "Blood arrives at tissues low in oxygen — what determines how much oxygen hemoglobin releases there?",
      sourceConceptId: conceptId("bf-concept-circulation"),
      destinationConceptId: conceptId("bf-concept-bohr-unloading"),
    },

    // From hemoglobin-loading
    {
      id: connectorId("bf-conn-loading-to-bohr"),
      question: "Hemoglobin is fully loaded in the lungs — if it holds oxygen so tightly, what makes it release oxygen in the tissues?",
      sourceConceptId: conceptId("bf-concept-hemoglobin-loading"),
      destinationConceptId: conceptId("bf-concept-bohr-unloading"),
    },

    // From bohr-unloading — cycle back to reinforce earlier concepts
    {
      id: connectorId("bf-conn-bohr-to-cells"),
      question: "Now that oxygen has been delivered to tissues, what do cells actually do with it?",
      sourceConceptId: conceptId("bf-concept-bohr-unloading"),
      destinationConceptId: conceptId("bf-concept-cells-and-needs"),
    },
    {
      id: connectorId("bf-conn-bohr-to-pressure"),
      question: "The Bohr effect depends on CO₂ levels — how does partial pressure relate to the CO₂ that leaves the tissues?",
      sourceConceptId: conceptId("bf-concept-bohr-unloading"),
      destinationConceptId: conceptId("bf-concept-partial-pressure"),
    },
  ],

  // --------------------------------------------------------------------------
  // Objectives
  // --------------------------------------------------------------------------
  objectives: [
    {
      id: objectiveId("bf-obj-read-odc"),
      skill: "Interpret",
      content:
        "Given a partial pressure of oxygen, read the corresponding hemoglobin saturation from the oxygen-hemoglobin dissociation curve, and explain what a rightward Bohr shift means for oxygen delivery to active tissue.",
      requiredToolIds: [toolId("bf-tool-odc")],
      appliedFactIds: [factId("bf-fact-bohr-effect"), factId("bf-fact-cooperativity")],
    },
    {
      id: objectiveId("bf-obj-fick-apply"),
      skill: "Apply",
      content:
        "Use Fick's Law to predict the direction and relative magnitude of oxygen diffusion across the alveolar-capillary membrane given surface area, membrane thickness, and partial pressure data.",
      requiredToolIds: [toolId("bf-tool-fick-formula")],
      appliedFactIds: [factId("bf-fact-fick"), factId("bf-fact-dalton")],
    },
    {
      id: objectiveId("bf-obj-explain-loading"),
      skill: "Explain",
      content:
        "Describe how cooperative binding and the sigmoidal dissociation curve allow hemoglobin to load nearly completely in the lungs and unload substantially in peripheral tissues.",
      requiredToolIds: [toolId("bf-tool-odc")],
      appliedFactIds: [factId("bf-fact-cooperativity"), factId("bf-fact-rbc-hemoglobin")],
    },
  ],

  // --------------------------------------------------------------------------
  // Topics
  // --------------------------------------------------------------------------
  topics: [
    {
      id: topicId("bf-topic-cellular-energy"),
      name: "Cellular Energy and Oxygen Demand",
      conceptIds: [conceptId("bf-concept-cells-and-needs")],
    },
    {
      id: topicId("bf-topic-lung-anatomy-diffusion"),
      name: "Lung Anatomy and Gas Exchange",
      conceptIds: [
        conceptId("bf-concept-air-to-alveoli"),
        conceptId("bf-concept-alveolar-diffusion"),
        conceptId("bf-concept-diffusion-mechanism"),
        conceptId("bf-concept-partial-pressure"),
      ],
    },
    {
      id: topicId("bf-topic-transport-delivery"),
      name: "Oxygen Transport and Tissue Delivery",
      conceptIds: [
        conceptId("bf-concept-circulation"),
        conceptId("bf-concept-hemoglobin-loading"),
        conceptId("bf-concept-bohr-unloading"),
      ],
    },
  ],

  principles: [],
};

// ============================================================================
// Math foundations — input/output through the derivative
// ============================================================================

export const mathFoundations: Textbook = {
  id: textbookId("math-foundations-v1"),
  title: "What Does It Mean for a Function to Change — and How Fast?",
  reviewStatus: "pending",

  // --------------------------------------------------------------------------
  // Facts
  // --------------------------------------------------------------------------
  facts: [
    {
      id: factId("mf-fact-function-definition"),
      kind: "axiom",
      statement:
        "A function is a rule that assigns exactly one output value to each valid input value. The domain is the set of all allowed inputs; the range is the set of all outputs the function actually produces.",
      provenance:
        "Standard precalculus definition. Original draft — requires source review before approval.",
      assumptions: [
        "Single-variable functions over real numbers unless stated otherwise.",
        "'Exactly one output' distinguishes a function from a general relation.",
      ],
    },
    {
      id: factId("mf-fact-secant-slope"),
      kind: "axiom",
      statement:
        "The average rate of change of f over the interval [a, a+h] equals [f(a+h) − f(a)] / h, which is the slope of the secant line through the two points (a, f(a)) and (a+h, f(a+h)) on the graph.",
      provenance:
        "Definition of slope applied to two points on a curve. Original draft — requires source review before approval.",
      assumptions: ["h ≠ 0.", "f is defined at both a and a+h."],
    },
    {
      id: factId("mf-fact-limit-definition"),
      kind: "axiom",
      statement:
        "The derivative of f at a is defined as f′(a) = lim_{h→0} [f(a+h) − f(a)] / h, provided this limit exists and is finite.",
      provenance:
        "Limit definition of the derivative (Newton, Leibniz; formalised by Cauchy and Weierstrass in the 19th century). Original draft — requires source review before approval.",
      assumptions: [
        "f is defined in an open interval containing a.",
        "The limit must exist and be finite for f to be differentiable at a.",
      ],
    },
    {
      id: factId("mf-fact-tangent-line"),
      kind: "atomicKnowledge",
      statement:
        "The tangent line to the graph of f at x = a has slope f′(a) and passes through the point (a, f(a)). It is the unique line that best approximates the curve locally near a.",
      provenance:
        "Consequence of the limit definition of the derivative. Original draft — requires source review before approval.",
      assumptions: ["f is differentiable at a."],
    },
    {
      id: factId("mf-fact-differentiability-implies-continuity"),
      kind: "atomicKnowledge",
      statement:
        "If f is differentiable at a, then f is continuous at a. The converse is false: a function can be continuous at a point without being differentiable there (e.g., f(x) = |x| at x = 0).",
      provenance:
        "Standard result in real analysis. Original draft — requires source review before approval.",
      assumptions: ["Single-variable real function.", "Differentiability in the standard limit sense."],
    },
    {
      id: factId("mf-fact-linear-function"),
      kind: "axiom",
      statement:
        "A linear function has the form f(x) = mx + b. Its rate of change is constant and equal to m everywhere. The average rate of change over any interval equals m, so the derivative is m at every point.",
      provenance:
        "Foundational algebra. Original draft — requires source review before approval.",
      assumptions: ["m and b are real constants."],
    },
  ],

  // --------------------------------------------------------------------------
  // Learning tools
  // --------------------------------------------------------------------------
  tools: [
    {
      id: toolId("mf-tool-difference-quotient"),
      name: "Difference Quotient",
      description:
        "[f(a+h) − f(a)] / h — evaluates the average rate of change of f over an interval of width h starting at a. The fundamental expression from which the derivative is built.",
    },
    {
      id: toolId("mf-tool-limit-eval"),
      name: "Limit Evaluation",
      description:
        "The process of determining the value that an expression approaches as an input approaches a target value. Used to take h → 0 in the difference quotient and find the derivative.",
    },
    {
      id: toolId("mf-tool-graphing"),
      name: "Graphing Tool (e.g., Desmos)",
      description:
        "Interactive graph used to visualise function shape, secant lines, and how secant slopes converge to a tangent slope as the interval shrinks.",
    },
  ],

  // --------------------------------------------------------------------------
  // Resources
  // --------------------------------------------------------------------------
  resources: [
    {
      id: resourceId("mf-res-function-graph"),
      kind: "diagram",
      label: "Diagram: function graph with labelled input/output pair",
    },
    {
      id: resourceId("mf-res-secant-diagram"),
      kind: "diagram",
      label: "Diagram: secant line through two points on a curve",
    },
    {
      id: resourceId("mf-res-desmos-secant"),
      kind: "activity",
      label: "Desmos: secant lines converging to a tangent as h → 0",
      url: "https://www.desmos.com",
    },
    {
      id: resourceId("mf-res-limit-diagram"),
      kind: "diagram",
      label: "Diagram: difference quotient values as h approaches 0",
    },
    {
      id: resourceId("mf-res-tangent-diagram"),
      kind: "diagram",
      label: "Diagram: tangent line at a point with slope f′(a)",
    },
  ],

  // --------------------------------------------------------------------------
  // Concepts (6 total)
  // --------------------------------------------------------------------------
  concepts: [
    // 1. Functions: input/output
    {
      id: conceptId("mf-concept-functions"),
      prerequisiteConceptIds: [],
      title: "Functions: inputs and outputs",
      body:
        "A function is a rule. You feed it an input — a number, a time, a temperature — and it produces exactly one output. That 'exactly one' rule is what distinguishes a function from a vague relationship: every input has a definite answer.\n\nA useful way to picture this is a machine with a slot: you drop a number in the top, the machine processes it, and one result comes out the bottom. The collection of numbers you are allowed to feed in is the domain; the collection of values that can come out is the range.\n\nLinear functions — like $f(x) = 3x + 2$ — are the simplest case: a constant rate of change. For every one unit you increase x, the output increases by exactly 3. Functions become interesting when this rate is not constant: a falling object accelerates, a population grows exponentially, a drug concentration peaks and declines.",
      factIds: [factId("mf-fact-function-definition"), factId("mf-fact-linear-function")],
      resourceIds: [resourceId("mf-res-function-graph")],
    },

    // 2. What does change mean for a function?
    {
      id: conceptId("mf-concept-change"),
      prerequisiteConceptIds: [conceptId("mf-concept-functions")],
      title: "Change in input and output",
      body:
        "When a function changes, its output value shifts as the input moves. The simplest question we can ask is: how much did the output change, and over how big an input change did that happen?\n\nFor a linear function, this ratio is constant everywhere. But for a curve — say, the height of a ball thrown upward — the ratio changes from moment to moment. At the peak of the arc, the ball is not rising or falling at all; just before and just after, it is. The function itself does not 'know' about rates; the rate is something we calculate from comparing output values at two input positions.\n\nFormalising this question — given two input values a and a+h, how much does the output change per unit of input? — is the starting point for differential calculus.",
      factIds: [factId("mf-fact-function-definition"), factId("mf-fact-linear-function"), factId("mf-fact-secant-slope")],
      resourceIds: [resourceId("mf-res-function-graph"), resourceId("mf-res-secant-diagram")],
    },

    // 3. Average rate of change — the difference quotient
    {
      id: conceptId("mf-concept-average-rate"),
      prerequisiteConceptIds: [conceptId("mf-concept-change")],
      title: "Average rate of change",
      body:
        "Given a function f and two input values a and a+h, the average rate of change over that interval is the ratio of the output change to the input change: $\\frac{f(a+h)-f(a)}{h}$. This is called the difference quotient.\n\nGeometrically, this ratio is the slope of the secant line — the straight line that passes through the two points (a, f(a)) and (a+h, f(a+h)) on the graph. 'Secant' just means 'cutting': the line cuts across the curve at two points.\n\nThe average rate tells you: on the whole, how fast was the function changing across this stretch? It is not the same as how fast it was changing at a single instant — it averages the behaviour over the entire interval. For a linear function, the secant is always the function itself, so average rate equals the constant slope. For a curve, the secant's slope depends on both which point you start at and how wide the interval is.",
      factIds: [factId("mf-fact-secant-slope"), factId("mf-fact-linear-function")],
      resourceIds: [resourceId("mf-res-secant-diagram"), resourceId("mf-res-desmos-secant")],
    },

    // 4. What happens as the interval shrinks?
    {
      id: conceptId("mf-concept-shrinking-interval"),
      prerequisiteConceptIds: [conceptId("mf-concept-average-rate")],
      title: "Shrinking intervals",
      body:
        "Fix the left endpoint a and let h get smaller and smaller. Each time you shrink h, you pick a right endpoint closer to a, and the secant line rotates around the fixed point (a, f(a)). Its slope changes with every new h.\n\nYou can compute the difference quotient for h = 1, then h = 0.1, then h = 0.01, and so on. For many functions, these values approach a single number. For example, if $f(x)=x^2$, the difference quotient $\\frac{f(a+h)-f(a)}{h}=\\frac{2ah+h^2}{h}=2a+h$. As $h\\to 0$, this approaches 2a — a definite number that depends on where a is, but not on h at all.\n\nNot every function behaves this way. At a sharp corner (like the tip of |x|), the slope approaches different values from the left and right as $h\\to 0$, so no unique limit exists. This is the concept that separates 'continuous but not smooth' from 'differentiable'.",
      factIds: [factId("mf-fact-secant-slope"), factId("mf-fact-limit-definition"), factId("mf-fact-differentiability-implies-continuity")],
      resourceIds: [resourceId("mf-res-desmos-secant"), resourceId("mf-res-limit-diagram")],
    },

    // 5. The derivative — the limit of the difference quotient
    {
      id: conceptId("mf-concept-derivative"),
      prerequisiteConceptIds: [conceptId("mf-concept-shrinking-interval")],
      title: "The derivative",
      body:
        "You cycle 60 metres in 10 seconds. Your average speed was 6 metres per second. But you might have started slowly and sped up. What would your speedometer have shown exactly five seconds into the ride?\n\nImagine filming the ride. Look at how far the bike moved between the fifth and sixth seconds. Now use a tenth of a second, then a hundredth. Divide the distance by the time each time. If those speeds settle toward the same number from just before and just after the fifth second, that number is your speed at that instant.\n\nThe derivative tells you how fast one quantity is changing at a particular moment. On a graph of distance against time, it is the slope of the tangent line at that moment. A steep upward line means you are covering distance quickly.\n\nIn symbols, $f(a)$ is your distance at time $a$, and $h$ is a short time interval. The fraction is distance gained divided by time taken: $f'(a)=\\lim_{h\\to 0}\\frac{f(a+h)-f(a)}{h}$. We let the interval shrink while it is still nonzero. At a sharp corner, the slopes from the two sides disagree, so there is no single derivative there.",
      factIds: [factId("mf-fact-limit-definition"), factId("mf-fact-tangent-line"), factId("mf-fact-differentiability-implies-continuity")],
      resourceIds: [resourceId("mf-res-limit-diagram"), resourceId("mf-res-tangent-diagram")],
    },

    // 6. Interpreting the derivative — what does the number mean?
    {
      id: conceptId("mf-concept-derivative-interpretation"),
      prerequisiteConceptIds: [conceptId("mf-concept-derivative")],
      title: "Interpreting a derivative",
      body:
        "A derivative value like f′(3) = 5 means: at the input x = 3, the function's output is increasing at a rate of 5 units of output per 1 unit of input. If f measures position in metres and the input is time in seconds, then f′(3) = 5 means the object is moving at 5 m/s at t = 3.\n\nA positive derivative means the function is rising at that input; a negative derivative means it is falling; a derivative of zero means the function is momentarily flat — neither rising nor falling. These zero-derivative points are candidates for local maxima and minima.\n\nThe tangent line at any point carries all this information geometrically. Its slope is the derivative; its y-intercept can be found from the point-slope form $y-f(a)=f'(a)(x-a)$. This linear approximation is surprisingly useful: near x = a, the tangent line closely tracks the function, which is the foundation for Newton's method, linearisation in physics, and error analysis.",
      factIds: [factId("mf-fact-tangent-line"), factId("mf-fact-limit-definition")],
      resourceIds: [resourceId("mf-res-tangent-diagram"), resourceId("mf-res-desmos-secant")],
    },
  ],

  // --------------------------------------------------------------------------
  // Connectors — builds forward with return paths
  // --------------------------------------------------------------------------
  connectors: [
    // From functions
    {
      id: connectorId("mf-conn-functions-to-change"),
      question: "Now that I know a function maps inputs to outputs, what does it mean for that mapping to change?",
      sourceConceptId: conceptId("mf-concept-functions"),
      destinationConceptId: conceptId("mf-concept-change"),
    },

    // From change — two outgoing
    {
      id: connectorId("mf-conn-change-to-average"),
      question: "How do we actually measure how much a function changed over some interval?",
      sourceConceptId: conceptId("mf-concept-change"),
      destinationConceptId: conceptId("mf-concept-average-rate"),
    },
    {
      id: connectorId("mf-conn-change-to-shrinking"),
      question: "What if I want to know the rate at a single input point, not over an interval?",
      sourceConceptId: conceptId("mf-concept-change"),
      destinationConceptId: conceptId("mf-concept-shrinking-interval"),
    },

    // From average-rate — two outgoing
    {
      id: connectorId("mf-conn-average-to-shrinking"),
      question: "What happens to the average rate if I make the interval smaller and smaller?",
      sourceConceptId: conceptId("mf-concept-average-rate"),
      destinationConceptId: conceptId("mf-concept-shrinking-interval"),
    },
    {
      id: connectorId("mf-conn-average-to-interpretation"),
      question: "In a real problem — like position and velocity — what does the average rate number actually mean?",
      sourceConceptId: conceptId("mf-concept-average-rate"),
      destinationConceptId: conceptId("mf-concept-derivative-interpretation"),
    },

    // From shrinking-interval
    {
      id: connectorId("mf-conn-shrinking-to-derivative"),
      question: "If the secant slopes converge to a single value as h → 0, what do we call that value and how do we define it precisely?",
      sourceConceptId: conceptId("mf-concept-shrinking-interval"),
      destinationConceptId: conceptId("mf-concept-derivative"),
    },

    // From derivative — two outgoing
    {
      id: connectorId("mf-conn-derivative-to-interpretation"),
      question: "I have a number f′(a) — what does that number actually tell me about the function or the real-world situation it models?",
      sourceConceptId: conceptId("mf-concept-derivative"),
      destinationConceptId: conceptId("mf-concept-derivative-interpretation"),
    },
    {
      id: connectorId("mf-conn-derivative-to-average"),
      question: "How does the instantaneous rate I just computed relate to the average rates I was computing before?",
      sourceConceptId: conceptId("mf-concept-derivative"),
      destinationConceptId: conceptId("mf-concept-average-rate"),
    },

    // From interpretation — cycle back
    {
      id: connectorId("mf-conn-interpretation-to-functions"),
      question: "Since the derivative is itself a function, what can we say about the domain of f′ relative to the domain of f?",
      sourceConceptId: conceptId("mf-concept-derivative-interpretation"),
      destinationConceptId: conceptId("mf-concept-functions"),
    },
  ],

  // --------------------------------------------------------------------------
  // Objectives
  // --------------------------------------------------------------------------
  objectives: [
    {
      id: objectiveId("mf-obj-compute-dq"),
      skill: "Compute",
      content:
        "Given a function f and a point a, write and evaluate the difference quotient [f(a+h) − f(a)] / h for a specific h, and interpret the result as a slope.",
      requiredToolIds: [toolId("mf-tool-difference-quotient")],
      appliedFactIds: [factId("mf-fact-secant-slope")],
    },
    {
      id: objectiveId("mf-obj-derive-from-limit"),
      skill: "Derive",
      content:
        "Apply the limit definition to find f′(a) for a polynomial function by simplifying the difference quotient algebraically and evaluating the limit as h → 0.",
      requiredToolIds: [toolId("mf-tool-difference-quotient"), toolId("mf-tool-limit-eval")],
      appliedFactIds: [factId("mf-fact-secant-slope"), factId("mf-fact-limit-definition")],
    },
    {
      id: objectiveId("mf-obj-interpret-graphically"),
      skill: "Interpret",
      content:
        "Use a graphing tool to visualise how secant lines approach the tangent line as h decreases, and explain the geometric meaning of the derivative as tangent slope.",
      requiredToolIds: [toolId("mf-tool-graphing")],
      appliedFactIds: [factId("mf-fact-tangent-line"), factId("mf-fact-limit-definition")],
    },
    {
      id: objectiveId("mf-obj-interpret-contextually"),
      skill: "Interpret",
      content:
        "Given a real-world function (e.g., position over time), state what the derivative at a specific point represents in context, including its units and sign.",
      requiredToolIds: [toolId("mf-tool-graphing")],
      appliedFactIds: [factId("mf-fact-tangent-line"), factId("mf-fact-differentiability-implies-continuity")],
    },
  ],

  // --------------------------------------------------------------------------
  // Topics
  // --------------------------------------------------------------------------
  topics: [
    {
      id: topicId("mf-topic-functions-and-change"),
      name: "Functions and What It Means to Change",
      conceptIds: [
        conceptId("mf-concept-functions"),
        conceptId("mf-concept-change"),
      ],
    },
    {
      id: topicId("mf-topic-rates-and-derivative"),
      name: "From Average Rates to the Derivative",
      conceptIds: [
        conceptId("mf-concept-average-rate"),
        conceptId("mf-concept-shrinking-interval"),
        conceptId("mf-concept-derivative"),
        conceptId("mf-concept-derivative-interpretation"),
      ],
    },
  ],

  principles: [],
};
