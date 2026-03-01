"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReferralService = void 0;
const user_service_1 = require("./user.service");
const reward_ledger_1 = require("../models/reward.ledger");
exports.ReferralService = {
    // Generate unique referral code for a user
    generateReferralCode: (username) => {
        const seed = username + Date.now();
        const hash = require("crypto").createHash("sha256").update(seed).digest("hex");
        return hash.substring(0, 8).toUpperCase();
    },
    // Get referral stats for a user
    getReferralStats: async (username) => {
        try {
            const user = await user_service_1.UserService.findOne({ username });
            if (!user)
                return { referralCode: "", referredCount: 0, referralEarned: 0, cashbackEarned: 0 };
            // Count referred users
            const referredUsers = await user_service_1.UserService.find({ referred_by_code: user.referral_code });
            const referredCount = referredUsers.length;
            // Get referral rewards
            const referralRecords = await reward_ledger_1.RewardLedgerModel.find({
                username,
                reward_type: "REFERRAL",
            }).lean();
            const referralEarned = referralRecords.reduce((sum, r) => sum + (r.amount || 0), 0);
            // Get cashback earned
            const cashbackRecords = await reward_ledger_1.RewardLedgerModel.find({
                username,
                reward_type: "CASHBACK",
            }).lean();
            const cashbackEarned = cashbackRecords.reduce((sum, c) => sum + (c.amount || 0), 0);
            return {
                referralCode: user.referral_code || "",
                referredCount,
                referralEarned,
                cashbackEarned,
            };
        }
        catch (e) {
            console.error("Error getting referral stats:", e);
            return { referralCode: "", referredCount: 0, referralEarned: 0, cashbackEarned: 0 };
        }
    },
    // Get referral link
    getReferralLink: async (username, botUsername = "TetrriusBot") => {
        try {
            const user = await user_service_1.UserService.findOne({ username });
            if (!user?.referral_code)
                return null;
            const link = `https://t.me/${botUsername}?start=r_${user.referral_code}`;
            return link;
        }
        catch (e) {
            console.error("Error getting referral link:", e);
            return null;
        }
    },
    // Get available rewards to withdraw
    getAvailableRewards: async (username) => {
        try {
            const cashbackRecords = await reward_ledger_1.RewardLedgerModel.find({
                username,
                reward_type: "CASHBACK",
                status: "AVAILABLE",
            }).lean();
            const cashbackAvailable = cashbackRecords.reduce((sum, c) => sum + (c.amount || 0), 0);
            const referralRecords = await reward_ledger_1.RewardLedgerModel.find({
                username,
                reward_type: "REFERRAL",
                status: "AVAILABLE",
            }).lean();
            const referralAvailable = referralRecords.reduce((sum, r) => sum + (r.amount || 0), 0);
            return {
                cashbackAvailable,
                referralAvailable,
                totalAvailable: cashbackAvailable + referralAvailable,
            };
        }
        catch (e) {
            console.error("Error getting available rewards:", e);
            return { cashbackAvailable: 0, referralAvailable: 0, totalAvailable: 0 };
        }
    },
    // Mark rewards as withdrawn
    markRewardsWithdrawn: async (username, txSignature, amount, rewardTypes = ["CASHBACK", "REFERRAL"]) => {
        try {
            let remaining = amount;
            for (const rewardType of rewardTypes) {
                if (remaining <= 0)
                    break;
                const records = await reward_ledger_1.RewardLedgerModel.find({
                    username,
                    reward_type: rewardType,
                    status: "AVAILABLE",
                });
                for (const record of records) {
                    if (remaining <= 0)
                        break;
                    const withdrawAmount = Math.min(record.amount, remaining);
                    await reward_ledger_1.RewardLedgerModel.updateOne({ _id: record._id }, { $set: { status: "WITHDRAWN", withdrawal_tx: txSignature, withdrawn_at: new Date() } });
                    remaining -= withdrawAmount;
                }
            }
            return { success: true };
        }
        catch (e) {
            console.error("Error marking rewards as withdrawn:", e);
            return { success: false, error: String(e) };
        }
    },
    // Get leaderboard by metric
    getLeaderboard: async (metric = "VOLUME", limit = 5, offset = 0) => {
        try {
            let users = [];
            if (metric === "VOLUME") {
                // Get from fee records
                const { FeeRecordModel } = require("../models/fee.model");
                const volumeData = await FeeRecordModel.aggregate([
                    { $group: { _id: "$username", volume: { $sum: "$trade_notional" }, tradeCount: { $sum: 1 } } },
                    { $sort: { volume: -1 } },
                    { $skip: offset },
                    { $limit: limit },
                ]);
                users = volumeData.map((item, idx) => ({
                    rank: offset + idx + 1,
                    username: item._id,
                    metric: item.volume.toFixed(2) + " SOL",
                    tradeCount: item.tradeCount,
                    description: `Volume: ${item.volume.toFixed(2)} SOL`,
                }));
            }
            else if (metric === "REFERRAL") {
                // Get from reward ledger
                const referralData = await reward_ledger_1.RewardLedgerModel.aggregate([
                    { $match: { reward_type: "REFERRAL" } },
                    { $group: { _id: "$username", referralEarned: { $sum: "$amount" } } },
                    { $sort: { referralEarned: -1 } },
                    { $skip: offset },
                    { $limit: limit },
                ]);
                users = referralData.map((item, idx) => ({
                    rank: offset + idx + 1,
                    username: item._id,
                    metric: item.referralEarned.toFixed(4) + " SOL",
                    description: `Referral Earned: ${item.referralEarned.toFixed(4)} SOL`,
                }));
            }
            return users;
        }
        catch (e) {
            console.error("Error getting leaderboard:", e);
            return [];
        }
    },
    // Best-effort helper used by TradeUpdates to add volume and rewards stats
    addVolumeAndRewards: async (username, notional, refReward, cashback) => {
        try {
            // bump simple fields on user for leaderboards
            await user_service_1.UserService.findAndUpdateOne({ username }, { $inc: { total_volume_usd: Math.round(notional), total_trades: 1 } });
            // create ledger entries for rewards (pending -> available immediately)
            if (refReward && refReward > 0) {
                await reward_ledger_1.RewardLedgerModel.create({ username, reward_type: "REFERRAL", amount: refReward, status: "AVAILABLE", created_at: new Date() });
            }
            if (cashback && cashback > 0) {
                await reward_ledger_1.RewardLedgerModel.create({ username, reward_type: "CASHBACK", amount: cashback, status: "AVAILABLE", created_at: new Date() });
            }
            return { success: true };
        }
        catch (e) {
            console.error('addVolumeAndRewards failed', e);
            return { success: false, error: String(e) };
        }
    },
};
