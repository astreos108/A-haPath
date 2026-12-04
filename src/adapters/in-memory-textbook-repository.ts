/**
 * In-memory implementation of TextbookRepository.
 *
 * Useful in tests and local development. Not for production use.
 * This adapter contains no business policy; it is a thin storage shim.
 */

import type { TextbookId } from "../core/identifiers.ts";
import type { Textbook } from "../domain/textbook.ts";
import type { TextbookRepository } from "../contracts/textbook-repository.ts";

export class InMemoryTextbookRepository implements TextbookRepository {
  private readonly store = new Map<TextbookId, Textbook>();

  async save(textbook: Textbook): Promise<void> {
    this.store.set(textbook.id, structuredClone(textbook));
  }

  async load(id: TextbookId): Promise<Textbook | undefined> {
    const textbook = this.store.get(id);
    return textbook === undefined ? undefined : structuredClone(textbook);
  }

  /** Returns the number of textbooks currently stored. Useful in tests. */
  get size(): number {
    return this.store.size;
  }

  /** Returns all stored textbooks. Useful in tests. */
  all(): Textbook[] {
    return Array.from(this.store.values(), (textbook) => structuredClone(textbook));
  }
}

/**
 * An EventSink that records every emitted event in memory.
 * Useful for asserting event emission in tests without real infrastructure.
 */
import type { EventSink, TextbookEvent } from "../contracts/textbook-repository.ts";

export class InMemoryEventSink implements EventSink {
  readonly emitted: TextbookEvent[] = [];

  async emit(event: TextbookEvent): Promise<void> {
    this.emitted.push(event);
  }
}

/**
 * An EventSink that always rejects. Use this in tests that verify the
 * workflow handles event-sink failures correctly.
 */
export class FailingEventSink implements EventSink {
  async emit(_event: TextbookEvent): Promise<void> {
    throw new Error("EventSink intentionally failed.");
  }
}

/**
 * A TextbookRepository whose save method always rejects. Use this in tests
 * that verify the workflow handles repository save failures correctly.
 */
export class FailingTextbookRepository implements TextbookRepository {
  async save(_textbook: Textbook): Promise<void> {
    throw new Error("Repository save intentionally failed.");
  }

  async load(_id: TextbookId): Promise<Textbook | undefined> {
    return undefined;
  }
}
