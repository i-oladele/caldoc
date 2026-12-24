/** What feedback may contain, and the server that stores it. */
import { parseFeedback } from '@/services/feedbackRules';
import worker, { type Env } from '@/worker';

describe('parseFeedback', () => {
  it('keeps only the fields its kind uses', () => {
    expect(
      parseFeedback({ kind: 'formula', formula: ' Ranson criteria ', message: '  ', rating: 5, calculatorId: 'bmi', platform: 'ios', email: 'a@b.co' }),
    ).toEqual({ kind: 'formula', formula: 'Ranson criteria', platform: 'ios' });
    expect(parseFeedback({ kind: 'rating', rating: 4, message: 'Quick to use', platform: 'toaster' })).toEqual({
      kind: 'rating',
      rating: 4,
      message: 'Quick to use',
      platform: 'web',
    });
    expect(parseFeedback({ kind: 'problem', message: 'The result looks too low.', calculatorId: 'egfr' })).toMatchObject({ calculatorId: 'egfr' });
    expect(parseFeedback({ kind: 'problem', message: 'The result looks too low.', calculatorId: '<b>' })?.calculatorId).toBeUndefined();
  });

  it.each([
    [null],
    ['text'],
    [{ kind: 'toString', message: 'Long enough to send.' }],
    [{ kind: 'formula', formula: 'x' }],
    [{ kind: 'formula', formula: 'x'.repeat(121) }],
    [{ kind: 'rating' }],
    [{ kind: 'rating', rating: 0 }],
    [{ kind: 'rating', rating: 6 }],
    [{ kind: 'rating', rating: 4.5 }],
    [{ kind: 'rating', rating: '5' }],
    [{ kind: 'problem', message: 'Too short' }],
    [{ kind: 'other', message: 'x'.repeat(2001) }],
  ])('refuses %j', input => {
    expect(parseFeedback(input)).toBeNull();
  });
});

describe('the server', () => {
  const setUp = ({ allowed = true, broken = false } = {}) => {
    const rows: unknown[][] = [];
    const env: Env = {
      DB: {
        prepare: () => ({
          bind: (...values) => ({
            run: async () => {
              if (broken) throw new Error('database down');
              rows.push(values);
            },
          }),
        }),
      },
      FEEDBACK_LIMIT: { limit: async () => ({ success: allowed }) },
    };
    const send = async (body: string, init: RequestInit = {}, path = '/api/feedback') =>
      (
        await worker.fetch(
          new Request(`https://caldoc.example${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, ...init }),
          env,
        )
      ).status;
    return { rows, send };
  };
  const RATING = JSON.stringify({ kind: 'rating', rating: 5, platform: 'web' });

  it('saves valid feedback, without anything that identifies the sender', async () => {
    const { rows, send } = setUp();
    expect(await send(RATING, { headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '203.0.113.9' } })).toBe(201);
    expect(rows).toEqual([['rating', null, 5, null, null, 'web']]);
  });

  it('refuses anything else', async () => {
    const { rows, send } = setUp();
    expect(await send('{')).toBe(400);
    expect(await send('{"kind":"rating"}')).toBe(400);
    expect(await send(RATING, { headers: { 'Content-Type': 'text/plain' } })).toBe(415);
    expect(await send(JSON.stringify({ kind: 'other', message: 'x'.repeat(30_000) }))).toBe(413);
    expect(await send(RATING, { method: 'GET', body: undefined })).toBe(405);
    expect(await send(RATING, {}, '/api/other')).toBe(404);
    expect(rows).toEqual([]);
  });

  it('says so when there are too many messages or the database fails', async () => {
    const limited = setUp({ allowed: false });
    expect(await limited.send(RATING)).toBe(429);
    expect(limited.rows).toEqual([]);
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    expect(await setUp({ broken: true }).send(RATING)).toBe(503);
    log.mockRestore();
  });
});
