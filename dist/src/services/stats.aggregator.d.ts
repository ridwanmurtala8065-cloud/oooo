export declare const StatsAggregator: {
    recordTrade: (trade: any) => Promise<void>;
    recordReferralTxn: (uniquecode: string, amountSol: number) => Promise<void>;
    recordCashback: (username: string, amountSol: number) => Promise<void>;
};
//# sourceMappingURL=stats.aggregator.d.ts.map