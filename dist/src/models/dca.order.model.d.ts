import mongoose from "mongoose";
export type DcaSide = "BUY" | "SELL";
export interface IDcaOrder {
    username: string;
    side: DcaSide;
    token_mint: string;
    amount_per_order_sol: number;
    total_budget_sol?: number;
    percent_per_slice?: number;
    interval_min: number;
    max_orders?: number;
    executed_orders?: number;
    spent_so_far_sol?: number;
    slippage_bps?: number;
    priority_mode?: "FAST" | "TURBO" | "ULTRA" | "CUSTOM";
    shield_enabled?: boolean;
    status?: "active" | "paused" | "completed" | "canceled" | "failed";
    consecutive_failures?: number;
    is_active: boolean;
    is_paused?: boolean;
    next_run_at?: number;
    last_run_at?: number;
    runs?: number;
    last_error?: string;
    executing?: boolean;
    exec_nonce?: string;
    exec_started_at?: number;
    last_signature?: string;
    createdAt: Date;
    updatedAt: Date;
}
export declare const DcaOrderModel: mongoose.Model<IDcaOrder, {}, {}, {}, mongoose.Document<unknown, {}, IDcaOrder, {}, {}> & IDcaOrder & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}, any>;
//# sourceMappingURL=dca.order.model.d.ts.map