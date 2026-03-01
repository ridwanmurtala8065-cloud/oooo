"use strict";
/** @format */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TradeTypeEnum = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const Schema = mongoose_1.default.Schema;
// Define enum values for trade_type
exports.TradeTypeEnum = {
    NONE: 0,
    BUY: 1,
    SELL: 2,
    SNIPE: 3,
};
// Trade Schema
const Trade = new Schema({
    username: {
        type: String,
        default: "",
        required: true,
    },
    mint: {
        type: String,
        default: "",
        required: true,
    },
    wallet_address: {
        type: String,
        default: "",
        required: true,
    },
    signature: {
        type: String,
        default: "",
        required: true,
    },
    trade_type: {
        type: Number,
        default: exports.TradeTypeEnum.NONE, // Default value set to NONE
        enum: Object.values(exports.TradeTypeEnum), // Allowed enum values
    },
    trade_source: {
        type: String,
        default: "", // e.g., "BUY", "SELL", "DCA", "SNIPER", "COPY", "LIMIT"
    },
    sol_amount: {
        type: Number,
        default: 0,
    },
    sol_price: {
        type: Number,
        default: 0,
    },
    spl_amount: {
        type: Number,
        default: 0,
    },
    spl_price: {
        type: Number,
        default: 0,
    },
    nonce: {
        type: Number,
        default: 0,
    },
    creation_time: {
        type: Number,
        default: 0,
    },
    retired: {
        type: Boolean,
        default: false,
    },
}, {
    timestamps: true, // This option adds createdAt and updatedAt fields
});
// Create compound index for username, wallet_address, and nonce
Trade.index({ signature: 1 }, { unique: true });
Trade.index({ mint: 1, wallet_address: 1, nonce: 1 }, { unique: true });
exports.default = mongoose_1.default.model("trade", Trade);
