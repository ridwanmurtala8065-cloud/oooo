import mongoose, { Schema } from "mongoose";

export type DcaSide = "BUY" | "SELL";

export interface IDcaOrder {
  username: string;
  side: DcaSide;
  token_mint: string;

  // BUY
  amount_per_order_sol: number;
  total_budget_sol?: number;

  // SELL
  percent_per_slice?: number; // 0..100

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

const DcaOrderSchema = new Schema<IDcaOrder>(
  {
    username: { type: String, required: true, index: true },
    side: { type: String, enum: ["BUY","SELL"], default: "BUY", index: true },
    token_mint: { type: String, required: true, index: true },

    amount_per_order_sol: { type: Number, required: true },
    total_budget_sol: { type: Number, default: 0 },
    percent_per_slice: { type: Number, default: 25 },

    interval_min: { type: Number, required: true },
    max_orders: { type: Number, default: 0 },
    executed_orders: { type: Number, default: 0 },
    spent_so_far_sol: { type: Number, default: 0 },

    slippage_bps: { type: Number, default: 1000 },
    priority_mode: { type: String, enum: ["FAST","TURBO","ULTRA","CUSTOM"], default: "FAST" },
    shield_enabled: { type: Boolean, default: true },

    status: { type: String, enum: ["active","paused","completed","canceled","failed"], default: "active", index: true },
    consecutive_failures: { type: Number, default: 0 },

    is_active: { type: Boolean, default: true },
    is_paused: { type: Boolean, default: false },
    next_run_at: { type: Number, default: 0, index: true },
    last_run_at: { type: Number, default: 0 },
    runs: { type: Number, default: 0 },
    last_error: { type: String, default: "" },
    executing: { type: Boolean, default: false, index: true },
    exec_nonce: { type: String, default: "" },
    exec_started_at: { type: Number, default: 0 },
    last_signature: { type: String, default: "" },
  },
  { timestamps: true }
);

export const DcaOrderModel =
  (mongoose.models.DcaOrder as mongoose.Model<IDcaOrder>) ||
  mongoose.model<IDcaOrder>("DcaOrder", DcaOrderSchema);
