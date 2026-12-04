// Codex-authored graph completeness and actual-route verification.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { biologyTextbook, mathTextbook } from '../src/fixtures/textbooks.ts';
import { conceptId, connectorId, principleId } from '../src/core/identifiers.ts';
import { projectConceptGraph, projectLearnerRoute } from '../src/projections/concept-graph.ts';
import { validateTextbook } from '../src/domain/textbook.ts';

test('both textbooks expose all concepts and natural question connectors', () => {
  for (const textbook of [biologyTextbook, mathTextbook]) {
    const graph = projectConceptGraph(textbook);
    assert.equal(graph.nodes.length, textbook.concepts.length);
    assert.equal(graph.edges.length, textbook.connectors.length);
    assert.ok(graph.edges.every(edge => edge.question.trim().length > 0));
  }
});

test('visiting endpoints does not fabricate traversed edges or skill mastery', () => {
  const textbook = mathTextbook;
  const graph = projectLearnerRoute(textbook, textbook.concepts.map(c => ({ conceptId: c.id })));
  assert.equal(graph.nodes.length, textbook.concepts.length);
  assert.deepEqual(graph.edges, []);
  assert.equal('demonstrated' in graph, false);
});

test('only recorded connector is shown; cycles and repeated visits preserve chronology', () => {
  const book = mathTextbook, forward = book.connectors[0]!;
  const back = { id: connectorId('return'), question: 'How did we arrive here?', sourceConceptId: forward.destinationConceptId, destinationConceptId: forward.sourceConceptId };
  const extra = { ...forward, id: connectorId('unchosen'), question: 'An alternative question?' };
  const steps = [{ conceptId: forward.sourceConceptId }, { conceptId: forward.destinationConceptId, viaConnectorId: forward.id }, { conceptId: back.destinationConceptId, viaConnectorId: back.id }];
  const graph = projectLearnerRoute({ ...book, connectors: [...book.connectors, back, extra] }, steps);
  assert.deepEqual(graph.edges.map(e => e.connectorId), [forward.id, back.id]);
  assert.equal(graph.nodes.length, 2);
  assert.deepEqual(graph.steps, steps);
});

test('invalid recorded connectors are rejected rather than silently drawn', () => {
  const book = mathTextbook, edge = book.connectors[0]!;
  assert.throws(() => projectLearnerRoute(book, [{ conceptId: edge.sourceConceptId, viaConnectorId: edge.id }]));
  assert.throws(() => projectLearnerRoute(book, [{ conceptId: conceptId('unknown') }]));
});

test('topic and principle references must resolve inside the textbook', () => {
  const book = { ...mathTextbook, topics: [{ ...mathTextbook.topics[0]!, conceptIds: [conceptId('absent')] }], principles: [{ id: principleId('p1'), statement: 'A relationship', conceptIds: [conceptId('absent')], factIds: [] }] };
  const issues = validateTextbook(book);
  assert.ok(issues.some(issue => issue.kind === 'danglingTopicConcept'));
  assert.ok(issues.some(issue => issue.kind === 'danglingPrincipleReference'));
});
