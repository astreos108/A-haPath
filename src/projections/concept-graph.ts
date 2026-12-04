import type {JourneyStep} from '../domain/learner-state.ts';
export type {JourneyStep} from '../domain/learner-state.ts';
/**
 * Concept graph projections.
 *
 * These are pure, read-only derivations from textbook domain data.
 * They do not mutate any source data, emit events, or access storage.
 *
 * Dependency rule: Projections → Domain only.
 */

import type { ConceptId, ConnectorId } from "../core/identifiers.ts";
import type { Textbook } from "../domain/textbook.ts";

// ---------------------------------------------------------------------------
// Output types
// ---------------------------------------------------------------------------

export interface ConceptNode {
  readonly id: ConceptId;
  readonly title: string;
}

export interface ConceptEdge {
  readonly connectorId: ConnectorId;
  /** The natural question that motivates this connection. */
  readonly question: string;
  readonly sourceId: ConceptId;
  readonly destinationId: ConceptId;
}

export interface ConceptGraph {
  readonly nodes: readonly ConceptNode[];
  readonly edges: readonly ConceptEdge[];
}

// ---------------------------------------------------------------------------
// Full textbook graph
// ---------------------------------------------------------------------------

/**
 * Derives the complete concept graph for a textbook.
 *
 * Every concept becomes a node. Every connector becomes a labeled, directed
 * edge. The graph may contain cycles; that is intentional and valid.
 */
export function projectConceptGraph(textbook: Textbook): ConceptGraph {
  const nodes: ConceptNode[] = textbook.concepts.map((c) => ({
    id: c.id,
    title: c.title,
  }));

  const edges: ConceptEdge[] = textbook.connectors.map((conn) => ({
    connectorId: conn.id,
    question: conn.question,
    sourceId: conn.sourceConceptId,
    destinationId: conn.destinationConceptId,
  }));

  return { nodes, edges };
}

// ---------------------------------------------------------------------------
// Learner route: recorded choices, not inferred connections.
// ---------------------------------------------------------------------------

export interface LearnerRouteGraph extends ConceptGraph {
  readonly steps: readonly JourneyStep[];
}

/** Visiting a concept is exposure only, never evidence of demonstrated skill. */
export function projectLearnerRoute(
  textbook: Textbook,
  steps: readonly JourneyStep[],
): LearnerRouteGraph {
  const concepts = new Map(textbook.concepts.map(c => [c.id, c]));
  const connectors = new Map(textbook.connectors.map(c => [c.id, c]));
  const nodes: ConceptNode[] = [];
  const edges: ConceptEdge[] = [];
  const seenNodes = new Set<ConceptId>();
  const seenEdges = new Set<ConnectorId>();
  for (let index = 0; index < steps.length; index++) {
    const step = steps[index]!;
    const concept = concepts.get(step.conceptId);
    if (!concept) throw new Error(`Unknown journey concept: ${step.conceptId}`);
    if (!seenNodes.has(concept.id)) {
      nodes.push({ id: concept.id, title: concept.title });
      seenNodes.add(concept.id);
    }
    if (step.viaConnectorId === undefined) continue;
    const connector = connectors.get(step.viaConnectorId);
    if (!connector || index === 0 ||
        connector.sourceConceptId !== steps[index - 1]!.conceptId ||
        connector.destinationConceptId !== step.conceptId) {
      throw new Error(`Connector does not match recorded journey: ${step.viaConnectorId}`);
    }
    if (!seenEdges.has(connector.id)) {
      edges.push({ connectorId: connector.id, question: connector.question,
        sourceId: connector.sourceConceptId, destinationId: connector.destinationConceptId });
      seenEdges.add(connector.id);
    }
  }
  return { nodes, edges, steps: steps.map(step => ({ ...step })) };
}
