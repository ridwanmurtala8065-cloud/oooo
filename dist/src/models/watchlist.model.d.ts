import mongoose, { Document } from "mongoose";
export interface Watchlist extends Document {
    username: string;
    mint: string;
    symbol?: string;
    price_alert?: number;
    mc_alert?: number;
    created_at: number;
}
declare const _default: mongoose.Model<Watchlist, {}, {}, {}, mongoose.Document<unknown, {}, Watchlist, {}, {}> & Watchlist & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=watchlist.model.d.ts.map