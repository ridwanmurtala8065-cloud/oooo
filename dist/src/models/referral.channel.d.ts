/** @format */
import mongoose from "mongoose";
declare const _default: mongoose.Model<{
    chat_id: string;
    referral_code: string;
    channel_name: string;
    creator: string;
} & mongoose.DefaultTimestampProps, {}, {}, {}, mongoose.Document<unknown, {}, {
    chat_id: string;
    referral_code: string;
    channel_name: string;
    creator: string;
} & mongoose.DefaultTimestampProps, {}, {
    timestamps: true;
}> & {
    chat_id: string;
    referral_code: string;
    channel_name: string;
    creator: string;
} & mongoose.DefaultTimestampProps & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}, mongoose.Schema<any, mongoose.Model<any, any, any, any, any, any>, {}, {}, {}, {}, {
    timestamps: true;
}, {
    chat_id: string;
    referral_code: string;
    channel_name: string;
    creator: string;
} & mongoose.DefaultTimestampProps, mongoose.Document<unknown, {}, mongoose.FlatRecord<{
    chat_id: string;
    referral_code: string;
    channel_name: string;
    creator: string;
} & mongoose.DefaultTimestampProps>, {}, mongoose.MergeType<mongoose.DefaultSchemaOptions, {
    timestamps: true;
}>> & mongoose.FlatRecord<{
    chat_id: string;
    referral_code: string;
    channel_name: string;
    creator: string;
} & mongoose.DefaultTimestampProps> & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}>>;
export default _default;
//# sourceMappingURL=referral.channel.d.ts.map