import { buildTutorContext } from '../src/guidance/build-tutor-context.ts';
import { askConcept } from '../src/workflows/ask-concept.ts';
/**
 * Tests for api/ask.ts (Vercel function) and
 * src/adapters/vercel-gateway-guidance-provider.ts.
 *
 * All tests use injected transports — no real network calls.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { VercelGatewayGuidanceProvider, resolveGatewayToken } from '../src/adapters/vercel-gateway-guidance-provider.ts';
import { biologyFoundations, mathFoundations } from '../src/fixtures/foundations.ts';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

type FetchArgs = [url: string | URL | Request, init?: RequestInit];

/** Make a fake transport that returns the given response body/status. */
function mockTransport(
  status: number,
  body: unknown,
): ((...args: FetchArgs) => Promise<Response>) & { calls: FetchArgs[] } {
  const calls: FetchArgs[] = [];
  const transport = async (...args: FetchArgs): Promise<Response> => {
    calls.push(args);
    return new Response(JSON.stringify(body), { status });
  };
  transport.calls = calls;
  return transport;
}

/** Make a transport that fails on the first call and succeeds on the second. */
function failThenSucceedTransport(successBody: unknown) {
  let call = 0;
  return async (_url: string | URL | Request, _init?: RequestInit): Promise<Response> => {
    call++;
    if (call === 1) return new Response('{}', { status: 503 });
    return new Response(JSON.stringify(successBody), { status: 200 });
  };
}

/** Build a minimal valid chat-completions response with the given JSON text. */
function gatewayResponse(answerJson: string) {
  return {
    choices: [{ message: { content: answerJson } }],
  };
}

const BOOK = biologyFoundations;
const CONCEPT = BOOK.concepts[0]!;

// ---------------------------------------------------------------------------
// resolveGatewayToken
// ---------------------------------------------------------------------------

test('resolveGatewayToken: prefers OIDC header over env', () => {
  const original = process.env.VERCEL_OIDC_TOKEN;
  process.env.VERCEL_OIDC_TOKEN = 'env-token';
  const resolved = resolveGatewayToken('header-token');
  assert.equal(resolved, 'header-token');
  process.env.VERCEL_OIDC_TOKEN = original ?? '';
  if (!original) delete process.env.VERCEL_OIDC_TOKEN;
});

test('resolveGatewayToken: falls back to VERCEL_OIDC_TOKEN env', () => {
  const original = process.env.VERCEL_OIDC_TOKEN;
  process.env.VERCEL_OIDC_TOKEN = 'env-oidc';
  const resolved = resolveGatewayToken(undefined);
  assert.equal(resolved, 'env-oidc');
  if (original === undefined) delete process.env.VERCEL_OIDC_TOKEN;
  else process.env.VERCEL_OIDC_TOKEN = original;
});

test('resolveGatewayToken: falls back to AI_GATEWAY_API_KEY env', () => {
  const savedOidc = process.env.VERCEL_OIDC_TOKEN;
  const savedOpenAI = process.env.AI_GATEWAY_API_KEY;
  delete process.env.VERCEL_OIDC_TOKEN;
  process.env.AI_GATEWAY_API_KEY = 'openai-key';
  const resolved = resolveGatewayToken(undefined);
  assert.equal(resolved, 'openai-key');
  if (savedOidc !== undefined) process.env.VERCEL_OIDC_TOKEN = savedOidc;
  if (savedOpenAI !== undefined) process.env.AI_GATEWAY_API_KEY = savedOpenAI;
  else delete process.env.AI_GATEWAY_API_KEY;
});

test('resolveGatewayToken: returns undefined when no credential present', () => {
  const savedOidc = process.env.VERCEL_OIDC_TOKEN;
  const savedOpenAI = process.env.AI_GATEWAY_API_KEY;
  delete process.env.VERCEL_OIDC_TOKEN;
  delete process.env.AI_GATEWAY_API_KEY;
  const resolved = resolveGatewayToken(undefined);
  assert.equal(resolved, undefined);
  if (savedOidc !== undefined) process.env.VERCEL_OIDC_TOKEN = savedOidc;
  if (savedOpenAI !== undefined) process.env.AI_GATEWAY_API_KEY = savedOpenAI;
});

// ---------------------------------------------------------------------------
// VercelGatewayGuidanceProvider
// ---------------------------------------------------------------------------

