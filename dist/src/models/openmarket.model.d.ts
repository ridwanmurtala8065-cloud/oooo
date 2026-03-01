/** @format */
import mongoose from "mongoose";
export declare const MarketSchema: mongoose.Schema<any, mongoose.Model<any, any, any, any, any, any>, {}, {}, {}, {}, mongoose.DefaultSchemaOptions, {
    bids: string;
    asks: string;
    eventQueue: string;
}, mongoose.Document<unknown, {}, mongoose.FlatRecord<{
    bids: string;
    asks: string;
    eventQueue: string;
}>, {}, mongoose.DefaultSchemaOptions> & mongoose.FlatRecord<{
    bids: string;
    asks: string;
    eventQueue: string;
}> & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}>;
declare const _default: mongoose.Model<{
    mint: string;
    market: {
        bids: string;
        asks: string;
        eventQueue: string;
    };
} & mongoose.DefaultTimestampProps, {}, {}, {}, mongoose.Document<unknown, {}, {
    mint: string;
    market: {
        bids: string;
        asks: string;
        eventQueue: string;
    };
} & mongoose.DefaultTimestampProps, {}, {
    timestamps: true;
}> & {
    mint: string;
    market: {
        bids: string;
        asks: string;
        eventQueue: string;
    };
} & mongoose.DefaultTimestampProps & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}, mongoose.Schema<any, mongoose.Model<any, any, any, any, any, any>, {}, {}, {}, {}, {
    timestamps: true;
}, {
    mint: string;
    market: {
        bids: string;
        asks: string;
        eventQueue: string;
    };
} & mongoose.DefaultTimestampProps, mongoose.Document<unknown, {}, mongoose.FlatRecord<{
    mint: string;
    market: {
        bids: string;
        asks: string;
        eventQueue: string;
    };
} & mongoose.DefaultTimestampProps>, {}, mongoose.MergeType<mongoose.DefaultSchemaOptions, {
    timestamps: true;
}>> & mongoose.FlatRecord<{
    mint: string;
    market: {
        bids: string;
        asks: string;
        eventQueue: string;
    };
} & mongoose.DefaultTimestampProps> & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}>>;
export default _default;
//# sourceMappingURL=openmarket.model.d.ts.map