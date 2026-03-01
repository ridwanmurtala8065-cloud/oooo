export interface BundleSubmissionStats {
    successCount: number;
    failureCount: number;
    totalSubmissions: number;
    lastSubmissionTime: number;
    lastSuccessTime: number;
    consecutiveFailures: number;
    currentBackoffMs: number;
}
declare class JitoBundleRateLimiter {
    private stats;
    private readonly MAX_CONSECUTIVE_FAILURES;
    private readonly INITIAL_BACKOFF_MS;
    private readonly MAX_BACKOFF_MS;
    private readonly BACKOFF_MULTIPLIER;
    private submissionQueue;
    private isProcessing;
    private pausedUntil;
    /**
     * Check if we can submit a bundle
     */
    canSubmit(): {
        allowed: boolean;
        reason?: string;
        waitMs?: number;
    };
    /**
     * Record a successful submission
     */
    recordSuccess(bundleId: string): void;
    /**
     * Record a failed submission
     */
    recordFailure(error: string): void;
    /**
     * Get current rate limit stats
     */
    getStats(): BundleSubmissionStats;
    /**
     * Get success rate percentage
     */
    getSuccessRate(): number;
    /**
     * Reset stats (for testing)
     */
    reset(): void;
    /**
     * Queue a bundle for submission (for future use with queue processing)
     */
    queueSubmission(bundleData: any): Promise<string>;
    private processQueue;
    private delay;
}
export declare const JitoBundleRL: JitoBundleRateLimiter;
export default JitoBundleRL;
//# sourceMappingURL=jito.bundle.ratelimit.d.ts.map