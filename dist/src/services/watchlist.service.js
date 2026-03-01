"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WatchlistService = void 0;
const watchlist_model_1 = __importDefault(require("../models/watchlist.model"));
exports.WatchlistService = {
    async add(username, mint) {
        return await watchlist_model_1.default.updateOne({ username, mint }, { $setOnInsert: { username, mint } }, { upsert: true });
    },
    async remove(username, mint) {
        return await watchlist_model_1.default.deleteOne({ username, mint });
    },
    async get(username) {
        return await watchlist_model_1.default.find({ username }).lean();
    },
    async setPriceAlert(username, mint, price) {
        return await watchlist_model_1.default.updateOne({ username, mint }, { $set: { price_alert: price } });
    },
    async setMcAlert(username, mint, mc) {
        return await watchlist_model_1.default.updateOne({ username, mint }, { $set: { mc_alert: mc } });
    },
};
