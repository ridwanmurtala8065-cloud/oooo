"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RateLimit = void 0;
const buckets = new Map();
const now = () => Date.now();
exports.RateLimit = {
    // allow N actions per windowMs
    hit: (key, limit = 8, windowMs = 4000) => {
        const t = now();
        const b = buckets.get(key) || { ts: [] };
        b.ts = b.ts.filter((x) => t - x < windowMs);
        if (b.ts.length >= limit) {
            buckets.set(key, b);
            return false;
        }
        b.ts.push(t);
        buckets.set(key, b);
        return true;
    },
};
