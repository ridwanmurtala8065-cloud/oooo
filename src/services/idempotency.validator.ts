// Idempotency Validation & Duplicate Detection
// Ensures trades are recorded exactly once and prevents replay attacks

import TradeModel from "../models/trade.model";
import { FeatureFlags } from "./feature.flags";

export interface IdempotencyCheckResult {
  isDuplicate: boolean;
  existingTradeId?: string;
  existingTradeTimestamp?: number;
  message: string;
}

class IdempotencyValidatorService {
  // In-memory cache of recent signatures for fast duplicate detection
  private signatureCache: Map<string, { tradeId: string; timestamp: number }> = new Map();
  private readonly CACHE_TTL_MS = 3600_000; // 1 hour

  /**
   * Check if a signature has been seen before (idempotency check)
   */
  async checkSignature(signature: string): Promise<IdempotencyCheckResult> {
    // Check in-memory cache first (fast path)
    const cached = this.signatureCache.get(signature);
    if (cached) {
      if (FeatureFlags.get("DETAILED_LOGGING")) {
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
      const existing = await TradeModel.findOne({ signature }).select("_id createdAt").lean();
      if (existing) {
        const timestamp = new Date(existing.createdAt).getTime();
        this.signatureCache.set(signature, { tradeId: String(existing._id), timestamp });

        if (FeatureFlags.get("DETAILED_LOGGING")) {
          console.log(`[Idempotency] Duplicate detected (DB): ${signature}`);
        }

        return {
          isDuplicate: true,
          existingTradeId: String(existing._id),
          existingTradeTimestamp: timestamp,
          message: `Signature already in database with ID: ${existing._id}`,
        };
      }
    } catch (e: any) {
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
  registerSignature(signature: string, tradeId: string): void {
    this.signatureCache.set(signature, { tradeId, timestamp: Date.now() });
    if (FeatureFlags.get("DETAILED_LOGGING")) {
      console.log(`[Idempotency] Registered signature: ${signature} -> ${tradeId}`);
    }
  }

  /**
   * Cleanup expired cache entries
   */
  cleanupCache(): void {
    const now = Date.now();
    let removedCount = 0;

    for (const [sig, data] of this.signatureCache.entries()) {
      if (now - data.timestamp > this.CACHE_TTL_MS) {
        this.signatureCache.delete(sig);
        removedCount++;
      }
    }

    if (removedCount > 0 && FeatureFlags.get("DETAILED_LOGGING")) {
      console.log(`[Idempotency] Cleaned up ${removedCount} expired cache entries`);
    }
  }

  /**
   * Get cache stats
   */
  getStats(): {
    cacheSize: number;
    oldestEntryMs: number;
    newestEntryMs: number;
  } {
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
  clearCache(): void {
    this.signatureCache.clear();
  }

  /**
   * Validate batch of signatures for duplicates within the batch
   */
  validateBatch(signatures: string[]): {
    valid: boolean;
    duplicates: string[];
    message: string;
  } {
    const seen = new Set<string>();
    const duplicates: string[] = [];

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

export const IdempotencyValidator = new IdempotencyValidatorService();

// Periodic cleanup of expired cache entries (disabled during tests)
if (process.env.NODE_ENV !== 'test') {
  setInterval(() => {
    IdempotencyValidator.cleanupCache();
  }, 5 * 60 * 1000); // Every 5 minutes
}

export default IdempotencyValidator;
