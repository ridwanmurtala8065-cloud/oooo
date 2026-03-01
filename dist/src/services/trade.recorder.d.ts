export declare const TradeRecorder: {
    record: (trade: any) => Promise<(import("mongoose").Document<unknown, {}, {
        username: string;
        wallet_address: string;
        nonce: number;
        retired: boolean;
        mint: string;
        signature: string;
        trade_type: number;
        trade_source: string;
        sol_amount: number;
        sol_price: number;
        spl_amount: number;
        spl_price: number;
        creation_time: number;
    } & import("mongoose").DefaultTimestampProps, {}, {
        timestamps: true;
    }> & {
        username: string;
        wallet_address: string;
        nonce: number;
        retired: boolean;
        mint: string;
        signature: string;
        trade_type: number;
        trade_source: string;
        sol_amount: number;
        sol_price: number;
        spl_amount: number;
        spl_price: number;
        creation_time: number;
    } & import("mongoose").DefaultTimestampProps & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }) | undefined>;
    TradeTypeEnum: {
        NONE: number;
        BUY: number;
        SELL: number;
        SNIPE: number;
    };
};
//# sourceMappingURL=trade.recorder.d.ts.map