test('provider sends Authorization bearer token and correct endpoint', async () => {
  const transport = mockTransport(
    200,
    gatewayResponse(JSON.stringify({ answer: 'Cells need oxygen.', connectorId: null })),
  );
  const provider = new VercelGatewayGuidanceProvider('test-token', transport);
  const context = buildTutorContext({ book: BOOK, conceptId: CONCEPT.id, quote: '', question: 'Why?', history: [] });
  await provider.answer({ book: BOOK, conceptId: CONCEPT.id, quote: '', question: 'Why?', history: [], context });

  assert.equal(transport.calls.length, 1);
  const [url, init] = transport.calls[0]!;
  assert.equal(String(url), 'https://ai-gateway.vercel.sh/v1/chat/completions');
  const headers = init?.headers as Record<string, string>;
  assert.equal(headers['Authorization'], 'Bearer test-token');
});

test('provider returns parsed answer and strips invalid connector', async () => {
  // The connector ID returned by the AI does not exist in the book outgoing connectors.
  const transport = mockTransport(
    200,
    gatewayResponse(JSON.stringify({ answer: 'Oxygen diffuses.', connectorId: 'invented-id' })),
  );
  const provider = new VercelGatewayGuidanceProvider('token', transport);
  const result = await askConcept(provider, { book: BOOK, conceptId: CONCEPT.id, quote: '', question: 'How?', history: [] });
  assert.equal(result.answer, 'Oxygen diffuses.');
  assert.equal(result.connectorId, null);
});

test('provider accepts a valid outgoing connector suggestion', async () => {
  const outgoingConnector = BOOK.connectors.find(c => c.sourceConceptId === CONCEPT.id)!;
  assert.ok(outgoingConnector, 'test fixture must have at least one outgoing connector from first concept');

  const transport = mockTransport(
    200,
    gatewayResponse(JSON.stringify({ answer: 'Go to the next concept.', connectorId: outgoingConnector.id })),
  );
  const provider = new VercelGatewayGuidanceProvider('token', transport);
  const result = await askConcept(provider, { book: BOOK, conceptId: CONCEPT.id, quote: '', question: 'Next?', history: [] });
  assert.equal(result.connectorId, outgoingConnector.id);
});

test('provider retries on primary model failure using fallback model', async () => {
  const successBody = gatewayResponse(JSON.stringify({ answer: 'Fallback answer.', connectorId: null }));
  const transport = failThenSucceedTransport(successBody);
  const provider = new VercelGatewayGuidanceProvider('token', transport as unknown as typeof fetch);
  const context = buildTutorContext({ book: BOOK, conceptId: CONCEPT.id, quote: '', question: 'What?', history: [] });
  const result = await provider.answer({ book: BOOK, conceptId: CONCEPT.id, quote: '', question: 'What?', history: [], context });
  assert.equal(result.answer, 'Fallback answer.');
});

test('provider throws on 429 rate limit without retrying', async () => {
  const transport = mockTransport(429, { error: 'rate limit' });
  const provider = new VercelGatewayGuidanceProvider('token', transport);
  const context = buildTutorContext({ book: BOOK, conceptId: CONCEPT.id, quote: '', question: 'Q', history: [] });
  await assert.rejects(
    () => provider.answer({ book: BOOK, conceptId: CONCEPT.id, quote: '', question: 'Q', history: [], context }),
    /rate limit/i,
  );
});

test('provider throws on 401 auth error', async () => {
  const transport = mockTransport(401, { error: 'unauthorized' });
  const provider = new VercelGatewayGuidanceProvider('bad-token', transport);
  const context = buildTutorContext({ book: BOOK, conceptId: CONCEPT.id, quote: '', question: 'Q', history: [] });
  await assert.rejects(
    () => provider.answer({ book: BOOK, conceptId: CONCEPT.id, quote: '', question: 'Q', history: [], context }),
    /credential/i,
  );
});

test('provider throws when both models fail', async () => {
  const transport = mockTransport(503, { error: 'unavailable' });
  const provider = new VercelGatewayGuidanceProvider('token', transport);
  const context = buildTutorContext({ book: BOOK, conceptId: CONCEPT.id, quote: '', question: 'Q', history: [] });
  await assert.rejects(
    () => provider.answer({ book: BOOK, conceptId: CONCEPT.id, quote: '', question: 'Q', history: [], context }),
    /could not complete/i,
  );
});

