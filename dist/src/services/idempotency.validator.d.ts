export interface IdempotencyCheckResult {
    isDuplicate: boolean;
    existingTradeId?: string;
    existingTradeTimestamp?: number;
    message: string;
}
declare class IdempotencyValidatorService {
    private signatureCache;
    private readonly CACHE_TTL_MS;
    /**
     * Check if a signature has been seen before (idempotency check)
     */
    checkSignature(signature: string): Promise<IdempotencyCheckResult>;
    /**
     * Register a successful trade (add to cache)
     */
    registerSignature(signature: string, tradeId: string): void;
    /**
     * Cleanup expired cache entries
     */
    cleanupCache(): void;
    /**
     * Get cache stats
     */
    getStats(): {
        cacheSize: number;
        oldestEntryMs: number;
        newestEntryMs: number;
    };
    /**
     * Clear cache (for testing)
     */
    clearCache(): void;
    /**
     * Validate batch of signatures for duplicates within the batch
     */
    validateBatch(signatures: string[]): {
        valid: boolean;
        duplicates: string[];
        message: string;
    };
}
export declare const IdempotencyValidator: IdempotencyValidatorService;
export default IdempotencyValidator;
//# sourceMappingURL=idempotency.validator.d.ts.map