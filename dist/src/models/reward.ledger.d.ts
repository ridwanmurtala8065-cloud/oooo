import mongoose from "mongoose";
export interface IRewardLedger {
    username: string;
    reward_type: "CASHBACK" | "REFERRAL";
    amount: number;
    source_tx: string;
    from_user?: string;
    to_user?: string;
    status: "PENDING" | "AVAILABLE" | "WITHDRAWN";
    withdrawal_tx?: string;
    withdrawn_at?: Date;
    createdAt: Date;
    updatedAt: Date;
}
export declare const RewardLedgerModel: mongoose.Model<IRewardLedger, {}, {}, {}, mongoose.Document<unknown, {}, IRewardLedger, {}, {}> & IRewardLedger & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}, any>;
//# sourceMappingURL=reward.ledger.d.ts.map