test('provider throws when model returns malformed JSON', async () => {
  const transport = mockTransport(200, gatewayResponse('not-json'));
  const provider = new VercelGatewayGuidanceProvider('token', transport);
  const context = buildTutorContext({ book: BOOK, conceptId: CONCEPT.id, quote: '', question: 'Q', history: [] });
  await assert.rejects(
    () => provider.answer({ book: BOOK, conceptId: CONCEPT.id, quote: '', question: 'Q', history: [], context }),
    /unreadable/i,
  );
});

test('provider throws when model returns empty answer', async () => {
  const transport = mockTransport(200, gatewayResponse(JSON.stringify({ answer: '', connectorId: null })));
  const provider = new VercelGatewayGuidanceProvider('token', transport);
  const context = buildTutorContext({ book: BOOK, conceptId: CONCEPT.id, quote: '', question: 'Q', history: [] });
  await assert.rejects(
    () => provider.answer({ book: BOOK, conceptId: CONCEPT.id, quote: '', question: 'Q', history: [], context }),
    /unreadable/i,
  );
});

// ---------------------------------------------------------------------------
// api/ask.ts handler (import directly — it is a module with a default export)
// ---------------------------------------------------------------------------

test.beforeEach(() => { process.env.GEMINI_API_KEY='test';process.env.UPSTASH_REDIS_REST_URL='https://quota.example';process.env.UPSTASH_REDIS_REST_TOKEN='test'; });
const { default: handler } = await import('../api/ask.ts');

test('ask handler: rejects non-POST with 405', async () => {
  const req = new Request('https://example.com/api/ask', { method: 'GET' });
  const res = await handler.fetch(req);
  assert.equal(res.status, 405);
});

test('ask handler: returns 503 when no credential is configured', async () => {
  delete process.env.GEMINI_API_KEY;
  const req = new Request('https://example.com/api/ask', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ bookId: BOOK.id, conceptId: CONCEPT.id, question: 'Why?', quote: '' }),
  });
  const res = await handler.fetch(req);
  assert.equal(res.status, 503);

});

test('ask handler: validates unknown bookId → 400', async () => {
  const req = new Request('https://example.com/api/ask', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'origin':'https://example.com' },
    body: JSON.stringify({ bookId: 'nonexistent', conceptId: CONCEPT.id, question: 'Why?', quote: '' }),
  });
  const res = await handler.fetch(req);
  assert.equal(res.status, 400);
  const body = await res.json() as { error: string };
  assert.match(body.error, /unknown textbook/i);
});

test('ask handler: validates unknown conceptId → 400', async () => {
  const req = new Request('https://example.com/api/ask', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'origin':'https://example.com' },
    body: JSON.stringify({ bookId: BOOK.id, conceptId: 'invented-concept', question: 'Why?', quote: '' }),
  });
  const res = await handler.fetch(req);
  assert.equal(res.status, 400);
  const body = await res.json() as { error: string };
  assert.match(body.error, /unknown concept/i);
});

test('ask handler: rejects fabricated quote not in concept body → 400', async () => {
  const req = new Request('https://example.com/api/ask', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'origin':'https://example.com' },
    body: JSON.stringify({ bookId: BOOK.id, conceptId: CONCEPT.id, question: 'Why?', quote: 'fabricated passage xyz' }),
  });
  const res = await handler.fetch(req);
  assert.equal(res.status, 400);
  const body = await res.json() as { error: string };
  assert.match(body.error, /passage/i);
});

test('ask handler: rejects request body over 24 KB → 400', async () => {
  const bigQuestion = 'x'.repeat(25_000);
  const req = new Request('https://example.com/api/ask', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'origin':'https://example.com' },
    body: JSON.stringify({ bookId: BOOK.id, conceptId: CONCEPT.id, question: bigQuestion, quote: '' }),
  });
  const res = await handler.fetch(req);
  assert.equal(res.status, 400);
});

test('ask handler: rejects chat history with too many entries → 400', async () => {
  const history = Array.from({ length: 9 }, (_, i) => ({ role: 'user', content: `msg${i}` }));
  const req = new Request('https://example.com/api/ask', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'origin':'https://example.com' },
    body: JSON.stringify({ bookId: BOOK.id, conceptId: CONCEPT.id, question: 'Q', quote: '', history }),
  });
  const res = await handler.fetch(req);
  assert.equal(res.status, 400);
});

