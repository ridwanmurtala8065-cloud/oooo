// Auto Stats Aggregator (MongoDB)
// Keeps user stats updated so leaderboards are fast.
// Safe: best-effort updates, never throws.

import { UserService } from "./user.service";
import { TradeTypeEnum } from "../models/trade.model";

const safeNum = (v: any) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

export const StatsAggregator = {
  recordTrade: async (trade: any) => {
    try {
      const username = trade?.username;
      if (!username) return;

      const tradeType = safeNum(trade?.trade_type);
      const solAmount = safeNum(trade?.sol_amount);
      const solPrice = safeNum(trade?.sol_price);

      const volumeUsd = Math.abs(solAmount * solPrice);

      const inc: any = {
        total_trades: 1,
        total_volume_usd: volumeUsd,
      };

      if (tradeType === TradeTypeEnum.BUY || tradeType === TradeTypeEnum.SNIPE) {
        inc.total_buy_usd = volumeUsd;
      } else if (tradeType === TradeTypeEnum.SELL) {
        inc.total_sell_usd = volumeUsd;
      }

      await UserService.findAndUpdateOne(
        { username: username, retired: false },
        { $inc: inc, $set: { last_trade_at: Date.now() } }
      );

      // Optional: cache ROI% for instant leaderboard
      try {
        const u = await UserService.findOne({ username: username, retired: false });
        const buy = safeNum((u as any)?.total_buy_usd);
        const sell = safeNum((u as any)?.total_sell_usd);
        const roiPct = buy > 0 ? ((sell - buy) / buy) * 100 : 0;
        await UserService.findAndUpdateOne(
          { username: username, retired: false },
          { $set: { cached_roi_pct: roiPct } }
        );
      } catch (e) {
        // ignore
      }

    } catch (e) {
      console.log("StatsAggregator.recordTrade failed");
    }
  },

  // When a referral payout is recorded, update earnings and tx count for the referrer.
  // Note: uniquecode maps to user.referrer_code in this project.
  recordReferralTxn: async (uniquecode: string, amountSol: number) => {
    try {
      if (!uniquecode) return;
      const amt = safeNum(amountSol);

      await UserService.findAndUpdateOne(
        { referrer_code: uniquecode, retired: false },
        { $inc: { referral_txns: 1, referral_earnings_sol: amt } }
      );
    } catch (e) {
      console.log("StatsAggregator.recordReferralTxn failed");
    }
  },

  // Optional: cashback hook for future fee/cashback transfer implementation.
  recordCashback: async (username: string, amountSol: number) => {
    try {
      if (!username) return;
      const amt = safeNum(amountSol);
      await UserService.findAndUpdateOne(
        { username: username, retired: false },
        { $inc: { cashback_earnings_sol: amt } }
      );
    } catch (e) {
      console.log("StatsAggregator.recordCashback failed");
    }
  },
};