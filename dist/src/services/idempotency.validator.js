"use strict";
// Idempotency Validation & Duplicate Detection
// Ensures trades are recorded exactly once and prevents replay attacks
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.IdempotencyValidator = void 0;
const trade_model_1 = __importDefault(require("../models/trade.model"));
const feature_flags_1 = require("./feature.flags");
class IdempotencyValidatorService {
    constructor() {
        // In-memory cache of recent signatures for fast duplicate detection
        this.signatureCache = new Map();
        this.CACHE_TTL_MS = 3600000; // 1 hour
    }
    /**
     * Check if a signature has been seen before (idempotency check)
     */
    async checkSignature(signature) {
        // Check in-memory cache first (fast path)
        const cached = this.signatureCache.get(signature);
        if (cached) {
            if (feature_flags_1.FeatureFlags.get("DETAILED_LOGGING")) {
                console.log(`[Idempotency] Duplicate detected (cached): ${signature}`);
            }
            return {
                isDuplicate: true,
                existingTradeId: cached.tradeId,
                existingTradeTimestamp: cached.timestamp,
                message: `Signature already processed at ${new Date(cached.timestamp).toISOString()}`,
            };
        }
        // Check in database (thorough check)
        try {
            const existing = await trade_model_1.default.findOne({ signature }).select("_id createdAt").lean();
            if (existing) {
                const timestamp = new Date(existing.createdAt).getTime();
                this.signatureCache.set(signature, { tradeId: String(existing._id), timestamp });
                if (feature_flags_1.FeatureFlags.get("DETAILED_LOGGING")) {
                    console.log(`[Idempotency] Duplicate detected (DB): ${signature}`);
                }
                return {
                    isDuplicate: true,
                    existingTradeId: String(existing._id),
                    existingTradeTimestamp: timestamp,
                    message: `Signature already in database with ID: ${existing._id}`,
                };
            }
        }
        catch (e) {
            console.error("[Idempotency] DB check failed:", e?.message);
            // Continue anyway - non-fatal
        }
        // Signature is new
        return {
            isDuplicate: false,
            message: "Signature is unique",
        };
    }
    /**
     * Register a successful trade (add to cache)
     */
    registerSignature(signature, tradeId) {
        this.signatureCache.set(signature, { tradeId, timestamp: Date.now() });
        if (feature_flags_1.FeatureFlags.get("DETAILED_LOGGING")) {
            console.log(`[Idempotency] Registered signature: ${signature} -> ${tradeId}`);
        }
    }
    /**
     * Cleanup expired cache entries
     */
    cleanupCache() {
        const now = Date.now();
        let removedCount = 0;
        for (const [sig, data] of this.signatureCache.entries()) {
            if (now - data.timestamp > this.CACHE_TTL_MS) {
                this.signatureCache.delete(sig);
                removedCount++;
            }
        }
        if (removedCount > 0 && feature_flags_1.FeatureFlags.get("DETAILED_LOGGING")) {
            console.log(`[Idempotency] Cleaned up ${removedCount} expired cache entries`);
        }
    }
    /**
     * Get cache stats
     */
    getStats() {
        if (this.signatureCache.size === 0) {
            return { cacheSize: 0, oldestEntryMs: 0, newestEntryMs: 0 };
        }
        const timestamps = Array.from(this.signatureCache.values()).map(v => v.timestamp);
        return {
            cacheSize: this.signatureCache.size,
            oldestEntryMs: Math.min(...timestamps),
            newestEntryMs: Math.max(...timestamps),
        };
    }
    /**
     * Clear cache (for testing)
     */
    clearCache() {
        this.signatureCache.clear();
    }
    /**
     * Validate batch of signatures for duplicates within the batch
     */
    validateBatch(signatures) {
        const seen = new Set();
        const duplicates = [];
        for (const sig of signatures) {
            if (seen.has(sig)) {
                duplicates.push(sig);
            }
            seen.add(sig);
        }
        if (duplicates.length > 0) {
            return {
                valid: false,
                duplicates,
                message: `Found ${duplicates.length} duplicate signatures within batch`,
            };
        }
        return {
            valid: true,
            duplicates: [],
            message: "All signatures in batch are unique",
        };
    }
}
exports.IdempotencyValidator = new IdempotencyValidatorService();
// Periodic cleanup of expired cache entries (disabled during tests)
if (process.env.NODE_ENV !== 'test') {
    setInterval(() => {
        exports.IdempotencyValidator.cleanupCache();
    }, 5 * 60 * 1000); // Every 5 minutes
}
exports.default = exports.IdempotencyValidator;
