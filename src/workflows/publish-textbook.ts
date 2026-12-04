/**
 * publishTextbook workflow.
 *
 * This is the sole path for persisting a textbook. It enforces:
 *   1. Structural validity (all domain invariants).
 *   2. Educator approval (reviewStatus must be "approved").
 *   3. Durable persistence via TextbookRepository.
 *   4. Emission of a meaningful TextbookPublished fact via EventSink.
 *
 * Invalid or unapproved data never reaches the repository.
 * Repository and event-sink errors are returned explicitly, not swallowed.
 */

import { validateTextbook, type ValidationIssue } from "../domain/textbook.ts";
import type { Textbook } from "../domain/textbook.ts";
import type {
  TextbookRepository,
  EventSink,
  TextbookPublishedEvent,
} from "../contracts/textbook-repository.ts";

// ---------------------------------------------------------------------------
// Result type
// ---------------------------------------------------------------------------

export type PublishResult =
  | { readonly ok: true }
  | { readonly ok: false; readonly reason: "invalid"; readonly issues: ValidationIssue[] }
  | { readonly ok: false; readonly reason: "notApproved" }
  | { readonly ok: false; readonly reason: "saveFailed"; readonly error: unknown }
  | { readonly ok: false; readonly reason: "eventFailed"; readonly error: unknown };

// ---------------------------------------------------------------------------
// Workflow
// ---------------------------------------------------------------------------

/**
 * Validates, gates on educator approval, saves, and emits a publication fact.
 *
 * @param textbook - The textbook to publish.
 * @param repository - Persistence contract. Called only after all checks pass.
 * @param eventSink - Event ledger. Called only after a successful save.
 *   An event-sink failure does not roll back the save (the textbook is already
 *   persisted), but the caller receives a `"eventFailed"` result so it can
 *   log, retry, or alert. If silent event failures are unacceptable, the
 *   caller should treat this result as an error.
 */
export async function publishTextbook(
  textbook: Textbook,
  repository: TextbookRepository,
  eventSink: EventSink,
): Promise<PublishResult> {
  // Step 1: Structural validation.
  const issues = validateTextbook(textbook);
  if (issues.length > 0) {
    return { ok: false, reason: "invalid", issues };
  }

  // Step 2: Educator approval gate.
  // AI-drafted textbooks carry reviewStatus: "pending" and must not be
  // published without an explicit educator action that sets it to "approved".
  if (textbook.reviewStatus !== "approved") {
    return { ok: false, reason: "notApproved" };
  }

  // Step 3: Persist.
  try {
    await repository.save(textbook);
  } catch (error: unknown) {
    return { ok: false, reason: "saveFailed", error };
  }

  // Step 4: Emit the publication fact.
  const event: TextbookPublishedEvent = {
    kind: "TextbookPublished",
    textbookId: textbook.id,
    title: textbook.title,
    occurredAt: new Date().toISOString(),
  };

  try {
    await eventSink.emit(event);
  } catch (error: unknown) {
    // The textbook was saved successfully. The event failed independently.
    // The caller decides whether to retry the event or treat this as fatal.
    return { ok: false, reason: "eventFailed", error };
  }

  return { ok: true };
}
