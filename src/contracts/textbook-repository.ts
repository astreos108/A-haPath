/**
 * Contracts for textbook persistence, event recording, and AI guidance.
 *
 * These are interfaces only. No vendor SDKs, no implementation details.
 * The domain does not import this module; only workflows and adapters do.
 */

import type { TextbookId } from "../core/identifiers.ts";
import type { Textbook } from "../domain/textbook.ts";

// ---------------------------------------------------------------------------
// Repository
// ---------------------------------------------------------------------------

/**
 * Narrow persistence contract for textbooks.
 *
 * Implementations may use any storage backend (in-memory, database, file
 * system). The workflow does not care which.
 */
export interface TextbookRepository {
  /** Persist a textbook. Rejects with an error if storage fails. */
  save(textbook: Textbook): Promise<void>;
  /**
   * Load a textbook by ID.
   * Returns undefined when no textbook with that ID exists.
   * Rejects with an error if storage access fails.
   */
  load(id: TextbookId): Promise<Textbook | undefined>;
}

// ---------------------------------------------------------------------------
// Event sink
// ---------------------------------------------------------------------------

/**
 * A meaningful fact emitted after a consequential workflow action.
 * Extending the union here preserves a narrow, typed event ledger.
 */
export type TextbookEvent = TextbookPublishedEvent;

export interface TextbookPublishedEvent {
  readonly kind: "TextbookPublished";
  readonly textbookId: TextbookId;
  readonly title: string;
  readonly occurredAt: string; // ISO-8601
}

/**
 * Receives meaningful workflow facts.
 *
 * Implementations may write to a log, a database table, an analytics stream,
 * or simply ignore the event in tests. The workflow treats an emit failure as
 * a real error; the caller decides how to handle it.
 */
export interface EventSink {
  emit(event: TextbookEvent): Promise<void>;
}

// ---------------------------------------------------------------------------
// AI guidance
// ---------------------------------------------------------------------------

/**
 * A reviewable proposal produced by an AI guidance provider.
 *
 * All proposals start as "pending". A workflow must enforce educator review
 * before any proposal affects durable state.
 */
export interface GuidanceProposal {
  readonly kind: "suggestNextConcept" | "draftConceptBody" | "draftConnectorQuestion";
  /** The AI's suggested text or concept ID. */
  readonly suggestion: string;
  /** Always "pending" on creation; must not be set to "approved" by AI. */
  readonly reviewStatus: "pending";
  /** The model or provider that produced this proposal, for attribution. */
  readonly source: string;
}

export interface GuidanceContext {
  /** The concept the learner is currently viewing. */
  readonly currentConceptId: string;
  /** The learner's question or highlighted passage. */
  readonly learnerQuery: string;
  /**
   * A compact representation of the textbook graph, sufficient for the
   * provider to suggest a next concept or draft related content.
   */
  readonly graphSummary: string;
}

/**
 * Provider-independent contract for AI guidance.
 *
 * Implementations wrap a specific AI provider (OpenAI, Anthropic, etc.) and
 * must not be called from domain code. The Kiro CLI binary is never used here.
 */
export interface GuidanceProvider {
  propose(context: GuidanceContext): Promise<GuidanceProposal>;
}
