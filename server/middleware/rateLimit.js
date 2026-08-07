import rateLimit from 'express-rate-limit';

/**
 * Rate Limiter for Interview endpoints.
 * Caps requests from an IP/session to prevent API abuse.
 */
export const interviewRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  message: {
    success: false,
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many requests. Please try again after 15 minutes.'
    }
  },
  statusCode: 429
});
