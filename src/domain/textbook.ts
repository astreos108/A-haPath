/**
 * Core domain types and validation for interactive textbooks.
 *
 * This module has no imports outside src/core/. It does not depend on
 * contracts, adapters, workflows, any UI framework, or any AI provider.
 */

import type {
  FactId,
  ConceptId,
  ConnectorId,
  ToolId,
  ObjectiveId,
  ResourceId,
  TopicId,
  TextbookId,
  PrincipleId,
} from "../core/identifiers.ts";

// ---------------------------------------------------------------------------
// Facts
// ---------------------------------------------------------------------------

/**
 * An axiom is a starting assumption accepted without derivation in this
 * learning context (e.g. an explicitly stated mathematical axiom).
 *
 * Atomic knowledge is a previously established result reused without
 * reconstructing its full derivation here (e.g. the Pythagorean theorem
 * used inside a physics concept).
 */
export type FactKind = "axiom" | "atomicKnowledge";

export interface Fact {
  readonly id: FactId;
  readonly kind: FactKind;
  /** Human-readable statement of the fact. */
  readonly statement: string;
  /** Where this fact originates or how it was established. */
  readonly provenance: string;
  /** Explicit assumptions under which the fact holds. */
  readonly assumptions: readonly string[];
}

// ---------------------------------------------------------------------------
// Learning tools and resources
// ---------------------------------------------------------------------------

export interface LearningTool {
  readonly id: ToolId;
  readonly name: string;
  readonly description: string;
}

export type ResourceKind = "video" | "activity" | "diagram" | "atlas" | "text";

export interface Resource {
  readonly id: ResourceId;
  readonly kind: ResourceKind;
  readonly label: string;
  /** Optional URL; may be absent for resources not yet linked. */
  readonly url?: string;
}

// ---------------------------------------------------------------------------
// Concepts
// ---------------------------------------------------------------------------

export interface Concept {
  readonly id: ConceptId;
  readonly title: string;
  readonly body: string;
  /** IDs of facts that underpin this concept. May overlap with other concepts. */
  readonly factIds: readonly FactId[];
  /** IDs of resources associated with this concept. */
  readonly resourceIds: readonly ResourceId[];
  /** Concepts that should be understood first; separate from curiosity connectors. */
  readonly prerequisiteConceptIds?: readonly ConceptId[];
}

// ---------------------------------------------------------------------------
// Connectors
// ---------------------------------------------------------------------------

/**
 * A connector is a natural question that leads from one concept to another.
 * Cycles are allowed; pedagogically useful return paths are valid.
 * Self-loops (source === destination) are not.
 */
export interface Connector {
  readonly id: ConnectorId;
  /** The natural question that motivates the journey to the next concept. */
  readonly question: string;
  readonly sourceConceptId: ConceptId;
  readonly destinationConceptId: ConceptId;
}

// ---------------------------------------------------------------------------
// Objectives
// ---------------------------------------------------------------------------

export interface Objective {
  readonly id: ObjectiveId;
  /** The ability the learner should demonstrate. */
  readonly skill: string;
  /** The subject matter the skill is applied to. */
  readonly content: string;
  /** Learning tools required to demonstrate this objective. */
  readonly requiredToolIds: readonly ToolId[];
  /** Facts the learner applies when demonstrating this objective. */
  readonly appliedFactIds: readonly FactId[];
}

// ---------------------------------------------------------------------------
// Topics
// ---------------------------------------------------------------------------

export interface Topic {
  readonly id: TopicId;
  readonly name: string;
  readonly conceptIds: readonly ConceptId[];
}

export interface Principle {
  readonly id: PrincipleId;
  readonly statement: string;
  readonly conceptIds: readonly ConceptId[];
  readonly factIds: readonly FactId[];
}

// ---------------------------------------------------------------------------
// Checks
// ---------------------------------------------------------------------------

/** One left ventricular beat: volumes in mL, pressures in mmHg. */
export interface PressureVolumeLoop {
  readonly edv: number;
  readonly esv: number;
  readonly open: number;
  readonly end: number;
  readonly fill: number;
}

/**
 * A question the learner answers inside a concept.
 *
 * "predict" is asked before the explanation. "fresh" is a new case asked after
 * it; only a fresh case can show that the learner understood the concept.
 */
export interface Check {
  readonly id: string;
  readonly conceptId: ConceptId;
  readonly kind: "predict" | "fresh";
  readonly prompt: string;
  readonly choices: readonly string[];
  /** Index of the correct choice. */
  readonly correct: number;
  readonly explanation: string;
  readonly reviewStatus: ReviewStatus;
  /** Drawn against a baseline beat: with the prompt, or once answered. */
  readonly figure?: PressureVolumeLoop & { readonly show: "before" | "after" };
}

