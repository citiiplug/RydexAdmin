import { corsHeaders } from './cors.ts';

export class HttpError extends Error {
  constructor(public status: number, message: string, public details?: unknown) {
    super(message);
  }
}

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });

/** Wraps Deno.serve with CORS, method guard and uniform error handling. */
export function serve(methods: string[], fn: (req: Request) => Promise<Response>) {
  Deno.serve(async (req) => {
    if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
    if (!methods.includes(req.method)) return json({ error: 'Method not allowed' }, 405);
    try {
      return await fn(req);
    } catch (e) {
      if (e instanceof HttpError) return json({ error: e.message, details: e.details }, e.status);
      console.error('Unhandled error:', e);
      return json({ error: 'Internal server error' }, 500);
    }
  });
}

export async function readBody<T = Record<string, any>>(req: Request): Promise<T> {
  try {
    return await req.json();
  } catch {
    throw new HttpError(400, 'Invalid JSON body');
  }
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function uuid(v: unknown, name: string): string {
  if (typeof v !== 'string' || !UUID_RE.test(v)) throw new HttpError(400, `${name} must be a valid UUID`);
  return v;
}

export function oneOf<T extends string>(v: unknown, list: readonly T[], name: string): T {
  if (typeof v !== 'string' || !list.includes(v as T)) {
    throw new HttpError(400, `${name} must be one of: ${list.join(', ')}`);
  }
  return v as T;
}

export function text(v: unknown, name: string, { max = 2000, required = true } = {}): string {
  if (v === undefined || v === null || v === '') {
    if (required) throw new HttpError(400, `${name} is required`);
    return '';
  }
  if (typeof v !== 'string') throw new HttpError(400, `${name} must be a string`);
  if (v.length > max) throw new HttpError(400, `${name} must be at most ${max} characters`);
  return v.trim();
}

export function positiveInt(v: unknown, name: string): number {
  if (!Number.isInteger(v) || (v as number) <= 0) throw new HttpError(400, `${name} must be a positive integer`);
  return v as number;
}

export function pagination(url: URL) {
  const limit = Math.min(Math.max(parseInt(url.searchParams.get('limit') ?? '25', 10) || 25, 1), 100);
  const offset = Math.max(parseInt(url.searchParams.get('offset') ?? '0', 10) || 0, 0);
  return { limit, offset };
}
