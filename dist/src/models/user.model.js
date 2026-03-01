"use strict";
/** @format */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const Schema = mongoose_1.default.Schema;
// Wallet Subschema
// const WalletSchema = new Schema({
//   private_key: {
//     type: String,
//     default: "",
//     required: true,
////   },
//   wallet_address: {
//     type: String,
//     default: "",
//     required: true,
////   },
//   nonce: {
//     type: Number,
//     default: 0,
//   },
// });
// Basic Schema
const User = new Schema({
    // chat id
    chat_id: {
        type: String,
        default: "",
        required: true,
    },
    first_name: {
        type: String,
        default: "",
        required: true,
    },
    last_name: {
        type: String,
        default: "",
    },
    username: {
        type: String,
        default: "",
        required: true,
    },
    // wallets: [WalletSchema], // Array of WalletSchema objects
    private_key: {
        type: String,
        default: "",
        required: true,
    },
    wallet_address: {
        type: String,
        default: "",
        required: true,
        unique: true,
    },
    preset_setting: {
        type: Array,
        default: [0.01, 1, 5, 10],
    },
    nonce: {
        type: Number,
        default: 0,
    },
    retired: {
        type: Boolean,
        default: false,
    },
    is_vip: {
        type: Boolean,
        default: false,
    },
    referrer_code: {
        type: String,
        default: "",
    },
    referrer_wallet: {
        type: String,
        default: "",
    },
    referral_code: {
        type: String,
        default: "",
    },
    referred_by_code: {
        type: String,
        default: "",
    },
    referral_date: {
        type: String,
        default: "",
    },
    schedule: {
        type: String,
        default: "60",
    },
    burn_fee: {
        type: Boolean,
        default: false,
    },
    auto_buy: {
        type: Boolean,
        default: false,
    },
    auto_buy_amount: {
        type: String,
        default: "0.1",
    },
    auto_sell_amount: {
        type: String,
        default: "30",
    },
    // Custom amounts for manual trading (outside presets)
    custom_buy_amount: {
        type: String,
        default: "0",
    },
    custom_sell_percent: {
        type: String,
        default: "100",
    },
    // ===== Stats (for Leaderboards) =====
    total_trades: {
        type: Number,
        default: 0,
    },
    total_volume_usd: {
        type: Number,
        default: 0,
    },
    total_buy_usd: {
        type: Number,
        default: 0,
    },
    total_sell_usd: {
        type: Number,
        default: 0,
    },
    cached_roi_pct: {
        type: Number,
        default: 0,
    },
    referral_count: {
        type: Number,
        default: 0,
    },
    referral_txns: {
        type: Number,
        default: 0,
    },
    referral_earnings_sol: {
        type: Number,
        default: 0,
    },
    cashback_earnings_sol: {
        type: Number,
        default: 0,
    },
    last_trade_at: {
        type: Number,
        default: 0,
    },
    // Fee type preferences
    prefer_jito_bundle: {
        type: Boolean,
        default: true, // Use Jito for MEV protection
    },
    priority_fee_type: {
        type: String,
        enum: ["LOW", "MEDIUM", "HIGH", "AUTO"],
        default: "AUTO", // AUTO will use RPC recommended fees
    },
}, {
    timestamps: true, // This option adds createdAt and updatedAt fields
});
// Create compound index for username, wallet_address, and nonce
User.index({ username: 1, wallet_address: 1, nonce: 1 }, { unique: true });
exports.default = mongoose_1.default.model("user", User);