// ---------------------------------------------------------------------------
// Textbook
// ---------------------------------------------------------------------------

export type ReviewStatus = "pending" | "approved";

export interface Textbook {
  readonly id: TextbookId;
  readonly title: string;
  /**
   * "pending" means AI-drafted or not yet educator-approved.
   * "approved" means an educator has explicitly reviewed and approved.
   * Only approved textbooks may be published.
   */
  readonly reviewStatus: ReviewStatus;
  readonly facts: readonly Fact[];
  readonly tools: readonly LearningTool[];
  readonly resources: readonly Resource[];
  readonly concepts: readonly Concept[];
  readonly connectors: readonly Connector[];
  readonly objectives: readonly Objective[];
  readonly topics: readonly Topic[];
  readonly principles: readonly Principle[];
  /** In the order they are asked within each concept. */
  readonly checks?: readonly Check[];
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

export type ValidationIssueKind =
  | "duplicateId"
  | "danglingFactRef"
  | "danglingResourceRef"
  | "danglingToolRef"
  | "blankConnectorQuestion"
  | "selfLoopConnector"
  | "connectorConceptNotOwned"
  | "objectiveDanglingFact"
  | "objectiveDanglingTool"
  | "danglingTopicConcept"
  | "danglingPrincipleReference"
  | "invalidPrerequisite"
  | "invalidCheck";

export interface ValidationIssue {
  readonly kind: ValidationIssueKind;
  readonly message: string;
  /** The IDs involved in the issue, for precise error reporting. */
  readonly ids?: readonly string[];
}

/**
 * Validates all structural invariants of a textbook.
 *
 * Returns all issues found — not just the first — so the caller can present
 * a complete report. An empty array means the textbook is structurally valid.
 *
 * Does NOT check reviewStatus; that is the workflow's responsibility.
 */
export function validateTextbook(textbook: Textbook): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  // Collect all IDs per category for duplicate and reference checks.
  const factIds = new Set<string>();
  const conceptIds = new Set<string>();
  const connectorIds = new Set<string>();
  const toolIds = new Set<string>();
  const objectiveIds = new Set<string>();
  const resourceIds = new Set<string>();
  const topicIds = new Set<string>();

  // --- Duplicate fact IDs ---
  for (const fact of textbook.facts) {
    if (factIds.has(fact.id)) {
      issues.push({
        kind: "duplicateId",
        message: `Duplicate fact ID "${fact.id}".`,
        ids: [fact.id],
      });
    } else {
      factIds.add(fact.id);
    }
  }

  // --- Duplicate tool IDs ---
  for (const tool of textbook.tools) {
    if (toolIds.has(tool.id)) {
      issues.push({
        kind: "duplicateId",
        message: `Duplicate tool ID "${tool.id}".`,
        ids: [tool.id],
      });
    } else {
      toolIds.add(tool.id);
    }
  }

  // --- Duplicate resource IDs ---
  for (const resource of textbook.resources) {
    if (resourceIds.has(resource.id)) {
      issues.push({
        kind: "duplicateId",
        message: `Duplicate resource ID "${resource.id}".`,
        ids: [resource.id],
      });
    } else {
      resourceIds.add(resource.id);
    }
  }

  // --- Duplicate concept IDs ---
  for (const concept of textbook.concepts) {
    if (conceptIds.has(concept.id)) {
      issues.push({
        kind: "duplicateId",
        message: `Duplicate concept ID "${concept.id}".`,
        ids: [concept.id],
      });
    } else {
      conceptIds.add(concept.id);
    }
  }

  // --- Duplicate connector IDs ---
  for (const connector of textbook.connectors) {
    if (connectorIds.has(connector.id)) {
      issues.push({
        kind: "duplicateId",
        message: `Duplicate connector ID "${connector.id}".`,
        ids: [connector.id],
      });
    } else {
      connectorIds.add(connector.id);
    }
  }

  // --- Duplicate objective IDs ---
  for (const objective of textbook.objectives) {
    if (objectiveIds.has(objective.id)) {
      issues.push({
        kind: "duplicateId",
        message: `Duplicate objective ID "${objective.id}".`,
        ids: [objective.id],
      });
    } else {
      objectiveIds.add(objective.id);
    }
  }

  // --- Duplicate topic IDs ---
  for (const topic of textbook.topics) {
    if (topicIds.has(topic.id)) {
      issues.push({
        kind: "duplicateId",
        message: `Duplicate topic ID "${topic.id}".`,
        ids: [topic.id],
      });
    } else {
      topicIds.add(topic.id);
    }
  }

