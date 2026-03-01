"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.FeeRecordModel = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const FeeRecordSchema = new mongoose_1.Schema({
    username: { type: String, required: true, index: true },
    tx_signature: { type: String, required: true, unique: true },
    trade_notional: { type: Number, required: true },
    fee_rate: { type: Number, required: true },
    total_fee: { type: Number, required: true },
    cashback: { type: Number, required: true },
    referral_reward: { type: Number, default: 0 },
    platform_fee: { type: Number, required: true },
    trade_source: { type: String, enum: ["BUY", "SELL", "DCA", "LIMIT", "COPY", "SNIPER"], required: true },
    side: { type: String, enum: ["BUY", "SELL"], required: true },
    token_mint: { type: String, required: true },
    token_symbol: { type: String, default: "" },
    price_at_execution: { type: Number, required: true },
    amount_tokens: { type: Number, required: true },
    referred_by: { type: String, default: null },
}, { timestamps: true });
exports.FeeRecordModel = mongoose_1.default.models.FeeRecord ||
    mongoose_1.default.model("FeeRecord", FeeRecordSchema);
