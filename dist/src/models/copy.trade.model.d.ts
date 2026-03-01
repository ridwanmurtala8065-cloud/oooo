import mongoose from "mongoose";
export interface ICopyTrade {
    username: string;
    target_wallet: string;
    wallet_name?: string;
    is_active: boolean;
    is_paused?: boolean;
    status?: "active" | "paused" | "removed";
    copy_mode?: "FIXED" | "PROPORTIONAL";
    copy_amount_sol?: number;
    copy_percent?: number;
    default_copy_amount_sol?: number;
    max_position_sol?: number;
    max_open_positions?: number;
    auto_sell_on_close?: boolean;
    last_seen_signature?: string;
    last_execution?: Date;
    active_copies_count?: number;
    createdAt: Date;
    updatedAt: Date;
}
export declare const CopyTradeModel: mongoose.Model<ICopyTrade, {}, {}, {}, mongoose.Document<unknown, {}, ICopyTrade, {}, {}> & ICopyTrade & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}, any>;
//# sourceMappingURL=copy.trade.model.d.ts.map