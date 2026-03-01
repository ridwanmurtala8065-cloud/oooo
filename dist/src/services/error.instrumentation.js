"use strict";
// Error Instrumentation & Recovery System
// Structured error handling, recovery strategies, and detailed error reporting
Object.defineProperty(exports, "__esModule", { value: true });
exports.ErrorInstrumentation = void 0;
const feature_flags_1 = require("./feature.flags");
class ErrorInstrumentationService {
    constructor() {
        this.errorLog = [];
        this.MAX_LOG_SIZE = 1000;
        this.errorCounts = new Map();
    }
    /**
     * Log a structured error event
     */
    logError(params) {
        const event = {
            timestamp: Date.now(),
            severity: params.severity,
            source: params.source,
            action: params.action,
            errorCode: params.errorCode,
            message: params.message,
            context: params.context,
            stackTrace: params.error?.stack,
        };
        this.errorLog.push(event);
        // Keep log size bounded
        if (this.errorLog.length > this.MAX_LOG_SIZE) {
            this.errorLog.shift();
        }
        // Track error frequency
        const key = `${params.source}:${params.errorCode}`;
        this.errorCounts.set(key, (this.errorCounts.get(key) || 0) + 1);
        // Log based on severity
        this.printError(event);
        return event;
    }
    /**
     * Log error with automatic recovery attempt
     */
    async logErrorWithRecovery(params) {
        const event = this.logError({
            severity: params.severity,
            source: params.source,
            action: params.action,
            errorCode: params.errorCode,
            message: params.message,
            context: params.context,
            error: params.error,
        });
        let recovered = false;
        if (feature_flags_1.FeatureFlags.get("ERROR_RECOVERY_ENABLED") && params.recoveryFn) {
            event.recoveryAttempted = true;
            try {
                recovered = await params.recoveryFn();
                event.recovered = recovered;
                if (recovered && feature_flags_1.FeatureFlags.get("DETAILED_LOGGING")) {
                    console.log(`[ErrorRecovery] Successfully recovered from ${params.errorCode}`);
                }
            }
            catch (e) {
                console.error(`[ErrorRecovery] Recovery failed for ${params.errorCode}:`, e?.message);
            }
        }
        return { recovered, event };
    }
    /**
     * Get recent errors
     */
    getRecentErrors(count = 50, severity) {
        let filtered = this.errorLog;
        if (severity) {
            filtered = filtered.filter(e => e.severity === severity);
        }
        return filtered.slice(-count);
    }
    /**
     * Get error frequency statistics
     */
    getErrorStats() {
        const stats = {
            totalErrors: this.errorLog.length,
            bySource: {},
            byErrorCode: {},
            bySeverity: { INFO: 0, WARNING: 0, ERROR: 0, CRITICAL: 0 },
        };
        for (const err of this.errorLog) {
            stats.bySource[err.source] = (stats.bySource[err.source] || 0) + 1;
            stats.byErrorCode[err.errorCode] = (stats.byErrorCode[err.errorCode] || 0) + 1;
            stats.bySeverity[err.severity]++;
        }
        return stats;
    }
    /**
     * Check if error rate is too high
     */
    isErrorRateHigh(errorCode, thresholdPerMinute = 10) {
        const now = Date.now();
        const oneMinuteAgo = now - 60000;
        const recentErrors = this.errorLog.filter(e => e.errorCode === errorCode && e.timestamp > oneMinuteAgo);
        return recentErrors.length > thresholdPerMinute;
    }
    /**
     * Clear error log (for testing)
     */
    clearLog() {
        this.errorLog = [];
        this.errorCounts.clear();
    }
    /**
     * Generate error report
     */
    generateReport() {
        const stats = this.getErrorStats();
        const recent = this.getRecentErrors(10);
        let report = "=== ERROR REPORT ===\n";
        report += `Total Errors: ${stats.totalErrors}\n`;
        report += `By Severity: ${JSON.stringify(stats.bySeverity)}\n`;
        report += `\nTop Error Sources:\n`;
        Object.entries(stats.bySource)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 5)
            .forEach(([source, count]) => {
            report += `  ${source}: ${count}\n`;
        });
        report += `\nRecent Errors:\n`;
        recent.slice(-5).forEach(err => {
            report += `  [${err.severity}] ${err.source}::${err.action} - ${err.message}\n`;
        });
        return report;
    }
    printError(event) {
        const prefix = `[${event.severity}] [${event.source}]`;
        const message = `${prefix} ${event.action}: ${event.message}`;
        switch (event.severity) {
            case "CRITICAL":
                console.error(`🔴 ${message}`, event.context);
                break;
            case "ERROR":
                console.error(`❌ ${message}`);
                break;
            case "WARNING":
                console.warn(`⚠️  ${message}`);
                break;
            case "INFO":
                if (feature_flags_1.FeatureFlags.get("DETAILED_LOGGING")) {
                    console.log(`ℹ️  ${message}`);
                }
                break;
        }
    }
}
exports.ErrorInstrumentation = new ErrorInstrumentationService();
exports.default = exports.ErrorInstrumentation;
