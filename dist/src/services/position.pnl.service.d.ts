export type PositionPnl = {
    mint: string;
    symbol: string;
    qty: number;
    avg_entry_usd: number;
    cost_basis_usd: number;
    realized_pnl_usd: number;
    unrealized_pnl_usd: number;
    total_pnl_usd: number;
    value_usd: number;
    current_price_usd: number;
    roi_pct: number;
};
export declare const PositionPnlService: {
    getPosition: (username: string, mint: string) => Promise<PositionPnl>;
    getAllPositions: (username: string) => Promise<PositionPnl[]>;
    getPortfolioSummary: (username: string) => Promise<{
        realized_usd: number;
        unrealized_usd: number;
        total_pnl_usd: number;
        value_usd: number;
        roi_pct: number;
    }>;
    getTradeHistory: (username: string, mint?: string, page?: number, pageSize?: number) => Promise<{
        total: number;
        trades: any[];
        pnlBySig: Record<string, number>;
        page: number;
        pageSize: number;
    }>;
};
//# sourceMappingURL=position.pnl.service.d.ts.map