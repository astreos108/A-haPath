/**
 * api/ask.ts — Vercel serverless function: AI-grounded question endpoint.
 *
 * POST /api/ask
 * Headers: Content-Type: application/json
 * Body (JSON):
 *   bookId     string  — must match a known fixture textbook ID
 *   conceptId  string  — must be a concept in that book
 *   question   string  — learner's question (≤ 2000 chars)
 *   quote      string  — optional selected passage from concept body (≤ 5000 chars)
 *   history    array   — optional prior turns [{role,content}], max 8 items, each ≤ 5000 chars
 *
 * Response (JSON):
 *   200  { answer: string; connectorId: string | null }
 *   400  { error: string }  — validation failure
 *   429  { error: string }  — rate limit
 *   502  { error: string }  — AI provider error
 *   503  { error: string }  — no credential configured
 *
 * Authentication: uses the per-request Vercel OIDC token from the
 * x-vercel-oidc-token header on deployments, or VERCEL_OIDC_TOKEN / AI_GATEWAY_API_KEY
 * env on local dev. The credential stays server-side only.
 */

import { biologyFoundations, mathFoundations } from '../src/fixtures/foundations.ts';
import { askConcept } from '../src/workflows/ask-concept.ts';
import { VercelGatewayGuidanceProvider, resolveGatewayToken } from '../src/adapters/vercel-gateway-guidance-provider.ts';

/** All books the endpoint is allowed to answer questions about. */
const BOOKS = [biologyFoundations, mathFoundations];

/** Security header set for every response. */
const SECURITY_HEADERS: Record<string, string> = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
};

/** Per-session request tracking for basic abuse control (in-process only). */
const rateMap = new Map<string, { count: number; at: number }>();

/** Allow 8 questions per session per 60-second window. */
const RATE_LIMIT = 8;
const RATE_WINDOW_MS = 60_000;
/** Discard stale entries once the map exceeds this size. */
const RATE_MAP_MAX = 2000;

function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...SECURITY_HEADERS, 'Content-Type': 'application/json; charset=utf-8' },
  });
}

function field(input: Record<string, unknown>, key: string, maxLen: number, optional = false): string {
  const value = input[key];
  if (optional && (value === undefined || value === '')) return '';
  if (typeof value !== 'string' || !value.trim() || value.length > maxLen) {
    throw new Error(`Invalid ${key}`);
  }
  return value;
}

export default {
  async fetch(request: Request): Promise<Response> {
    // Only POST is accepted.
    if (request.method !== 'POST') {
      return json(405, { error: 'Method not allowed' });
    }

    // --- Credential resolution (must stay server-side) ---
    const oidcHeader = request.headers.get('x-vercel-oidc-token') ?? undefined;
    const token = process.env.AHA_HOSTED_ASK === '1' && resolveGatewayToken(oidcHeader);
    if (!token) {
      return json(503, {
        error:
          'Ask is waiting for secure credential setup. ' +
          'Your notes and concept map work independently.',
      });
    }

    // --- Parse and size-limit the body ---
    let raw: string;
    try {
      // Reject bodies over 24 KB.
      const buf = await request.arrayBuffer();
      if (buf.byteLength > 24_000) return json(400, { error: 'Request is too large' });
      raw = new TextDecoder().decode(buf);
    } catch {
      return json(400, { error: 'Could not read request body' });
    }

    let input: Record<string, unknown>;
    try {
      const parsed: unknown = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return json(400, { error: 'Expected a JSON object' });
      }
      input = parsed as Record<string, unknown>;
    } catch {
      return json(400, { error: 'Invalid JSON' });
    }

    try {
      // --- Validate required fields ---
      const bookId = field(input, 'bookId', 120);
      const conceptId = field(input, 'conceptId', 120);
      const question = field(input, 'question', 2000);
      const quote = field(input, 'quote', 5000, true);

      // --- Restrict context to server-managed fixture books ---
      const book = BOOKS.find(b => b.id === bookId);
      if (!book) return json(400, { error: 'Unknown textbook' });
      const concept = book.concepts.find(c => c.id === conceptId);
      if (!concept) return json(400, { error: 'Unknown concept' });

      // --- Validate quote is an exact substring of the concept body ---
      if (quote && !concept.body.includes(quote)) {
        return json(400, { error: 'Invalid selected passage' });
      }

      // --- Validate history ---
      const rawHistory = input.history ?? [];
      if (!Array.isArray(rawHistory) || rawHistory.length > 8) {
        return json(400, { error: 'Invalid chat history' });
      }
      const history = (rawHistory as unknown[]).map((item) => {
        if (
          !item ||
          typeof item !== 'object' ||
          Array.isArray(item) ||
          !['user', 'assistant'].includes((item as Record<string, unknown>).role as string) ||
          typeof (item as Record<string, unknown>).content !== 'string' ||
          ((item as Record<string, unknown>).content as string).length > 5000
        ) {
          throw new Error('Invalid chat message');
        }
        return {
          role: (item as Record<string, unknown>).role as 'user' | 'assistant',
          content: (item as Record<string, unknown>).content as string,
        };
      });

      // --- Rate limiting per session cookie ---
      const session = request.headers.get('x-vercel-forwarded-for') || 'anonymous';
      {
        const entry = rateMap.get(session) ?? { count: 0, at: Date.now() };
        if (Date.now() - entry.at > RATE_WINDOW_MS) { entry.count = 0; entry.at = Date.now(); }
        if (entry.count >= RATE_LIMIT) {
          return json(429, { error: 'Please wait a minute before asking more questions.' });
        }
        entry.count++;
        rateMap.set(session, entry);
        // Prune stale entries if the map grows too large.
        if (rateMap.size > RATE_MAP_MAX) {
          for (const [key, val] of rateMap) {
            if (Date.now() - val.at > RATE_WINDOW_MS) rateMap.delete(key);
          }
        }
      }

      // --- Call AI via gateway ---
      const provider = new VercelGatewayGuidanceProvider(token);
      const result = await askConcept(provider, { book, conceptId, question, quote, history });
      return json(200, result);

    } catch (error) {
      // askConcept/provider errors map to 502; validation errors to 400.
      const message = error instanceof Error ? error.message : 'Request failed';
      // Distinguish AI errors from validation errors by checking the message
      const isAiError =
        message.includes('AI') ||
        message.includes('provider') ||
        message.includes('rate limit') ||
        message.includes('credential');
      return json(isAiError ? 502 : 400, { error: message });
    }
  },
};
