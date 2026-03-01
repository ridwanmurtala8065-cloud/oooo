import WatchlistModel from "../models/watchlist.model";

export const WatchlistService = {
  async add(username: string, mint: string) {
    return await WatchlistModel.updateOne(
      { username, mint },
      { $setOnInsert: { username, mint } },
      { upsert: true }
    );
  },

  async remove(username: string, mint: string) {
    return await WatchlistModel.deleteOne({ username, mint });
  },

  async get(username: string) {
    return await WatchlistModel.find({ username }).lean();
  },

  async setPriceAlert(username: string, mint: string, price: number) {
    return await WatchlistModel.updateOne({ username, mint }, { $set: { price_alert: price } });
  },

  async setMcAlert(username: string, mint: string, mc: number) {
    return await WatchlistModel.updateOne({ username, mint }, { $set: { mc_alert: mc } });
  },
};