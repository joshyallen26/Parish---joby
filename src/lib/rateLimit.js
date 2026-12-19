const rateLimitStore = global._rateLimitStore || new Map();
global._rateLimitStore = rateLimitStore;

/**
 * Simple sliding-window rate limiter.
 * @param {string} key - Unique key (e.g. `login:${ip}`)
 * @param {number} maxAttempts - Allowed attempts in window
 * @param {number} windowMs - Time window in milliseconds
 * @returns {{ allowed: boolean, remaining: number, retryAfterSeconds: number }}
 */
export function checkRateLimit(key, maxAttempts = 10, windowMs = 15 * 60 * 1000) {
  const now = Date.now();
  const entry = rateLimitStore.get(key) || { attempts: [] };
  const validAttempts = entry.attempts.filter((ts) => now - ts < windowMs);

  if (validAttempts.length >= maxAttempts) {
    const oldest = validAttempts[0];
    const retryAfterSeconds = Math.ceil((windowMs - (now - oldest)) / 1000);
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  validAttempts.push(now);
  rateLimitStore.set(key, { attempts: validAttempts });
  return {
    allowed: true,
    remaining: Math.max(0, maxAttempts - validAttempts.length),
    retryAfterSeconds: 0,
  };
}

export function getClientIp(request) {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return request.headers.get('x-real-ip') || 'unknown';
}
