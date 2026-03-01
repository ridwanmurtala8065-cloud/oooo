/** @format */
import mongoose from "mongoose";
export declare const TradeTypeEnum: {
    NONE: number;
    BUY: number;
    SELL: number;
    SNIPE: number;
};
declare const _default: mongoose.Model<{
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
} & mongoose.DefaultTimestampProps, {}, {}, {}, mongoose.Document<unknown, {}, {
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
} & mongoose.DefaultTimestampProps, {}, {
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
} & mongoose.DefaultTimestampProps & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}, mongoose.Schema<any, mongoose.Model<any, any, any, any, any, any>, {}, {}, {}, {}, {
    timestamps: true;
}, {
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
} & mongoose.DefaultTimestampProps, mongoose.Document<unknown, {}, mongoose.FlatRecord<{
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
} & mongoose.DefaultTimestampProps>, {}, mongoose.MergeType<mongoose.DefaultSchemaOptions, {
    timestamps: true;
}>> & mongoose.FlatRecord<{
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
} & mongoose.DefaultTimestampProps> & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}>>;
export default _default;
//# sourceMappingURL=trade.model.d.ts.map