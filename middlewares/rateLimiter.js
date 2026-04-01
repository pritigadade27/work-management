const rateLimit = require('express-rate-limit');

/**
 * Global rate limiter — applies to all routes.
 * 100 requests per 15 minutes per IP.
 */
const globalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 500, // 500 requests per 15 minutes
    standardHeaders: true,
    legacyHeaders: false,
    message: { status: 0, message: 'Too many requests, please try again later.' }
});

/**
 * Strict limiter for login endpoint — 10 attempts per 15 minutes.
 */
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 50, // 50 attempts per 15 minutes
    standardHeaders: true,
    legacyHeaders: false,
    message: { status: 0, message: 'Too many login attempts, please try again in 15 minutes.' }
});

module.exports = { globalLimiter, loginLimiter };
