"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TradeUpdates = void 0;
const fee_service_1 = require("./fee.service");
const referral_rewards_service_1 = require("./referral.rewards.service");
const position_pnl_service_1 = require("./position.pnl.service");
const feeServiceInstance = new fee_service_1.FeeService();
exports.TradeUpdates = {
    async onTradeExecuted(params) {
        try {
            // 1) calculate & record fee split
            const feeCalc = await feeServiceInstance.calculateFee(params.username, params.notional);
            await feeServiceInstance.recordTradeFee({
                username: params.username,
                tx_signature: params.tx_signature,
                trade_notional: params.notional,
                fee_rate: feeCalc.feeRate,
                total_fee: feeCalc.totalFee,
                cashback: feeCalc.cashback,
                referral_reward: feeCalc.referralReward,
                platform_fee: feeCalc.platformFee,
                trade_source: params.trade_source,
                side: params.side,
                token_mint: params.token_mint,
                token_symbol: params.token_symbol,
                price_at_execution: params.price,
                amount_tokens: params.amount_tokens,
                referred_by: feeCalc.referred_by,
            });
            // 2) update referral/service stats (best-effort)
            try {
                // optional: update aggregated stats used by leaderboards
                await referral_rewards_service_1.ReferralService.addVolumeAndRewards(params.username, params.notional, feeCalc.referralReward, feeCalc.cashback);
            }
            catch (e) {
                // non-fatal
            }
            // 3) update position (best-effort) - ensures engines also update positions
            try {
                if (params.token_mint) {
                    // position/pnl is derived from trade history, so it auto-updates 
                    // via PositionPnlService.getPosition() which recomputes from trades
                    // For UI flows, we still call PNLService.afterBuy/afterSell directly
                    // but this ensures consistency if a trade is recorded outside UI flow
                    await position_pnl_service_1.PositionPnlService.getPosition(params.username, params.token_mint);
                }
            }
            catch (e) {
                // non-fatal - position is computed on-the-fly anyway
            }
            // 4) return feeCalc for caller if needed
            return feeCalc;
        }
        catch (e) {
            console.error('TradeUpdates.onTradeExecuted failed', e);
        }
    }
};
exports.default = exports.TradeUpdates;
