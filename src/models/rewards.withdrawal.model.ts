import mongoose, { Schema, Document } from "mongoose";

export interface RewardsWithdrawal extends Document {
  username: string;
  wallet_address: string;
  amount_sol: number;
  signature?: string;
  status: "PENDING" | "SUCCESS" | "FAILED";
  created_at: number;
  error?: string;
}

const RewardsWithdrawalSchema = new Schema<RewardsWithdrawal>({
  username: { type: String, required: true, index: true },
  wallet_address: { type: String, required: true },
  amount_sol: { type: Number, required: true },
  signature: { type: String },
  status: { type: String, default: "PENDING" },
  error: { type: String },
  created_at: { type: Number, default: () => Date.now() },
});

export default mongoose.model<RewardsWithdrawal>("RewardsWithdrawal", RewardsWithdrawalSchema);