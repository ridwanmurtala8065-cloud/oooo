
import TradeModel, { TradeTypeEnum } from "../models/trade.model";
import { StatsAggregator } from "./stats.aggregator";
import { TradeUpdates } from "./trade.updates";
import { IdempotencyValidator } from "./idempotency.validator";
import { ErrorInstrumentation } from "./error.instrumentation";

// Creates a trade record exactly once per signature, then updates user stats.
// Best-effort: never throws outward.
export const TradeRecorder = {
  record: async (trade: any) => {
    try {
      if (!trade?.signature) return;

      // Idempotency check: verify signature hasn't been seen before
      const idempotencyCheck = await IdempotencyValidator.checkSignature(trade.signature);
      if (idempotencyCheck.isDuplicate) {
        ErrorInstrumentation.logError({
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
      const exists = await TradeModel.findOne({ signature: trade.signature }).lean();
      if (exists) {
        ErrorInstrumentation.logError({
          severity: "WARNING",
          source: "trade.recorder",
          action: "RECORD_TRADE",
          errorCode: "DUPLICATE_DB",
          message: `Trade already in database: ${trade.signature}`,
        });
        return;
      }

      const doc = await TradeModel.create(trade);
      IdempotencyValidator.registerSignature(trade.signature, String(doc._id));

      try {
        // update user stats (volume, trades, cached ROI)
        await StatsAggregator.recordTrade(doc);
      } catch {}

      try {
        // call central trade updates hook (idempotent by tx signature)
        await TradeUpdates.onTradeExecuted({
          username: doc.username,
          tx_signature: doc.signature,
          notional: Number(doc.sol_amount || 0), // in SOL
          trade_source: (doc as any).trade_source || (doc.trade_type === TradeTypeEnum.SNIPE ? "SNIPER" : doc.trade_type === TradeTypeEnum.BUY ? "BUY" : doc.trade_type === TradeTypeEnum.SELL ? "SELL" : "UNKNOWN"),
          side: doc.trade_type === TradeTypeEnum.SELL ? "SELL" : "BUY",
          token_mint: doc.mint,
          token_symbol: (doc as any).spl_symbol || "",
          price: Number(doc.sol_price || 0),
          amount_tokens: Number(doc.spl_amount || 0),
        });
      } catch (e) {
        // non-fatal
      }

      return doc;
    } catch (e: any) {
      ErrorInstrumentation.logError({
        severity: "ERROR",
        source: "trade.recorder",
        action: "RECORD_TRADE",
        errorCode: "RECORD_FAILED",
        message: `Failed to record trade: ${String(e?.message || e)}`,
        error: e,
      });
    }
  },

  TradeTypeEnum,
};
