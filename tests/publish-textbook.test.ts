// Codex-authored workflow and persistence boundary verification.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mathTextbook } from '../src/fixtures/textbooks.ts';
import { conceptId } from '../src/core/identifiers.ts';
import { publishTextbook } from '../src/workflows/publish-textbook.ts';
import { InMemoryTextbookRepository, InMemoryEventSink, FailingEventSink, FailingTextbookRepository } from '../src/adapters/in-memory-textbook-repository.ts';
import type { Textbook } from '../src/domain/textbook.ts';

const approved = (): Textbook => ({ ...structuredClone(mathTextbook), reviewStatus: 'approved' });

test('AI-drafted fixture cannot publish without explicit review', async () => {
  const repository = new InMemoryTextbookRepository(), events = new InMemoryEventSink();
  assert.equal(mathTextbook.reviewStatus, 'pending');
  assert.deepEqual(await publishTextbook(mathTextbook, repository, events), { ok: false, reason: 'notApproved' });
  assert.equal(repository.size, 0);
  assert.equal(events.emitted.length, 0);
});

test('invalid approved graph never persists or emits', async () => {
  const repository = new InMemoryTextbookRepository(), events = new InMemoryEventSink();
  const textbook = approved();
  const invalid = { ...textbook, connectors: [{ ...textbook.connectors[0]!, destinationConceptId: conceptId('missing') }] };
  const result = await publishTextbook(invalid, repository, events);
  assert.equal(result.ok, false);
  assert.equal(repository.size, 0);
  assert.equal(events.emitted.length, 0);
});

test('reviewed textbook saves before emitting canonical publication fact', async () => {
  const repository = new InMemoryTextbookRepository(), events = new InMemoryEventSink();
  const textbook = approved();
  const sink = { async emit(event: Parameters<InMemoryEventSink['emit']>[0]) {
    assert.ok(await repository.load(textbook.id));
    await events.emit(event);
  } };
  assert.deepEqual(await publishTextbook(textbook, repository, sink), { ok: true });
  assert.equal(events.emitted[0]?.kind, 'TextbookPublished');
  assert.equal(events.emitted[0]?.textbookId, textbook.id);
});

test('save failure emits no publication event', async () => {
  const events = new InMemoryEventSink();
  const result = await publishTextbook(approved(), new FailingTextbookRepository(), events);
  assert.equal(result.ok ? 'success' : result.reason, 'saveFailed');
  assert.equal(events.emitted.length, 0);
});

test('event failure reports partial completion; saved book is still present', async () => {
  const repository = new InMemoryTextbookRepository(), textbook = approved();
  const result = await publishTextbook(textbook, repository, new FailingEventSink());
  assert.equal(result.ok ? 'success' : result.reason, 'eventFailed');
  assert.ok(await repository.load(textbook.id));
});

test('saved data cannot be changed through caller aliases or loaded snapshots', async () => {
  const repository = new InMemoryTextbookRepository(), textbook = approved();
  await repository.save(textbook);
  Object.assign(textbook, { title: 'Caller mutation' });
  const loaded = (await repository.load(textbook.id))!;
  assert.equal(loaded.title, mathTextbook.title);
  Object.assign(loaded, { title: 'Loaded mutation' });
  assert.equal((await repository.load(textbook.id))?.title, mathTextbook.title);
});
