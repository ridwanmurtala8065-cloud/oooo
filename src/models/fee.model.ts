import mongoose, { Schema } from "mongoose";

export interface IFeeRecord {
  username: string;
  tx_signature: string;
  trade_notional: number; // in SOL
  fee_rate: number; // 0.009 or 0.0085
  total_fee: number;
  cashback: number;
  referral_reward: number; // only if user has referred_by
  platform_fee: number;
  trade_source: "BUY" | "SELL" | "DCA" | "LIMIT" | "COPY" | "SNIPER";
  side: "BUY" | "SELL";
  token_mint: string;
  token_symbol: string;
  price_at_execution: number;
  amount_tokens: number;
  referred_by?: string; // if user was referred
  createdAt: Date;
  updatedAt: Date;
}

const FeeRecordSchema = new Schema<IFeeRecord>(
  {
    username: { type: String, required: true, index: true },
    tx_signature: { type: String, required: true, unique: true },
    trade_notional: { type: Number, required: true },
    fee_rate: { type: Number, required: true },
    total_fee: { type: Number, required: true },
    cashback: { type: Number, required: true },
    referral_reward: { type: Number, default: 0 },
    platform_fee: { type: Number, required: true },
    trade_source: { type: String, enum: ["BUY", "SELL", "DCA", "LIMIT", "COPY", "SNIPER"], required: true },
    side: { type: String, enum: ["BUY", "SELL"], required: true },
    token_mint: { type: String, required: true },
    token_symbol: { type: String, default: "" },
    price_at_execution: { type: Number, required: true },
    amount_tokens: { type: Number, required: true },
    referred_by: { type: String, default: null },
  },
  { timestamps: true }
);

export const FeeRecordModel =
  (mongoose.models.FeeRecord as mongoose.Model<IFeeRecord>) ||
  mongoose.model<IFeeRecord>("FeeRecord", FeeRecordSchema);
