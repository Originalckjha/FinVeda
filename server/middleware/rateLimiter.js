/**
 * Simple in-memory rate limiter middleware.
 * Limits each IP to MAX_REQUESTS requests per WINDOW_MS milliseconds.
 * Does not require external packages.
 */

const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_REQUESTS = 100;

// Map of IP -> { count, resetTime }
const requestCounts = new Map();

// Periodically clean up expired entries to prevent memory leaks
setInterval(() => {
    const now = Date.now();
    for (const [ip, data] of requestCounts.entries()) {
        if (now > data.resetTime) {
            requestCounts.delete(ip);
        }
    }
}, WINDOW_MS);

export function rateLimiter(req, res, next) {
    const ip =
        req.headers["x-forwarded-for"]?.split(",")[0].trim() ||
        req.socket.remoteAddress ||
        "unknown";

    const now = Date.now();
    const entry = requestCounts.get(ip);

    if (!entry || now > entry.resetTime) {
        requestCounts.set(ip, { count: 1, resetTime: now + WINDOW_MS });
        return next();
    }

    if (entry.count >= MAX_REQUESTS) {
        res.setHeader("Retry-After", Math.ceil((entry.resetTime - now) / 1000));
        return res.status(429).json({
            message: "Too many requests. Please try again later.",
        });
    }

    entry.count += 1;
    next();
}
