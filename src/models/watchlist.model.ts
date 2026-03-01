import mongoose, { Schema, Document } from "mongoose";

export interface Watchlist extends Document {
  username: string;
  mint: string;
  symbol?: string;
  price_alert?: number;
  mc_alert?: number;
  created_at: number;
}

const WatchlistSchema = new Schema<Watchlist>({
  username: { type: String, required: true, index: true },
  mint: { type: String, required: true },
  symbol: { type: String },
  price_alert: { type: Number, default: 0 },
  mc_alert: { type: Number, default: 0 },
  created_at: { type: Number, default: () => Date.now() },
});

export default mongoose.model<Watchlist>("Watchlist", WatchlistSchema);