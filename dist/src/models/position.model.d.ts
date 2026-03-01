/** @format */
import mongoose from "mongoose";
declare const _default: mongoose.Model<{
    wallet_address: string;
    mint: string;
    sol_amount: number;
    creation_time: number;
    volume: number;
    received_sol_amount: number;
    amount: number;
} & mongoose.DefaultTimestampProps, {}, {}, {}, mongoose.Document<unknown, {}, {
    wallet_address: string;
    mint: string;
    sol_amount: number;
    creation_time: number;
    volume: number;
    received_sol_amount: number;
    amount: number;
} & mongoose.DefaultTimestampProps, {}, {
    timestamps: true;
}> & {
    wallet_address: string;
    mint: string;
    sol_amount: number;
    creation_time: number;
    volume: number;
    received_sol_amount: number;
    amount: number;
} & mongoose.DefaultTimestampProps & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}, mongoose.Schema<any, mongoose.Model<any, any, any, any, any, any>, {}, {}, {}, {}, {
    timestamps: true;
}, {
    wallet_address: string;
    mint: string;
    sol_amount: number;
    creation_time: number;
    volume: number;
    received_sol_amount: number;
    amount: number;
} & mongoose.DefaultTimestampProps, mongoose.Document<unknown, {}, mongoose.FlatRecord<{
    wallet_address: string;
    mint: string;
    sol_amount: number;
    creation_time: number;
    volume: number;
    received_sol_amount: number;
    amount: number;
} & mongoose.DefaultTimestampProps>, {}, mongoose.MergeType<mongoose.DefaultSchemaOptions, {
    timestamps: true;
}>> & mongoose.FlatRecord<{
    wallet_address: string;
    mint: string;
    sol_amount: number;
    creation_time: number;
    volume: number;
    received_sol_amount: number;
    amount: number;
} & mongoose.DefaultTimestampProps> & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}>>;
export default _default;
//# sourceMappingURL=position.model.d.ts.map