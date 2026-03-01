import mongoose from "mongoose";
export interface IFeeRecord {
    username: string;
    tx_signature: string;
    trade_notional: number;
    fee_rate: number;
    total_fee: number;
    cashback: number;
    referral_reward: number;
    platform_fee: number;
    trade_source: "BUY" | "SELL" | "DCA" | "LIMIT" | "COPY" | "SNIPER";
    side: "BUY" | "SELL";
    token_mint: string;
    token_symbol: string;
    price_at_execution: number;
    amount_tokens: number;
    referred_by?: string;
    createdAt: Date;
    updatedAt: Date;
}
export declare const FeeRecordModel: mongoose.Model<IFeeRecord, {}, {}, {}, mongoose.Document<unknown, {}, IFeeRecord, {}, {}> & IFeeRecord & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}, any>;
//# sourceMappingURL=fee.model.d.ts.map