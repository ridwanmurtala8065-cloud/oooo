import mongoose, { Schema } from "mongoose";

export type LimitSide = "BUY" | "SELL";

export type LimitTriggerType = "PRICE" | "MCAP";

export interface ILimitOrder {
  username: string;
  side: LimitSide;
  token_mint: string;
  // BUY fields
  amount_sol?: number;
  // SELL fields
  sell_percent?: number; // 0..100

  trigger_type: LimitTriggerType;
  trigger_value: number; // price USD or market cap USD based on trigger_type
  status: "active" | "paused" | "filled" | "canceled" | "failed";
  is_active: boolean;
  is_paused?: boolean;

  slippage_bps?: number;
  priority_mode?: "FAST" | "TURBO" | "ULTRA" | "CUSTOM";
  shield_enabled?: boolean;

  retry_count?: number;
  fail_count?: number;
  last_error?: string;

  // execution lock / idempotency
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

const LimitOrderSchema = new Schema<ILimitOrder>(
  {
    username: { type: String, required: true, index: true },
    side: { type: String, enum: ["BUY", "SELL"], required: true, index: true },
    token_mint: { type: String, required: true, index: true },

    amount_sol: { type: Number, default: 0 },
    sell_percent: { type: Number, default: 100 },

    trigger_type: { type: String, enum: ["PRICE", "MCAP"], default: "PRICE", index: true },
    trigger_value: { type: Number, required: true, index: true },

    status: { type: String, enum: ["active","paused","filled","canceled","failed"], default: "active", index: true },
    is_active: { type: Boolean, default: true },
    is_paused: { type: Boolean, default: false },

    slippage_bps: { type: Number, default: 1000 },
    priority_mode: { type: String, enum: ["FAST","TURBO","ULTRA","CUSTOM"], default: "FAST" },
    shield_enabled: { type: Boolean, default: true },

    retry_count: { type: Number, default: 0 },
    fail_count: { type: Number, default: 0 },
    last_error: { type: String, default: "" },

    executing: { type: Boolean, default: false, index: true },
    exec_nonce: { type: String, default: "" },
    exec_started_at: { type: Number, default: 0 },
    last_exec_nonce: { type: String, default: "" },
    last_exec_at: { type: Number, default: 0 },
    last_signature: { type: String, default: "" },

    next_check_at: { type: Number, default: 0, index: true },
    last_run_at: { type: Number, default: 0 },
    runs: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const LimitOrderModel =
  (mongoose.models.LimitOrder as mongoose.Model<ILimitOrder>) ||
  mongoose.model<ILimitOrder>("LimitOrder", LimitOrderSchema);