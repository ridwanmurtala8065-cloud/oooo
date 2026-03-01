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
exports.TradeRecorder = void 0;
const trade_model_1 = __importStar(require("../models/trade.model"));
const stats_aggregator_1 = require("./stats.aggregator");
const trade_updates_1 = require("./trade.updates");
const idempotency_validator_1 = require("./idempotency.validator");
const error_instrumentation_1 = require("./error.instrumentation");
// Creates a trade record exactly once per signature, then updates user stats.
// Best-effort: never throws outward.
exports.TradeRecorder = {
    record: async (trade) => {
        try {
            if (!trade?.signature)
                return;
            // Idempotency check: verify signature hasn't been seen before
            const idempotencyCheck = await idempotency_validator_1.IdempotencyValidator.checkSignature(trade.signature);
            if (idempotencyCheck.isDuplicate) {
                error_instrumentation_1.ErrorInstrumentation.logError({
                    severity: "WARNING",
                    source: "trade.recorder",
                    action: "RECORD_TRADE",
                    errorCode: "DUPLICATE_SIGNATURE",
                    message: `Duplicate trade signature detected: ${trade.signature}`,
                    context: { existingTradeId: idempotencyCheck.existingTradeId },
                });
                return; // Skip duplicate
            }
            // Double-check in database (idempotency safety)
            const exists = await trade_model_1.default.findOne({ signature: trade.signature }).lean();
            if (exists) {
                error_instrumentation_1.ErrorInstrumentation.logError({
                    severity: "WARNING",
                    source: "trade.recorder",
                    action: "RECORD_TRADE",
                    errorCode: "DUPLICATE_DB",
                    message: `Trade already in database: ${trade.signature}`,
                });
                return;
            }
            const doc = await trade_model_1.default.create(trade);
            idempotency_validator_1.IdempotencyValidator.registerSignature(trade.signature, String(doc._id));
            try {
                // update user stats (volume, trades, cached ROI)
                await stats_aggregator_1.StatsAggregator.recordTrade(doc);
            }
            catch { }
            try {
                // call central trade updates hook (idempotent by tx signature)
                await trade_updates_1.TradeUpdates.onTradeExecuted({
                    username: doc.username,
                    tx_signature: doc.signature,
                    notional: Number(doc.sol_amount || 0), // in SOL
                    trade_source: doc.trade_source || (doc.trade_type === trade_model_1.TradeTypeEnum.SNIPE ? "SNIPER" : doc.trade_type === trade_model_1.TradeTypeEnum.BUY ? "BUY" : doc.trade_type === trade_model_1.TradeTypeEnum.SELL ? "SELL" : "UNKNOWN"),
                    side: doc.trade_type === trade_model_1.TradeTypeEnum.SELL ? "SELL" : "BUY",
                    token_mint: doc.mint,
                    token_symbol: doc.spl_symbol || "",
                    price: Number(doc.sol_price || 0),
                    amount_tokens: Number(doc.spl_amount || 0),
                });
            }
            catch (e) {
                // non-fatal
            }
            return doc;
        }
        catch (e) {
            error_instrumentation_1.ErrorInstrumentation.logError({
                severity: "ERROR",
                source: "trade.recorder",
                action: "RECORD_TRADE",
                errorCode: "RECORD_FAILED",
                message: `Failed to record trade: ${String(e?.message || e)}`,
                error: e,
            });
        }
    },
    TradeTypeEnum: trade_model_1.TradeTypeEnum,
};
