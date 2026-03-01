import mongoose, { Document } from "mongoose";
export interface RewardsWithdrawal extends Document {
    username: string;
    wallet_address: string;
    amount_sol: number;
    signature?: string;
    status: "PENDING" | "SUCCESS" | "FAILED";
    created_at: number;
    error?: string;
}
declare const _default: mongoose.Model<RewardsWithdrawal, {}, {}, {}, mongoose.Document<unknown, {}, RewardsWithdrawal, {}, {}> & RewardsWithdrawal & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=rewards.withdrawal.model.d.ts.map