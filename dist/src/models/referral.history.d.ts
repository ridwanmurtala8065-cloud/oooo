/** @format */
import mongoose from "mongoose";
declare const _default: mongoose.Model<{
    username: string;
    amount: number;
    uniquecode: string;
    referrer_address: string;
} & mongoose.DefaultTimestampProps, {}, {}, {}, mongoose.Document<unknown, {}, {
    username: string;
    amount: number;
    uniquecode: string;
    referrer_address: string;
} & mongoose.DefaultTimestampProps, {}, {
    timestamps: true;
}> & {
    username: string;
    amount: number;
    uniquecode: string;
    referrer_address: string;
} & mongoose.DefaultTimestampProps & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}, mongoose.Schema<any, mongoose.Model<any, any, any, any, any, any>, {}, {}, {}, {}, {
    timestamps: true;
}, {
    username: string;
    amount: number;
    uniquecode: string;
    referrer_address: string;
} & mongoose.DefaultTimestampProps, mongoose.Document<unknown, {}, mongoose.FlatRecord<{
    username: string;
    amount: number;
    uniquecode: string;
    referrer_address: string;
} & mongoose.DefaultTimestampProps>, {}, mongoose.MergeType<mongoose.DefaultSchemaOptions, {
    timestamps: true;
}>> & mongoose.FlatRecord<{
    username: string;
    amount: number;
    uniquecode: string;
    referrer_address: string;
} & mongoose.DefaultTimestampProps> & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}>>;
export default _default;
//# sourceMappingURL=referral.history.d.ts.map