/**
 * Fixed-window counters for sign-in and sign-up attempts.
 * In-memory per server instance: adequate for one staging instance. Moves to Redis with the worker
 * stack (STATUS.md) so limits hold across instances.
 */
const hits = new Map<string, { count: number; resetAt: number }>();

function live(key: string, now: number) {
  const entry = hits.get(key);
  return entry && entry.resetAt > now ? entry : undefined;
}

/** True once `key` has been hit `limit` times in the current window. Does not count as a hit. */
export function isLimited(key: string, limit: number, now = Date.now()): boolean {
  return (live(key, now)?.count ?? 0) >= limit;
}

/** Records one hit against `key`. */
export function hit(key: string, windowMs: number, now = Date.now()): void {
  const entry = live(key, now);
  if (entry) {
    entry.count += 1;
    return;
  }
  hits.set(key, { count: 1, resetAt: now + windowMs });
  if (hits.size > 10_000) for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
}

/** Counts this attempt and reports whether it is within the limit. */
export function rateLimit(
  key: string,
  limit: number,
  windowMs: number,
  now = Date.now(),
): { ok: boolean; retryAfterS: number } {
  hit(key, windowMs, now);
  const entry = live(key, now)!;
  return { ok: entry.count <= limit, retryAfterS: Math.ceil((entry.resetAt - now) / 1000) };
}

export function resetRateLimits() {
  hits.clear();
}
