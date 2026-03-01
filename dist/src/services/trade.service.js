"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TradeService = void 0;
const stats_aggregator_1 = require("./stats.aggregator");
const index_1 = require("../models/index");
const redis_1 = __importDefault(require("./redis"));
exports.TradeService = {
    create: async (props) => {
        try {
            const doc = await index_1.TradeSchema.create(props);
            // Auto-update user stats for leaderboards (best-effort)
            await stats_aggregator_1.StatsAggregator.recordTrade(doc);
            return doc;
        }
        catch (err) {
            console.log(err);
            throw new Error(err.message);
        }
    },
    findById: async (props) => {
        try {
            const { id } = props;
            const result = await index_1.TradeSchema.findById(id);
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    findOne: async (props) => {
        try {
            const filter = props;
            const result = await index_1.TradeSchema.findOne(filter);
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    findLastOne: async (props) => {
        try {
            const filter = props;
            const result = await index_1.TradeSchema.findOne(filter).sort({ updatedAt: -1 });
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    find: async (props) => {
        const filter = props;
        try {
            const result = await index_1.TradeSchema.find(filter);
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    updateOne: async (props) => {
        const { id } = props;
        try {
            const result = await index_1.TradeSchema.findByIdAndUpdate(id, props);
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    deleteOne: async (props) => {
        try {
            const result = await index_1.TradeSchema.findOneAndDelete({ props });
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    // get mint
    getCustomTradeInfo: async (username, message_id) => {
        const key = `${username}${message_id}_trade`;
        const data = await redis_1.default.get(key);
        return data;
    },
    storeCustomTradeInfo: async (mint, username, message_id) => {
        const key = `${username}${message_id}_trade`;
        await redis_1.default.set(key, mint);
        // we remove it for performance
        await redis_1.default.expire(key, 24 * 60 * 60);
    },
    getMintDecimal: async (mint) => {
        const key = `${mint}_decimal`;
        const data = await redis_1.default.get(key);
        if (data)
            return parseInt(data);
        return data;
    },
    setMintDecimal: async (mint, decimal) => {
        const key = `${mint}_decimal`;
        await redis_1.default.set(key, decimal);
    }
};
