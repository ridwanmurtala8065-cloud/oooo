export declare const TradeUpdates: {
    onTradeExecuted(params: {
        username: string;
        tx_signature: string;
        notional: number;
        trade_source: string;
        side: string;
        token_mint?: string;
        token_symbol?: string;
        price?: number;
        amount_tokens?: number;
    }): Promise<{
        feeRate: number;
        totalFee: number;
        cashback: number;
        referralReward: number;
        platformFee: number;
        referred_by: any;
    } | undefined>;
};
export default TradeUpdates;
//# sourceMappingURL=trade.updates.d.ts.map