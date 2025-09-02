import { FastifyRequest, FastifyReply } from 'fastify';
import { config } from '../config';
import { logger } from '../utils/logger';

interface RateLimitStore {
  [key: string]: {
    count: number;
    resetTime: number;
  };
}

const store: RateLimitStore = {};

export function createRateLimit(options: {
  windowMs: number;
  maxRequests: number;
  keyGenerator?: (request: FastifyRequest) => string;
  skipSuccessfulRequests?: boolean;
  skipFailedRequests?: boolean;
}) {
  const {
    windowMs = config.security.rateLimit.windowMs,
    maxRequests = config.security.rateLimit.maxRequests,
    keyGenerator = (request: FastifyRequest) => request.ip || 'unknown',
    skipSuccessfulRequests = false,
    skipFailedRequests = false,
  } = options;

  return async (request: FastifyRequest, reply: FastifyReply): Promise<void> => {
    const key = keyGenerator(request);
    const now = Date.now();
    const windowStart = now - windowMs;

    // Clean up expired entries
    Object.keys(store).forEach(storeKey => {
      if (store[storeKey].resetTime < now) {
        delete store[storeKey];
      }
    });

    // Get or create entry for this key
    if (!store[key]) {
      store[key] = {
        count: 0,
        resetTime: now + windowMs,
      };
    }

    const entry = store[key];

    // Check if window has expired
    if (entry.resetTime < now) {
      entry.count = 0;
      entry.resetTime = now + windowMs;
    }

    // Check rate limit
    if (entry.count >= maxRequests) {
      logger.warn(`Rate limit exceeded for ${key}`, {
        ip: request.ip,
        userAgent: request.headers['user-agent'],
        count: entry.count,
        maxRequests,
      });

      reply.status(429).send({
        success: false,
        error: {
          code: 'RATE_LIMIT_EXCEEDED',
          message: 'Too many requests, please try again later',
          timestamp: new Date(),
          retryAfter: Math.ceil((entry.resetTime - now) / 1000),
        },
      });
      return;
    }

    // Increment counter
    entry.count++;

    // Add rate limit headers
    reply.header('X-RateLimit-Limit', maxRequests.toString());
    reply.header('X-RateLimit-Remaining', Math.max(0, maxRequests - entry.count).toString());
    reply.header('X-RateLimit-Reset', Math.ceil(entry.resetTime / 1000).toString());

    // Store the original send function
    const originalSend = reply.send.bind(reply);

    // Override send to track successful/failed requests
    reply.send = function(payload: any) {
      const statusCode = reply.statusCode;
      const isSuccess = statusCode >= 200 && statusCode < 300;
      const isError = statusCode >= 400;

      // Only count requests based on skip options
      if ((skipSuccessfulRequests && isSuccess) || (skipFailedRequests && isError)) {
        entry.count = Math.max(0, entry.count - 1);
      }

      return originalSend(payload);
    };
  };
}

export const defaultRateLimit = createRateLimit({
  windowMs: config.security.rateLimit.windowMs,
  maxRequests: config.security.rateLimit.maxRequests,
});

export const strictRateLimit = createRateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 10, // 10 requests per 15 minutes
});

export const authRateLimit = createRateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 5, // 5 auth attempts per 15 minutes
  keyGenerator: (request: FastifyRequest) => {
    const body = request.body as any;
    return body?.email || request.ip || 'unknown';
  },
});
