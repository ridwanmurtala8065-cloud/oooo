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
exports.SniperOrderModel = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const SniperOrderSchema = new mongoose_1.Schema({
    username: { type: String, required: true, index: true },
    token_mint: { type: String, required: true, index: true },
    type: { type: String, enum: ["INSTANT", "SMART", "MC", "GHOST"], default: "INSTANT" },
    trigger_type: { type: String, enum: ["price", "mc", "volume", "none"], default: "none" },
    trigger_value: { type: Number, default: 0 },
    amount_sol: { type: Number, required: true },
    max_position_sol: { type: Number, default: 0 },
    slippage_bps: { type: Number, default: 1000 },
    priority_mode: { type: String, enum: ["FAST", "TURBO", "ULTRA", "CUSTOM"], default: "FAST" },
    shield_enabled: { type: Boolean, default: true },
    mev_protect: { type: Boolean, default: true },
    confirm_trades: { type: Boolean, default: false },
    status: { type: String, enum: ["active", "paused", "triggered", "filled", "failed", "canceled"], default: "active", index: true },
    attempts: { type: Number, default: 0 },
    retry_cap: { type: Number, default: 3 },
    cooldown_ms: { type: Number, default: 5000 },
    is_active: { type: Boolean, default: true },
    is_paused: { type: Boolean, default: false },
    executing: { type: Boolean, default: false, index: true },
    exec_nonce: { type: String, default: "" },
    exec_started_at: { type: Number, default: 0 },
    last_error: { type: String, default: "" },
    last_signature: { type: String, default: "" },
}, { timestamps: true });
exports.SniperOrderModel = mongoose_1.default.models.SniperOrder || mongoose_1.default.model("SniperOrder", SniperOrderSchema);
