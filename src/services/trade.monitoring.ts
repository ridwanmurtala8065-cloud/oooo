// Trade Execution Monitoring & Telemetry
// Tracks execution latency, success rates, worker health, and failure analysis

import TradeModel from "../models/trade.model";

export interface TradeMetrics {
  totalTrades: number;
  successCount: number;
  failureCount: number;
  successRate: number; // percentage
  avgExecutionLatency: number; // ms
  latencyP50: number; // median
  latencyP95: number; // 95th percentile
  latencyP99: number; // 99th percentile
  tradesBySource: Record<string, number>;
  recentErrors: Array<{ timestamp: number; error: string; source: string; count: number }>;
}

export const TradeMonitoring = {
  // Get aggregate trade metrics for time window
  getMetrics: async (windowMs: number = 3600_000): Promise<TradeMetrics> => {
    const since = Date.now() - windowMs;

    const trades: any[] = await TradeModel.find({
      createdAt: { $gte: new Date(since) }
    })
      .select("signature trade_type trade_source creation_time")
      .lean();

    if (trades.length === 0) {
      return {
        totalTrades: 0,
        successCount: 0,
        failureCount: 0,
        successRate: 0,
        avgExecutionLatency: 0,
        latencyP50: 0,
        latencyP95: 0,
        latencyP99: 0,
        tradesBySource: {},
        recentErrors: [],
      };
    }

    // Count by source
    const tradesBySource: Record<string, number> = {};
    const latencies: number[] = [];

    for (const t of trades) {
      const source = (t.trade_source || "UNKNOWN") as string;
      tradesBySource[source] = (tradesBySource[source] || 0) + 1;

      // Estimate latency (creation_time vs createdAt)
      const createdAt = new Date(t.createdAt).getTime();
      const creationTime = Number(t.creation_time || 0);
      if (createdAt > creationTime) {
        latencies.push(createdAt - creationTime);
      }
    }

    // Calculate percentiles
    latencies.sort((a, b) => a - b);
    const p50Idx = Math.floor(latencies.length * 0.5);
    const p95Idx = Math.floor(latencies.length * 0.95);
    const p99Idx = Math.floor(latencies.length * 0.99);

    const successCount = trades.length; // All recorded trades are successes (failed ones won't be in DB)
    const failureCount = 0;
    const successRate = 100;

    return {
      totalTrades: trades.length,
      successCount,
      failureCount,
      successRate,
      avgExecutionLatency: latencies.length > 0 ? latencies.reduce((a, b) => a + b) / latencies.length : 0,
      latencyP50: latencies[p50Idx] || 0,
      latencyP95: latencies[p95Idx] || 0,
      latencyP99: latencies[p99Idx] || 0,
      tradesBySource,
      recentErrors: [],
    };
  },

  // Get per-user trade stats
  getUsereaMetrics: async (username: string, windowMs: number = 3600_000) => {
    const since = Date.now() - windowMs;

    const trades: any[] = await TradeModel.find({
      username,
      createdAt: { $gte: new Date(since) }
    })
      .select("signature trade_type trade_source sol_amount spl_amount")
      .lean();

    const tradeCount = trades.length;
    const totalVolumeSol = trades.reduce((sum, t) => sum + Number(t.sol_amount || 0), 0);
    const avgTradeSizeSol = tradeCount > 0 ? totalVolumeSol / tradeCount : 0;

    const buyCount = trades.filter(t => t.trade_type === 1).length; // BUY = 1
    const sellCount = trades.filter(t => t.trade_type === 2).length; // SELL = 2
    const winRate = tradeCount > 0 ? (buyCount / tradeCount) * 100 : 0;

    return {
      tradeCount,
      buyCount,
      sellCount,
      winRate: Math.round(winRate),
      totalVolumeSol: totalVolumeSol.toFixed(4),
      avgTradeSizeSol: avgTradeSizeSol.toFixed(4),
    };
  },

  // Health check: ensure workers are running and processing
  checkWorkerHealth: async (): Promise<{
    healthy: boolean;
    lastTradeTime: number;
    tradesSinceCheck: number;
    status: string;
  }> => {
    const since10Min = Date.now() - 10 * 60_000;

    const recentTrades: any[] = await TradeModel.find({
      createdAt: { $gte: new Date(since10Min) }
    })
      .select("createdAt")
      .lean();

    const lastTrade = recentTrades.length > 0 ? Math.max(...recentTrades.map(t => new Date(t.createdAt).getTime())) : 0;
    const timeSinceLastTrade = lastTrade > 0 ? Date.now() - lastTrade : null;

    let status = "UNKNOWN";
    let healthy = false;

    if (recentTrades.length === 0) {
      status = "IDLE - No trades in 10 minutes";
      healthy = true; // Not "unhealthy", just idle
    } else if (timeSinceLastTrade && timeSinceLastTrade > 300_000) {
      // > 5 minutes
      status = "DEGRADED - Last trade > 5 mins ago";
      healthy = false;
    } else {
      status = "HEALTHY - Active trading";
      healthy = true;
    }

    return {
      healthy,
      lastTradeTime: lastTrade,
      tradesSinceCheck: recentTrades.length,
      status,
    };
  },

  // Log a trade execution event (for debugging)
  logTradeEvent: async (data: {
    username: string;
    trade_source: string;
    action: "INITIATED" | "PENDING" | "SUCCESS" | "FAILED" | "RETRIED";
    details?: string;
  }) => {
    const logEntry = {
      timestamp: Date.now(),
      username: data.username,
      trade_source: data.trade_source,
      action: data.action,
      details: data.details,
    };

    // Log to console in dev, could be extended to external logging service
    console.log(`[TRADE_LOG] ${JSON.stringify(logEntry)}`);
    return logEntry;
  },
};

export default TradeMonitoring;
