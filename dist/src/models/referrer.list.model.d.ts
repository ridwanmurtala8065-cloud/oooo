/** @format */
import mongoose from "mongoose";
declare const _default: mongoose.Model<{
    chatId: string;
    messageId: string;
    referrer: string;
    channelName: string;
} & mongoose.DefaultTimestampProps, {}, {}, {}, mongoose.Document<unknown, {}, {
    chatId: string;
    messageId: string;
    referrer: string;
    channelName: string;
} & mongoose.DefaultTimestampProps, {}, {
    timestamps: true;
}> & {
    chatId: string;
    messageId: string;
    referrer: string;
    channelName: string;
} & mongoose.DefaultTimestampProps & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}, mongoose.Schema<any, mongoose.Model<any, any, any, any, any, any>, {}, {}, {}, {}, {
    timestamps: true;
}, {
    chatId: string;
    messageId: string;
    referrer: string;
    channelName: string;
} & mongoose.DefaultTimestampProps, mongoose.Document<unknown, {}, mongoose.FlatRecord<{
    chatId: string;
    messageId: string;
    referrer: string;
    channelName: string;
} & mongoose.DefaultTimestampProps>, {}, mongoose.MergeType<mongoose.DefaultSchemaOptions, {
    timestamps: true;
}>> & mongoose.FlatRecord<{
    chatId: string;
    messageId: string;
    referrer: string;
    channelName: string;
} & mongoose.DefaultTimestampProps> & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}>>;
export default _default;
//# sourceMappingURL=referrer.list.model.d.ts.map