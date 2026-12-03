import type {NextFunction, Request, Response} from 'express';

export interface RateLimitOptions {
  windowMs?: number;
  maxRequests?: number;
  maxTrackedClients?: number;
}

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

export function resolveClientIp(req: Request): string {
  const raw = req.ip || req.socket?.remoteAddress || 'unknown';
  return raw.replace(/^::ffff:/, '') || 'unknown';
}

export function createIpRateLimiter(options: RateLimitOptions = {}) {
  const windowMs =
    typeof options.windowMs === 'number' && options.windowMs > 0
      ? options.windowMs
      : 60_000;
  const maxRequests =
    typeof options.maxRequests === 'number' && options.maxRequests > 0
      ? options.maxRequests
      : 30;
  const maxTrackedClients =
    typeof options.maxTrackedClients === 'number' && options.maxTrackedClients > 0
      ? options.maxTrackedClients
      : 2_000;

  const buckets = new Map<string, RateLimitBucket>();

  function pruneExpired(now: number) {
    for (const [key, bucket] of buckets.entries()) {
      if (bucket.resetAt <= now) {
        buckets.delete(key);
      }
    }
    while (buckets.size >= maxTrackedClients) {
      const oldestKey = buckets.keys().next().value;
      if (oldestKey === undefined) break;
      buckets.delete(oldestKey);
    }
  }

  return function ipRateLimitMiddleware(
    req: Request,
    res: Response,
    next: NextFunction
  ): void {
    const now = Date.now();
    const clientIp = resolveClientIp(req);
    const existing = buckets.get(clientIp);

    if (!existing || existing.resetAt <= now) {
      if (!existing && buckets.size >= maxTrackedClients) {
        pruneExpired(now);
      }
      const nextBucket: RateLimitBucket = {
        count: 1,
        resetAt: now + windowMs,
      };
      buckets.set(clientIp, nextBucket);
      res.setHeader('X-RateLimit-Limit', String(maxRequests));
      res.setHeader('X-RateLimit-Remaining', String(Math.max(0, maxRequests - 1)));
      res.setHeader('X-RateLimit-Reset', String(Math.ceil(nextBucket.resetAt / 1000)));
      next();
      return;
    }

    if (existing.count >= maxRequests) {
      const retryAfterSeconds = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
      res.setHeader('X-RateLimit-Limit', String(maxRequests));
      res.setHeader('X-RateLimit-Remaining', '0');
      res.setHeader('X-RateLimit-Reset', String(Math.ceil(existing.resetAt / 1000)));
      res.setHeader('Retry-After', String(retryAfterSeconds));
      res.status(429).type('application/json').json({
        error: `Too many AI requests from this client. Please wait ${retryAfterSeconds}s and try again.`,
        code: 'RATE_LIMITED',
        retryAfterSeconds,
      });
      return;
    }

    existing.count += 1;
    res.setHeader('X-RateLimit-Limit', String(maxRequests));
    res.setHeader('X-RateLimit-Remaining', String(Math.max(0, maxRequests - existing.count)));
    res.setHeader('X-RateLimit-Reset', String(Math.ceil(existing.resetAt / 1000)));
    next();
  };
}
