import mongoose, { Schema } from "mongoose";

export interface IWithdrawalRecord {
  username: string;
  amount_sol: number;
  tx_signature: string;
  withdrawal_type: "CASHBACK" | "REFERRAL" | "BOTH";
  from_wallet: string; // platform wallet
  to_wallet: string; // user wallet
  status: "SUCCESS" | "PENDING" | "FAILED";
  failure_reason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const WithdrawalRecordSchema = new Schema<IWithdrawalRecord>(
  {
    username: { type: String, required: true, index: true },
    amount_sol: { type: Number, required: true },
    tx_signature: { type: String, unique: true, sparse: true },
    withdrawal_type: { type: String, enum: ["CASHBACK", "REFERRAL", "BOTH"], required: true },
    from_wallet: { type: String, required: true },
    to_wallet: { type: String, required: true },
    status: { type: String, enum: ["SUCCESS", "PENDING", "FAILED"], default: "PENDING" },
    failure_reason: { type: String, default: null },
  },
  { timestamps: true }
);

export const WithdrawalRecordModel =
  (mongoose.models.WithdrawalRecord as mongoose.Model<IWithdrawalRecord>) ||
  mongoose.model<IWithdrawalRecord>("WithdrawalRecord", WithdrawalRecordSchema);
