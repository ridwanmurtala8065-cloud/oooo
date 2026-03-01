import mongoose from "mongoose";
export type LimitSide = "BUY" | "SELL";
export type LimitTriggerType = "PRICE" | "MCAP";
export interface ILimitOrder {
    username: string;
    side: LimitSide;
    token_mint: string;
    amount_sol?: number;
    sell_percent?: number;
    trigger_type: LimitTriggerType;
    trigger_value: number;
    status: "active" | "paused" | "filled" | "canceled" | "failed";
    is_active: boolean;
    is_paused?: boolean;
    slippage_bps?: number;
    priority_mode?: "FAST" | "TURBO" | "ULTRA" | "CUSTOM";
    shield_enabled?: boolean;
    retry_count?: number;
    fail_count?: number;
    last_error?: string;
    executing?: boolean;
    exec_nonce?: string;
    exec_started_at?: number;
    last_exec_nonce?: string;
    last_exec_at?: number;
    last_signature?: string;
    next_check_at?: number;
    last_run_at?: number;
    runs?: number;
    createdAt: Date;
    updatedAt: Date;
}
export declare const LimitOrderModel: mongoose.Model<ILimitOrder, {}, {}, {}, mongoose.Document<unknown, {}, ILimitOrder, {}, {}> & ILimitOrder & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}, any>;
//# sourceMappingURL=limit.order.model.d.ts.map