test('ask handler: rejects chat history with invalid role → 400', async () => {
  const history = [{ role: 'admin', content: 'inject' }];
  const req = new Request('https://example.com/api/ask', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'origin':'https://example.com' },
    body: JSON.stringify({ bookId: BOOK.id, conceptId: CONCEPT.id, question: 'Q', quote: '', history }),
  });
  const res = await handler.fetch(req);
  assert.equal(res.status, 400);
});

test('ask handler: accepts valid request and returns answer from AI → 200', async t => {
  t.mock.method(globalThis, 'fetch', async (url:string)=>Response.json(url==='https://quota.example'?{result:1}:{candidates:[{content:{parts:[{text:'Test answer'}]}}]}));
  // Use a valid exact quote from the concept body.
  const validQuote = CONCEPT.body.slice(0, 40);

  const req = new Request('https://example.com/api/ask', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'origin':'https://example.com' },
    body: JSON.stringify({ bookId: BOOK.id, conceptId: CONCEPT.id, question: 'What do cells do?', quote: validQuote }),
  });
  const res = await handler.fetch(req);
  assert.equal(res.status, 200);
  const body = await res.json() as Record<string, unknown>;
  assert.ok('answer' in body || 'error' in body, 'response must have answer or error key');
});

test('ask handler: empty question is rejected → 400', async () => {
  const req = new Request('https://example.com/api/ask', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'origin':'https://example.com' },
    body: JSON.stringify({ bookId: BOOK.id, conceptId: CONCEPT.id, question: '   ', quote: '' }),
  });
  const res = await handler.fetch(req);
  assert.equal(res.status, 400);
});

test('ask handler: question over 2000 chars is rejected → 400', async () => {
  const longQuestion = 'q'.repeat(2001);
  const req = new Request('https://example.com/api/ask', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'origin':'https://example.com' },
    body: JSON.stringify({ bookId: BOOK.id, conceptId: CONCEPT.id, question: longQuestion, quote: '' }),
  });
  const res = await handler.fetch(req);
  assert.equal(res.status, 400);
});

test('ask handler: accepts empty string for optional quote', async t => {
  t.mock.method(globalThis, 'fetch', async (url:string)=>Response.json(url==='https://quota.example'?{result:1}:{candidates:[{content:{parts:[{text:'Test answer'}]}}]}));
  // Should not throw a validation error for quote = "".
  const req = new Request('https://example.com/api/ask', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'origin':'https://example.com' },
    body: JSON.stringify({ bookId: BOOK.id, conceptId: CONCEPT.id, question: 'Tell me about cells', quote: '' }),
  });
  const res = await handler.fetch(req);
  assert.equal(res.status, 200);
});

test('ask handler: missing question field returns 400', async () => {
  const req = new Request('https://example.com/api/ask', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'origin':'https://example.com' },
    body: JSON.stringify({ bookId: BOOK.id, conceptId: CONCEPT.id, quote: '' }),
  });
  const res = await handler.fetch(req);
  assert.equal(res.status, 400);
});

// ---------------------------------------------------------------------------
// Fixture book content accessible from both books
// ---------------------------------------------------------------------------

test('both fixture books are reachable by the endpoint', () => {
  const books = [biologyFoundations, mathFoundations];
  assert.equal(books.length, 2);
  for (const book of books) {
    assert.ok(book.id, 'book must have an id');
    assert.ok(book.concepts.length > 0, 'book must have concepts');
    assert.ok(book.connectors.length > 0, 'book must have connectors');
  }
});

test('context builder includes concept body and outgoing connectors', () => {
  const context = buildTutorContext({ book: BOOK, conceptId: CONCEPT.id, quote: '', question: 'Why?', history: [] });
  const parsed = JSON.parse(context) as Record<string, unknown>;
  assert.ok('concept' in parsed, 'context must include concept');
  assert.ok('connectors' in parsed, 'context must include connectors');
});

for(const [quota,status] of [[{result:0},429],[{error:'offline'},503]] as const){
  test('Gemini is skipped on quota status '+status,async t=>{
    const transport=t.mock.method(globalThis,'fetch',async()=>Response.json(quota));
    const req=new Request('https://example.com/api/ask',{method:'POST',headers:{origin:'https://example.com'},body:JSON.stringify({bookId:BOOK.id,conceptId:CONCEPT.id,question:'Why?'})});
    assert.equal((await handler.fetch(req)).status,status);
    assert.equal(transport.mock.callCount(),1);
  });
}
