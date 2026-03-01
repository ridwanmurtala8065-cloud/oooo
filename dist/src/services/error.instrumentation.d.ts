export type ErrorSeverity = "INFO" | "WARNING" | "ERROR" | "CRITICAL";
export interface ErrorEvent {
    timestamp: number;
    severity: ErrorSeverity;
    source: string;
    action: string;
    errorCode: string;
    message: string;
    context?: Record<string, any>;
    stackTrace?: string;
    recoveryAttempted?: boolean;
    recovered?: boolean;
}
declare class ErrorInstrumentationService {
    private errorLog;
    private readonly MAX_LOG_SIZE;
    private errorCounts;
    /**
     * Log a structured error event
     */
    logError(params: {
        severity: ErrorSeverity;
        source: string;
        action: string;
        errorCode: string;
        message: string;
        context?: Record<string, any>;
        error?: Error;
    }): ErrorEvent;
    /**
     * Log error with automatic recovery attempt
     */
    logErrorWithRecovery(params: {
        severity: ErrorSeverity;
        source: string;
        action: string;
        errorCode: string;
        message: string;
        context?: Record<string, any>;
        error?: Error;
        recoveryFn?: () => Promise<boolean>;
    }): Promise<{
        recovered: boolean;
        event: ErrorEvent;
    }>;
    /**
     * Get recent errors
     */
    getRecentErrors(count?: number, severity?: ErrorSeverity): ErrorEvent[];
    /**
     * Get error frequency statistics
     */
    getErrorStats(): {
        totalErrors: number;
        bySource: Record<string, number>;
        byErrorCode: Record<string, number>;
        bySeverity: Record<ErrorSeverity, number>;
    };
    /**
     * Check if error rate is too high
     */
    isErrorRateHigh(errorCode: string, thresholdPerMinute?: number): boolean;
    /**
     * Clear error log (for testing)
     */
    clearLog(): void;
    /**
     * Generate error report
     */
    generateReport(): string;
    private printError;
}
export declare const ErrorInstrumentation: ErrorInstrumentationService;
export default ErrorInstrumentation;
//# sourceMappingURL=error.instrumentation.d.ts.map