  // --- Concept: dangling fact refs ---
  for (const concept of textbook.concepts) {
    for (const fid of concept.factIds) {
      if (!factIds.has(fid)) {
        issues.push({
          kind: "danglingFactRef",
          message: `Concept "${concept.id}" references unknown fact "${fid}".`,
          ids: [concept.id, fid],
        });
      }
    }
    for (const prerequisiteId of concept.prerequisiteConceptIds ?? []) {
      if (prerequisiteId === concept.id || !textbook.concepts.some(item => item.id === prerequisiteId)) {
        issues.push({kind:"invalidPrerequisite",message:`Concept "${concept.id}" has invalid prerequisite "${prerequisiteId}".`,ids:[concept.id,prerequisiteId]});
      }
    }
    // --- Concept: dangling resource refs ---
    for (const rid of concept.resourceIds) {
      if (!resourceIds.has(rid)) {
        issues.push({
          kind: "danglingResourceRef",
          message: `Concept "${concept.id}" references unknown resource "${rid}".`,
          ids: [concept.id, rid],
        });
      }
    }
  }

  // --- Connector checks ---
  for (const connector of textbook.connectors) {
    // Blank question
    if (connector.question.trim() === "") {
      issues.push({
        kind: "blankConnectorQuestion",
        message: `Connector "${connector.id}" has a blank question.`,
        ids: [connector.id],
      });
    }
    // Self-loop
    if (connector.sourceConceptId === connector.destinationConceptId) {
      issues.push({
        kind: "selfLoopConnector",
        message: `Connector "${connector.id}" loops from concept "${connector.sourceConceptId}" to itself.`,
        ids: [connector.id, connector.sourceConceptId],
      });
    }
    // Source concept not in this textbook
    if (!conceptIds.has(connector.sourceConceptId)) {
      issues.push({
        kind: "connectorConceptNotOwned",
        message: `Connector "${connector.id}" source "${connector.sourceConceptId}" is not a concept in this textbook.`,
        ids: [connector.id, connector.sourceConceptId],
      });
    }
    // Destination concept not in this textbook
    if (!conceptIds.has(connector.destinationConceptId)) {
      issues.push({
        kind: "connectorConceptNotOwned",
        message: `Connector "${connector.id}" destination "${connector.destinationConceptId}" is not a concept in this textbook.`,
        ids: [connector.id, connector.destinationConceptId],
      });
    }
  }

  // --- Objective checks ---
  for (const objective of textbook.objectives) {
    for (const tid of objective.requiredToolIds) {
      if (!toolIds.has(tid)) {
        issues.push({
          kind: "objectiveDanglingTool",
          message: `Objective "${objective.id}" requires unknown tool "${tid}".`,
          ids: [objective.id, tid],
        });
      }
    }
    for (const fid of objective.appliedFactIds) {
      if (!factIds.has(fid)) {
        issues.push({
          kind: "objectiveDanglingFact",
          message: `Objective "${objective.id}" references unknown fact "${fid}".`,
          ids: [objective.id, fid],
        });
      }
    }
  }

  const principleIds = new Set<string>();
  for (const principle of textbook.principles) {
    if (principleIds.has(principle.id)) {
      issues.push({ kind: "duplicateId", message: `Duplicate principle ID "${principle.id}".`, ids: [principle.id] });
    }
    principleIds.add(principle.id);
    for (const id of principle.conceptIds) {
      if (!conceptIds.has(id)) issues.push({ kind: "danglingPrincipleReference", message: `Principle references unknown concept "${id}".`, ids: [principle.id, id] });
    }
    for (const id of principle.factIds) {
      if (!factIds.has(id)) issues.push({ kind: "danglingPrincipleReference", message: `Principle references unknown fact "${id}".`, ids: [principle.id, id] });
    }
  }
  for (const topic of textbook.topics) {
    for (const id of topic.conceptIds) {
      if (!conceptIds.has(id)) issues.push({ kind: "danglingTopicConcept", message: `Topic references unknown concept "${id}".`, ids: [topic.id, id] });
    }
  }
  const checkIds = new Set<string>();
  for (const check of textbook.checks ?? []) {
    if (checkIds.has(check.id)) {
      issues.push({ kind: "duplicateId", message: `Duplicate check ID "${check.id}".`, ids: [check.id] });
    }
    checkIds.add(check.id);
    if (!conceptIds.has(check.conceptId)) {
      issues.push({ kind: "invalidCheck", message: `Check "${check.id}" references unknown concept "${check.conceptId}".`, ids: [check.id, check.conceptId] });
    }
    if (!check.prompt.trim() || !check.explanation.trim() || check.choices.length < 2 ||
        new Set(check.choices).size !== check.choices.length || check.choices[check.correct] === undefined) {
      issues.push({ kind: "invalidCheck", message: `Check "${check.id}" needs a prompt, an explanation, distinct choices and a correct choice.`, ids: [check.id] });
    }
  }
  return issues;
}
