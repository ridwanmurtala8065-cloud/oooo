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
exports.CopyTradeModel = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const CopyTradeSchema = new mongoose_1.Schema({
    username: { type: String, required: true, index: true },
    target_wallet: { type: String, required: true, index: true },
    wallet_name: { type: String, default: "" },
    is_active: { type: Boolean, default: true },
    is_paused: { type: Boolean, default: false },
    status: { type: String, enum: ["active", "paused", "removed"], default: "active" },
    copy_mode: { type: String, enum: ["FIXED", "PROPORTIONAL"], default: "FIXED" },
    copy_amount_sol: { type: Number, default: 0.5 },
    copy_percent: { type: Number, default: 100 },
    default_copy_amount_sol: { type: Number, default: 0.5 }, // legacy
    max_position_sol: { type: Number, default: 5 },
    max_open_positions: { type: Number, default: 5 },
    auto_sell_on_close: { type: Boolean, default: false },
    last_seen_signature: { type: String, default: "" },
    last_execution: { type: Date, default: null },
    active_copies_count: { type: Number, default: 0 },
}, { timestamps: true });
exports.CopyTradeModel = mongoose_1.default.models.CopyTrade ||
    mongoose_1.default.model("CopyTrade", CopyTradeSchema);
