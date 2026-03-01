import mongoose from "mongoose";
export interface ISniperOrder {
    username: string;
    token_mint: string;
    type: "INSTANT" | "SMART" | "MC" | "GHOST";
    trigger_type?: "price" | "mc" | "volume" | "none";
    trigger_value?: number;
    amount_sol: number;
    max_position_sol?: number;
    slippage_bps?: number;
    priority_mode?: "FAST" | "TURBO" | "ULTRA" | "CUSTOM";
    shield_enabled?: boolean;
    mev_protect?: boolean;
    confirm_trades?: boolean;
    status?: "active" | "paused" | "triggered" | "filled" | "failed" | "canceled";
    attempts?: number;
    retry_cap?: number;
    cooldown_ms?: number;
    is_active: boolean;
    is_paused?: boolean;
    executing?: boolean;
    exec_nonce?: string;
    exec_started_at?: number;
    last_error?: string;
    last_signature?: string;
    createdAt: Date;
    updatedAt: Date;
}
export declare const SniperOrderModel: mongoose.Model<ISniperOrder, {}, {}, {}, mongoose.Document<unknown, {}, ISniperOrder, {}, {}> & ISniperOrder & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}, any>;
//# sourceMappingURL=sniper.order.model.d.ts.map