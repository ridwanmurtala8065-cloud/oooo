// Error Instrumentation & Recovery System
// Structured error handling, recovery strategies, and detailed error reporting

import { FeatureFlags } from "./feature.flags";

export type ErrorSeverity = "INFO" | "WARNING" | "ERROR" | "CRITICAL";

export interface ErrorEvent {
  timestamp: number;
  severity: ErrorSeverity;
  source: string; // e.g., "sniper.engine", "jupiter.service"
  action: string; // e.g., "SWAP_TOKEN", "BUNDLE_SUBMIT"
  errorCode: string;
  message: string;
  context?: Record<string, any>;
  stackTrace?: string;
  recoveryAttempted?: boolean;
  recovered?: boolean;
}

class ErrorInstrumentationService {
  private errorLog: ErrorEvent[] = [];
  private readonly MAX_LOG_SIZE = 1000;
  private errorCounts: Map<string, number> = new Map();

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
  }): ErrorEvent {
    const event: ErrorEvent = {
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
  async logErrorWithRecovery(params: {
    severity: ErrorSeverity;
    source: string;
    action: string;
    errorCode: string;
    message: string;
    context?: Record<string, any>;
    error?: Error;
    recoveryFn?: () => Promise<boolean>;
  }): Promise<{ recovered: boolean; event: ErrorEvent }> {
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

    if (FeatureFlags.get("ERROR_RECOVERY_ENABLED") && params.recoveryFn) {
      event.recoveryAttempted = true;
      try {
        recovered = await params.recoveryFn();
        event.recovered = recovered;

        if (recovered && FeatureFlags.get("DETAILED_LOGGING")) {
          console.log(`[ErrorRecovery] Successfully recovered from ${params.errorCode}`);
        }
      } catch (e: any) {
        console.error(`[ErrorRecovery] Recovery failed for ${params.errorCode}:`, e?.message);
      }
    }

    return { recovered, event };
  }

  /**
   * Get recent errors
   */
  getRecentErrors(count: number = 50, severity?: ErrorSeverity): ErrorEvent[] {
    let filtered = this.errorLog;

    if (severity) {
      filtered = filtered.filter(e => e.severity === severity);
    }

    return filtered.slice(-count);
  }

  /**
   * Get error frequency statistics
   */
  getErrorStats(): {
    totalErrors: number;
    bySource: Record<string, number>;
    byErrorCode: Record<string, number>;
    bySeverity: Record<ErrorSeverity, number>;
  } {
    const stats = {
      totalErrors: this.errorLog.length,
      bySource: {} as Record<string, number>,
      byErrorCode: {} as Record<string, number>,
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
  isErrorRateHigh(errorCode: string, thresholdPerMinute: number = 10): boolean {
    const now = Date.now();
    const oneMinuteAgo = now - 60_000;

    const recentErrors = this.errorLog.filter(
      e => e.errorCode === errorCode && e.timestamp > oneMinuteAgo
    );

    return recentErrors.length > thresholdPerMinute;
  }

  /**
   * Clear error log (for testing)
   */
  clearLog(): void {
    this.errorLog = [];
    this.errorCounts.clear();
  }

  /**
   * Generate error report
   */
  generateReport(): string {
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

  private printError(event: ErrorEvent): void {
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
        if (FeatureFlags.get("DETAILED_LOGGING")) {
          console.log(`ℹ️  ${message}`);
        }
        break;
    }
  }
}

export const ErrorInstrumentation = new ErrorInstrumentationService();
export default ErrorInstrumentation;
