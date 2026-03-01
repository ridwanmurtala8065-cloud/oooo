export declare const DcaService: {
    listActive(username: string): Promise<(import("mongoose").FlattenMaps<{
        username: string;
        side: import("../models/dca.order.model").DcaSide;
        token_mint: string;
        amount_per_order_sol: number;
        total_budget_sol?: number | undefined;
        percent_per_slice?: number | undefined;
        interval_min: number;
        max_orders?: number | undefined;
        executed_orders?: number | undefined;
        spent_so_far_sol?: number | undefined;
        slippage_bps?: number | undefined;
        priority_mode?: "FAST" | "TURBO" | "ULTRA" | "CUSTOM" | undefined;
        shield_enabled?: boolean | undefined;
        status?: "active" | "paused" | "completed" | "canceled" | "failed" | undefined;
        consecutive_failures?: number | undefined;
        is_active: boolean;
        is_paused?: boolean | undefined;
        next_run_at?: number | undefined;
        last_run_at?: number | undefined;
        runs?: number | undefined;
        last_error?: string | undefined;
        executing?: boolean | undefined;
        exec_nonce?: string | undefined;
        exec_started_at?: number | undefined;
        last_signature?: string | undefined;
        createdAt: Date;
        updatedAt: Date;
    }> & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    })[]>;
    createOrder(username: string, cfg: any): Promise<import("mongoose").Document<unknown, {}, import("../models/dca.order.model").IDcaOrder, {}, {}> & import("../models/dca.order.model").IDcaOrder & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }>;
    cancelOrder(username: string, id: string): Promise<import("mongoose").UpdateWriteOpResult>;
    workerOnce(): Promise<void>;
};
export default DcaService;
//# sourceMappingURL=dca.service.d.ts.map