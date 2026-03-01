"use strict";
// Jito Bundle Rate Limiting & Backpressure Management
// Prevents excessive bundle submissions, handles rate limits, implements exponential backoff
Object.defineProperty(exports, "__esModule", { value: true });
exports.JitoBundleRL = void 0;
const feature_flags_1 = require("./feature.flags");
class JitoBundleRateLimiter {
    constructor() {
        this.stats = {
            successCount: 0,
            failureCount: 0,
            totalSubmissions: 0,
            lastSubmissionTime: 0,
            lastSuccessTime: 0,
            consecutiveFailures: 0,
            currentBackoffMs: 0,
        };
        this.MAX_CONSECUTIVE_FAILURES = 5;
        this.INITIAL_BACKOFF_MS = 1000;
        this.MAX_BACKOFF_MS = 30000;
        this.BACKOFF_MULTIPLIER = 2;
        this.submissionQueue = [];
        this.isProcessing = false;
        this.pausedUntil = 0;
    }
    /**
     * Check if we can submit a bundle
     */
    canSubmit() {
        const now = Date.now();
        // Check if we're in backoff period
        if (now < this.pausedUntil) {
            const waitMs = this.pausedUntil - now;
            return {
                allowed: false,
                reason: "In backoff period after consecutive failures",
                waitMs,
            };
        }
        // Check minimum time between submissions (avoid spam)
        const minIntervalMs = 100; // Minimum 100ms between submissions
        const timeSinceLastSubmission = now - this.stats.lastSubmissionTime;
        if (timeSinceLastSubmission < minIntervalMs) {
            const waitMs = minIntervalMs - timeSinceLastSubmission;
            return {
                allowed: false,
                reason: "Rate limit: too many submissions",
                waitMs,
            };
        }
        return { allowed: true };
    }
    /**
     * Record a successful submission
     */
    recordSuccess(bundleId) {
        this.stats.successCount++;
        this.stats.totalSubmissions++;
        this.stats.lastSuccessTime = Date.now();
        this.stats.lastSubmissionTime = Date.now();
        this.stats.consecutiveFailures = 0;
        this.stats.currentBackoffMs = 0;
        this.pausedUntil = 0;
        if (feature_flags_1.FeatureFlags.get("DETAILED_LOGGING")) {
            console.log(`[JitoBundleRL] Success #${this.stats.successCount}, BundleID: ${bundleId}`);
        }
    }
    /**
     * Record a failed submission
     */
    recordFailure(error) {
        this.stats.failureCount++;
        this.stats.totalSubmissions++;
        this.stats.lastSubmissionTime = Date.now();
        this.stats.consecutiveFailures++;
        // Calculate exponential backoff
        if (this.stats.consecutiveFailures >= 2) {
            this.stats.currentBackoffMs = Math.min(this.MAX_BACKOFF_MS, this.INITIAL_BACKOFF_MS * Math.pow(this.BACKOFF_MULTIPLIER, this.stats.consecutiveFailures - 2));
            this.pausedUntil = Date.now() + this.stats.currentBackoffMs;
            if (feature_flags_1.FeatureFlags.get("DETAILED_LOGGING")) {
                console.log(`[JitoBundleRL] Failure #${this.stats.failureCount}, Backoff: ${this.stats.currentBackoffMs}ms, Reason: ${error}`);
            }
        }
        // Circuit breaker: pause all submissions if too many consecutive failures
        if (this.stats.consecutiveFailures >= this.MAX_CONSECUTIVE_FAILURES) {
            this.pausedUntil = Date.now() + 60000; // Pause for 60 seconds
            console.error(`[JitoBundleRL] Circuit breaker activated after ${this.MAX_CONSECUTIVE_FAILURES} consecutive failures. Pausing for 60s.`);
        }
    }
    /**
     * Get current rate limit stats
     */
    getStats() {
        return { ...this.stats };
    }
    /**
     * Get success rate percentage
     */
    getSuccessRate() {
        if (this.stats.totalSubmissions === 0)
            return 100;
        return (this.stats.successCount / this.stats.totalSubmissions) * 100;
    }
    /**
     * Reset stats (for testing)
     */
    reset() {
        this.stats = {
            successCount: 0,
            failureCount: 0,
            totalSubmissions: 0,
            lastSubmissionTime: 0,
            lastSuccessTime: 0,
            consecutiveFailures: 0,
            currentBackoffMs: 0,
        };
        this.pausedUntil = 0;
        this.submissionQueue = [];
    }
    /**
     * Queue a bundle for submission (for future use with queue processing)
     */
    queueSubmission(bundleData) {
        return new Promise((resolve, reject) => {
            this.submissionQueue.push({ bundleData, resolve, reject });
            this.processQueue();
        });
    }
    async processQueue() {
        if (this.isProcessing || this.submissionQueue.length === 0) {
            return;
        }
        this.isProcessing = true;
        while (this.submissionQueue.length > 0) {
            const { bundleData, resolve, reject } = this.submissionQueue.shift();
            const check = this.canSubmit();
            if (!check.allowed) {
                // Wait before retrying
                await this.delay(check.waitMs || 100);
                // Re-queue
                this.submissionQueue.unshift({ bundleData, resolve, reject });
                break;
            }
            try {
                // Actual submission would happen here
                // For now, just resolve
                resolve(`bundle_${Date.now()}`);
                this.recordSuccess(`bundle_${Date.now()}`);
            }
            catch (e) {
                reject(e);
                this.recordFailure(String(e?.message || e));
            }
        }
        this.isProcessing = false;
    }
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}
exports.JitoBundleRL = new JitoBundleRateLimiter();
exports.default = exports.JitoBundleRL;
