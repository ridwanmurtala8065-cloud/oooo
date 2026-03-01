import mongoose, { Schema } from "mongoose";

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
  default_copy_amount_sol?: number; // legacy
  max_position_sol?: number;
  max_open_positions?: number;
  auto_sell_on_close?: boolean;
  last_seen_signature?: string;
  last_execution?: Date;
  active_copies_count?: number;
  createdAt: Date;
  updatedAt: Date;
}

const CopyTradeSchema = new Schema<ICopyTrade>(
  {
    username: { type: String, required: true, index: true },
    target_wallet: { type: String, required: true, index: true },
    wallet_name: { type: String, default: "" },
    is_active: { type: Boolean, default: true },
    is_paused: { type: Boolean, default: false },
    status: { type: String, enum: ["active", "paused", "removed"], default: "active" },
    copy_mode: { type: String, enum: ["FIXED", "PROPORTIONAL"], default: "FIXED" },
    copy_amount_sol: { type: Number, default: 0.5 },
    copy_percent: { type: Number, default: 100 },
    default_copy_amount_sol: { type: Number, default: 0.5 }, // legacy
    max_position_sol: { type: Number, default: 5 },
    max_open_positions: { type: Number, default: 5 },
    auto_sell_on_close: { type: Boolean, default: false },
    last_seen_signature: { type: String, default: "" },
    last_execution: { type: Date, default: null },
    active_copies_count: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const CopyTradeModel =
  (mongoose.models.CopyTrade as mongoose.Model<ICopyTrade>) ||
  mongoose.model<ICopyTrade>("CopyTrade", CopyTradeSchema);
