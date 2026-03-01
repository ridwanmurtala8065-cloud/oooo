/** @format */
import mongoose from "mongoose";
declare const _default: mongoose.Model<{
    username: string;
    chat_id: number;
    wallet_address: string;
    mint: string;
    sol_amount: number;
    spl_amount: number;
    creation_time: number;
    msg_id: number;
    parent_msgid: number;
    extra_key: string;
    extra_id?: number | null | undefined;
} & mongoose.DefaultTimestampProps, {}, {}, {}, mongoose.Document<unknown, {}, {
    username: string;
    chat_id: number;
    wallet_address: string;
    mint: string;
    sol_amount: number;
    spl_amount: number;
    creation_time: number;
    msg_id: number;
    parent_msgid: number;
    extra_key: string;
    extra_id?: number | null | undefined;
} & mongoose.DefaultTimestampProps, {}, {
    timestamps: true;
}> & {
    username: string;
    chat_id: number;
    wallet_address: string;
    mint: string;
    sol_amount: number;
    spl_amount: number;
    creation_time: number;
    msg_id: number;
    parent_msgid: number;
    extra_key: string;
    extra_id?: number | null | undefined;
} & mongoose.DefaultTimestampProps & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}, mongoose.Schema<any, mongoose.Model<any, any, any, any, any, any>, {}, {}, {}, {}, {
    timestamps: true;
}, {
    username: string;
    chat_id: number;
    wallet_address: string;
    mint: string;
    sol_amount: number;
    spl_amount: number;
    creation_time: number;
    msg_id: number;
    parent_msgid: number;
    extra_key: string;
    extra_id?: number | null | undefined;
} & mongoose.DefaultTimestampProps, mongoose.Document<unknown, {}, mongoose.FlatRecord<{
    username: string;
    chat_id: number;
    wallet_address: string;
    mint: string;
    sol_amount: number;
    spl_amount: number;
    creation_time: number;
    msg_id: number;
    parent_msgid: number;
    extra_key: string;
    extra_id?: number | null | undefined;
} & mongoose.DefaultTimestampProps>, {}, mongoose.MergeType<mongoose.DefaultSchemaOptions, {
    timestamps: true;
}>> & mongoose.FlatRecord<{
    username: string;
    chat_id: number;
    wallet_address: string;
    mint: string;
    sol_amount: number;
    spl_amount: number;
    creation_time: number;
    msg_id: number;
    parent_msgid: number;
    extra_key: string;
    extra_id?: number | null | undefined;
} & mongoose.DefaultTimestampProps> & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}>>;
export default _default;
//# sourceMappingURL=msglog.model.d.ts.map