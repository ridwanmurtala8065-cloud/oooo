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
exports.DcaOrderModel = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const DcaOrderSchema = new mongoose_1.Schema({
    username: { type: String, required: true, index: true },
    side: { type: String, enum: ["BUY", "SELL"], default: "BUY", index: true },
    token_mint: { type: String, required: true, index: true },
    amount_per_order_sol: { type: Number, required: true },
    total_budget_sol: { type: Number, default: 0 },
    percent_per_slice: { type: Number, default: 25 },
    interval_min: { type: Number, required: true },
    max_orders: { type: Number, default: 0 },
    executed_orders: { type: Number, default: 0 },
    spent_so_far_sol: { type: Number, default: 0 },
    slippage_bps: { type: Number, default: 1000 },
    priority_mode: { type: String, enum: ["FAST", "TURBO", "ULTRA", "CUSTOM"], default: "FAST" },
    shield_enabled: { type: Boolean, default: true },
    status: { type: String, enum: ["active", "paused", "completed", "canceled", "failed"], default: "active", index: true },
    consecutive_failures: { type: Number, default: 0 },
    is_active: { type: Boolean, default: true },
    is_paused: { type: Boolean, default: false },
    next_run_at: { type: Number, default: 0, index: true },
    last_run_at: { type: Number, default: 0 },
    runs: { type: Number, default: 0 },
    last_error: { type: String, default: "" },
    executing: { type: Boolean, default: false, index: true },
    exec_nonce: { type: String, default: "" },
    exec_started_at: { type: Number, default: 0 },
    last_signature: { type: String, default: "" },
}, { timestamps: true });
exports.DcaOrderModel = mongoose_1.default.models.DcaOrder ||
    mongoose_1.default.model("DcaOrder", DcaOrderSchema);
