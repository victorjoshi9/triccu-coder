/**
 * TRICCU CODING - Rate Limiter Middleware
 * Token bucket algorithm for API rate limiting
 */

import type { Context, Next } from 'hono';
import { createError } from './errorHandler.js';
import { config } from '../../utils/config.js';
import { logger } from '../../utils/logger.js';

// In-memory rate limit store (use Redis in production)
interface RateLimitEntry {
  tokens: number;
  lastRefill: number;
}

const rateLimitStore = new Map<string, RateLimitEntry>();

class TokenBucket {
  private capacity: number;
  private refillRate: number; // tokens per millisecond
  
  constructor(capacity: number, windowMs: number) {
    this.capacity = capacity;
    this.refillRate = capacity / windowMs;
  }
  
  private refill(entry: RateLimitEntry): void {
    const now = Date.now();
    const timePassed = now - entry.lastRefill;
    const tokensToAdd = timePassed * this.refillRate;
    
    entry.tokens = Math.min(this.capacity, entry.tokens + tokensToAdd);
    entry.lastRefill = now;
  }
  
  consume(entry: RateLimitEntry, tokens: number = 1): boolean {
    this.refill(entry);
    
    if (entry.tokens >= tokens) {
      entry.tokens -= tokens;
      return true;
    }
    
    return false;
  }
  
  getRemainingTokens(entry: RateLimitEntry): number {
    this.refill(entry);
    return Math.floor(entry.tokens);
  }
}

const bucket = new TokenBucket(config.rateLimitMaxRequests, config.rateLimitWindowMs);

function getRateLimitKey(c: Context): string {
  // Use user ID if authenticated, otherwise IP address
  const userId = c.get('userId');
  if (userId) {
    return `user:${userId}`;
  }
  
  const ip = c.req.header('X-Forwarded-For')?.split(',')[0] || 
             c.req.header('X-Real-IP') || 
             'unknown';
  return `ip:${ip}`;
}

export const rateLimiter = async (c: Context, next: Next) => {
  const key = getRateLimitKey(c);
  
  // Get or create rate limit entry
  let entry = rateLimitStore.get(key);
  if (!entry) {
    entry = {
      tokens: config.rateLimitMaxRequests,
      lastRefill: Date.now(),
    };
    rateLimitStore.set(key, entry);
  }
  
  // Try to consume a token
  const allowed = bucket.consume(entry);
  
  // Set rate limit headers
  const remaining = bucket.getRemainingTokens(entry);
  const resetTime = Math.ceil(Date.now() + config.rateLimitWindowMs);
  
  c.res.headers.set('X-RateLimit-Limit', config.rateLimitMaxRequests.toString());
  c.res.headers.set('X-RateLimit-Remaining', remaining.toString());
  c.res.headers.set('X-RateLimit-Reset', resetTime.toString());
  
  if (!allowed) {
    const retryAfter = Math.ceil(config.rateLimitWindowMs / 1000);
    c.res.headers.set('Retry-After', retryAfter.toString());
    
    logger.warn({
      message: 'Rate limit exceeded',
      key,
      remaining,
      path: c.req.path,
      method: c.req.method,
    });
    
    throw createError.rateLimited(retryAfter);
  }
  
  await next();
};

// Cleanup old entries periodically (prevent memory leak)
setInterval(() => {
  const now = Date.now();
  const maxAge = config.rateLimitWindowMs * 2;
  
  for (const [key, entry] of rateLimitStore.entries()) {
    if (now - entry.lastRefill > maxAge) {
      rateLimitStore.delete(key);
    }
  }
}, config.rateLimitWindowMs);

// Export for testing
export { rateLimitStore };
