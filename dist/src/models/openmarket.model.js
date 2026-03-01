"use strict";
/** @format */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MarketSchema = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const Schema = mongoose_1.default.Schema;
exports.MarketSchema = new Schema({
    bids: {
        type: String,
        default: "",
    },
    asks: {
        type: String,
        default: "",
    },
    eventQueue: {
        type: String,
        default: "",
    },
});
// OpenMarket Schema
const OpenMarket = new Schema({
    mint: {
        type: String,
        default: "",
        required: true,
        unique: true,
    },
    market: {
        type: exports.MarketSchema,
        required: true,
    },
}, {
    timestamps: true, // This option adds createdAt and updatedAt fields
});
exports.default = mongoose_1.default.model("openmarket", OpenMarket);
