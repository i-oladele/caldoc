/**
 * The CalDoc server: a Cloudflare Worker that saves feedback in a D1 database. Every other
 * address is served from the static files in dist/ without running this code (wrangler.jsonc).
 *
 * It stores what the person wrote, never who they are: no name, email or internet address.
 */
import { parseFeedback } from '../services/feedbackRules';

/** The parts of Cloudflare's bindings used here (set up in wrangler.jsonc). */
export interface Env {
  DB: { prepare(sql: string): { bind(...values: unknown[]): { run(): Promise<unknown> } } };
  FEEDBACK_LIMIT: { limit(options: { key: string }): Promise<{ success: boolean }> };
}

/** Longer than any valid feedback, even with every character escaped. */
const MAX_BODY = 20_000;

const reply = (status: number, error?: string, headers?: Record<string, string>) =>
  new Response(JSON.stringify(error ? { error } : { ok: true }), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers },
  });

async function saveFeedback(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'POST') return reply(405, 'Use POST.', { Allow: 'POST' });
  // Browsers do not let other websites send JSON here without permission, which is never given.
  if (!request.headers.get('Content-Type')?.startsWith('application/json')) return reply(415, 'Send JSON.');

  // The address is used only to count recent messages and is not stored.
  const { success } = await env.FEEDBACK_LIMIT.limit({ key: request.headers.get('CF-Connecting-IP') ?? 'unknown' });
  if (!success) return reply(429, 'Too many messages.');

  if (Number(request.headers.get('Content-Length')) > MAX_BODY) return reply(413, 'Too long.');
  const body = await request.text();
  if (body.length > MAX_BODY) return reply(413, 'Too long.');

  let input: unknown;
  try {
    input = JSON.parse(body);
  } catch {
    return reply(400, 'Not valid JSON.');
  }
  const feedback = parseFeedback(input);
  if (!feedback) return reply(400, 'Not valid feedback.');

  try {
    await env.DB.prepare('INSERT INTO feedback (kind, formula, rating, message, calculator_id, platform) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(
        feedback.kind,
        feedback.formula ?? null,
        feedback.rating ?? null,
        feedback.message ?? null,
        feedback.calculatorId ?? null,
        feedback.platform,
      )
      .run();
  } catch (error) {
    console.error('Feedback was not saved', error);
    return reply(503, 'Not saved.');
  }
  return reply(201);
}

const worker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (new URL(request.url).pathname === '/api/feedback') return saveFeedback(request, env);
    return reply(404, 'Not found.');
  },
};

export default worker;
