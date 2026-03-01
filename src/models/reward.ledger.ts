import mongoose, { Schema } from "mongoose";

export interface IRewardLedger {
  username: string;
  reward_type: "CASHBACK" | "REFERRAL";
  amount: number; // in SOL
  source_tx: string; // tx_signature from fee record
  from_user?: string; // for referral: who referred this user
  to_user?: string; // for referral: who this user referred
  status: "PENDING" | "AVAILABLE" | "WITHDRAWN";
  withdrawal_tx?: string; // tx hash when withdrawn
  withdrawn_at?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const RewardLedgerSchema = new Schema<IRewardLedger>(
  {
    username: { type: String, required: true, index: true },
    reward_type: { type: String, enum: ["CASHBACK", "REFERRAL"], required: true },
    amount: { type: Number, required: true },
    source_tx: { type: String, required: true },
    from_user: { type: String, default: null },
    to_user: { type: String, default: null },
    status: { type: String, enum: ["PENDING", "AVAILABLE", "WITHDRAWN"], default: "AVAILABLE" },
    withdrawal_tx: { type: String, default: null },
    withdrawn_at: { type: Date, default: null },
  },
  { timestamps: true }
);

export const RewardLedgerModel =
  (mongoose.models.RewardLedger as mongoose.Model<IRewardLedger>) ||
  mongoose.model<IRewardLedger>("RewardLedger", RewardLedgerSchema);
