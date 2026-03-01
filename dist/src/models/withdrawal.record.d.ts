import mongoose from "mongoose";
export interface IWithdrawalRecord {
    username: string;
    amount_sol: number;
    tx_signature: string;
    withdrawal_type: "CASHBACK" | "REFERRAL" | "BOTH";
    from_wallet: string;
    to_wallet: string;
    status: "SUCCESS" | "PENDING" | "FAILED";
    failure_reason?: string;
    createdAt: Date;
    updatedAt: Date;
}
export declare const WithdrawalRecordModel: mongoose.Model<IWithdrawalRecord, {}, {}, {}, mongoose.Document<unknown, {}, IWithdrawalRecord, {}, {}> & IWithdrawalRecord & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}, any>;
//# sourceMappingURL=withdrawal.record.d.ts.map