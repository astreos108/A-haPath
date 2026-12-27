import {cardiovascular} from '../src/fixtures/cardiovascular.ts';
import { biologyFoundations, mathFoundations } from '../src/fixtures/foundations.ts';
import { askConcept } from '../src/workflows/ask-concept.ts';
import { GeminiGuidanceProvider } from '../src/adapters/gemini-guidance-provider.ts';
import { reserveQuestion } from '../src/adapters/ask-quota.ts';

/** All books the endpoint is allowed to answer questions about. */
const BOOKS = [biologyFoundations, mathFoundations,cardiovascular];

/** Security header set for every response. */
const SECURITY_HEADERS: Record<string, string> = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
};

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

    const { GEMINI_API_KEY:key, UPSTASH_REDIS_REST_URL:url, UPSTASH_REDIS_REST_TOKEN:token }=process.env;
    if(!key || !url || !token)return json(503,{error:'Hosted answers unavailable'});
    if(request.headers.get('origin')!==new URL(request.url).origin)return json(403,{error:'Use the textbook to ask a question'});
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

      try {
        if(!await reserveQuestion(request,url,token))return json(429,{error:'Hosted question limit reached'});
      } catch {return json(503,{error:'Hosted question limits unavailable'});}
      try {
        const result=await askConcept(new GeminiGuidanceProvider(key),{book,conceptId,question,quote,history});
        return json(200,{...result,provider:'Gemini'});
      } catch {return json(502,{error:'Gemini unavailable'});}
    } catch {
      return json(400,{error:'Invalid question or conversation'});
    }
  },
};
