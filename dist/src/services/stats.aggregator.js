"use strict";
// Auto Stats Aggregator (MongoDB)
// Keeps user stats updated so leaderboards are fast.
// Safe: best-effort updates, never throws.
Object.defineProperty(exports, "__esModule", { value: true });
exports.StatsAggregator = void 0;
const user_service_1 = require("./user.service");
const trade_model_1 = require("../models/trade.model");
const safeNum = (v) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
};
exports.StatsAggregator = {
    recordTrade: async (trade) => {
        try {
            const username = trade?.username;
            if (!username)
                return;
            const tradeType = safeNum(trade?.trade_type);
            const solAmount = safeNum(trade?.sol_amount);
            const solPrice = safeNum(trade?.sol_price);
            const volumeUsd = Math.abs(solAmount * solPrice);
            const inc = {
                total_trades: 1,
                total_volume_usd: volumeUsd,
            };
            if (tradeType === trade_model_1.TradeTypeEnum.BUY || tradeType === trade_model_1.TradeTypeEnum.SNIPE) {
                inc.total_buy_usd = volumeUsd;
            }
            else if (tradeType === trade_model_1.TradeTypeEnum.SELL) {
                inc.total_sell_usd = volumeUsd;
            }
            await user_service_1.UserService.findAndUpdateOne({ username: username, retired: false }, { $inc: inc, $set: { last_trade_at: Date.now() } });
            // Optional: cache ROI% for instant leaderboard
            try {
                const u = await user_service_1.UserService.findOne({ username: username, retired: false });
                const buy = safeNum(u?.total_buy_usd);
                const sell = safeNum(u?.total_sell_usd);
                const roiPct = buy > 0 ? ((sell - buy) / buy) * 100 : 0;
                await user_service_1.UserService.findAndUpdateOne({ username: username, retired: false }, { $set: { cached_roi_pct: roiPct } });
            }
            catch (e) {
                // ignore
            }
        }
        catch (e) {
            console.log("StatsAggregator.recordTrade failed");
        }
    },
    // When a referral payout is recorded, update earnings and tx count for the referrer.
    // Note: uniquecode maps to user.referrer_code in this project.
    recordReferralTxn: async (uniquecode, amountSol) => {
        try {
            if (!uniquecode)
                return;
            const amt = safeNum(amountSol);
            await user_service_1.UserService.findAndUpdateOne({ referrer_code: uniquecode, retired: false }, { $inc: { referral_txns: 1, referral_earnings_sol: amt } });
        }
        catch (e) {
            console.log("StatsAggregator.recordReferralTxn failed");
        }
    },
    // Optional: cashback hook for future fee/cashback transfer implementation.
    recordCashback: async (username, amountSol) => {
        try {
            if (!username)
                return;
            const amt = safeNum(amountSol);
            await user_service_1.UserService.findAndUpdateOne({ username: username, retired: false }, { $inc: { cashback_earnings_sol: amt } });
        }
        catch (e) {
            console.log("StatsAggregator.recordCashback failed");
        }
    },
};
