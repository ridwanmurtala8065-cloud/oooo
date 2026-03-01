import mongoose, { Schema } from "mongoose";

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

const SniperOrderSchema = new Schema<ISniperOrder>(
  {
    username: { type: String, required: true, index: true },
    token_mint: { type: String, required: true, index: true },
    type: { type: String, enum: ["INSTANT", "SMART", "MC", "GHOST"], default: "INSTANT" },
    trigger_type: { type: String, enum: ["price", "mc", "volume", "none"], default: "none" },
    trigger_value: { type: Number, default: 0 },
    amount_sol: { type: Number, required: true },
    max_position_sol: { type: Number, default: 0 },
    slippage_bps: { type: Number, default: 1000 },
    priority_mode: { type: String, enum: ["FAST", "TURBO", "ULTRA", "CUSTOM"], default: "FAST" },
    shield_enabled: { type: Boolean, default: true },
    mev_protect: { type: Boolean, default: true },
    confirm_trades: { type: Boolean, default: false },

    status: { type: String, enum: ["active", "paused", "triggered", "filled", "failed", "canceled"], default: "active", index: true },
    attempts: { type: Number, default: 0 },
    retry_cap: { type: Number, default: 3 },
    cooldown_ms: { type: Number, default: 5000 },

    is_active: { type: Boolean, default: true },
    is_paused: { type: Boolean, default: false },
    executing: { type: Boolean, default: false, index: true },
    exec_nonce: { type: String, default: "" },
    exec_started_at: { type: Number, default: 0 },
    last_error: { type: String, default: "" },
    last_signature: { type: String, default: "" },
  },
  { timestamps: true }
);

export const SniperOrderModel = (mongoose.models.SniperOrder as mongoose.Model<ISniperOrder>) || mongoose.model<ISniperOrder>("SniperOrder", SniperOrderSchema);
