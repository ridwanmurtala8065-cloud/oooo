export interface TradeMetrics {
    totalTrades: number;
    successCount: number;
    failureCount: number;
    successRate: number;
    avgExecutionLatency: number;
    latencyP50: number;
    latencyP95: number;
    latencyP99: number;
    tradesBySource: Record<string, number>;
    recentErrors: Array<{
        timestamp: number;
        error: string;
        source: string;
        count: number;
    }>;
}
export declare const TradeMonitoring: {
    getMetrics: (windowMs?: number) => Promise<TradeMetrics>;
    getUsereaMetrics: (username: string, windowMs?: number) => Promise<{
        tradeCount: number;
        buyCount: number;
        sellCount: number;
        winRate: number;
        totalVolumeSol: any;
        avgTradeSizeSol: string;
    }>;
    checkWorkerHealth: () => Promise<{
        healthy: boolean;
        lastTradeTime: number;
        tradesSinceCheck: number;
        status: string;
    }>;
    logTradeEvent: (data: {
        username: string;
        trade_source: string;
        action: "INITIATED" | "PENDING" | "SUCCESS" | "FAILED" | "RETRIED";
        details?: string;
    }) => Promise<{
        timestamp: number;
        username: string;
        trade_source: string;
        action: "PENDING" | "SUCCESS" | "FAILED" | "INITIATED" | "RETRIED";
        details: string | undefined;
    }>;
};
export default TradeMonitoring;
//# sourceMappingURL=trade.monitoring.d.ts.map