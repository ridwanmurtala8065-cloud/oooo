"use strict";
// MongoDB Leaderboard Service (Fast)
// Reads User stats maintained by StatsAggregator.
Object.defineProperty(exports, "__esModule", { value: true });
exports.getTotalLeaderboard = exports.getLeaderboardUserCount = exports.getReferralLeaderboard = exports.getVolumeLeaderboard = exports.getRoiLeaderboard = void 0;
const models_1 = require("../models");
const safe = (v) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
};
const getRoiLeaderboard = async (page = 0, limit = 5) => {
    const skip = page * limit;
    const rows = await models_1.UserSchema.aggregate([
        { $match: { retired: false } },
        {
            $addFields: {
                roiPct: {
                    $cond: [
                        { $gt: ["$total_buy_usd", 0] },
                        { $multiply: [{ $divide: [{ $subtract: ["$total_sell_usd", "$total_buy_usd"] }, "$total_buy_usd"] }, 100] },
                        0
                    ]
                }
            }
        },
        { $sort: { roiPct: -1, total_volume_usd: -1 } },
        { $skip: skip },
        { $limit: limit },
        {
            $project: {
                _id: 0,
                username: 1,
                roiPct: 1,
                totalTrades: "$total_trades",
                totalVolumeUsd: "$total_volume_usd",
                referralCount: "$referral_count"
            }
        }
    ]);
    return rows.map((r) => ({
        username: r.username || "",
        roiPct: safe(r.roiPct),
        totalTrades: safe(r.totalTrades),
        totalVolumeUsd: safe(r.totalVolumeUsd),
        referralCount: safe(r.referralCount),
    }));
};
exports.getRoiLeaderboard = getRoiLeaderboard;
const getVolumeLeaderboard = async (page = 0, limit = 5) => {
    const skip = page * limit;
    const rows = await models_1.UserSchema.find({ retired: false })
        .sort({ total_volume_usd: -1, total_trades: -1 })
        .skip(skip)
        .limit(limit)
        .select({ _id: 0, username: 1, total_volume_usd: 1, total_trades: 1, referral_count: 1, total_buy_usd: 1, total_sell_usd: 1 })
        .lean();
    return rows.map((u) => {
        const buy = safe(u.total_buy_usd);
        const sell = safe(u.total_sell_usd);
        const roi = buy > 0 ? ((sell - buy) / buy) * 100 : 0;
        return {
            username: u.username || "",
            roiPct: roi,
            totalTrades: safe(u.total_trades),
            totalVolumeUsd: safe(u.total_volume_usd),
            referralCount: safe(u.referral_count),
        };
    });
};
exports.getVolumeLeaderboard = getVolumeLeaderboard;
const getReferralLeaderboard = async (page = 0, limit = 5) => {
    const skip = page * limit;
    const rows = await models_1.UserSchema.find({ retired: false })
        .sort({ referral_count: -1, referral_txns: -1 })
        .skip(skip)
        .limit(limit)
        .select({ _id: 0, username: 1, referral_count: 1, total_trades: 1, total_volume_usd: 1, total_buy_usd: 1, total_sell_usd: 1 })
        .lean();
    return rows.map((u) => {
        const buy = safe(u.total_buy_usd);
        const sell = safe(u.total_sell_usd);
        const roi = buy > 0 ? ((sell - buy) / buy) * 100 : 0;
        return {
            username: u.username || "",
            roiPct: roi,
            totalTrades: safe(u.total_trades),
            totalVolumeUsd: safe(u.total_volume_usd),
            referralCount: safe(u.referral_count),
        };
    });
};
exports.getReferralLeaderboard = getReferralLeaderboard;
const getLeaderboardUserCount = async () => {
    try {
        return await models_1.UserSchema.countDocuments({ retired: false });
    }
    catch (e) {
        console.log('getLeaderboardUserCount failed');
        return 0;
    }
};
exports.getLeaderboardUserCount = getLeaderboardUserCount;
const getTotalLeaderboard = async (page = 0, limit = 5) => {
    const skip = page * limit;
    const users = await models_1.UserSchema.find({ retired: false })
        .select({ _id: 0, username: 1, total_buy_usd: 1, total_sell_usd: 1, total_volume_usd: 1, total_trades: 1, referral_count: 1 })
        .lean();
    const withScores = users.map((u) => {
        const buy = safe(u.total_buy_usd);
        const sell = safe(u.total_sell_usd);
        const roi = buy > 0 ? ((sell - buy) / buy) * 100 : 0;
        const volume = safe(u.total_volume_usd);
        const referralCount = safe(u.referral_count);
        // Normalize scores (0-100 scale)
        const maxRoi = 1000; // cap ROI at 1000%
        const maxVolume = 1000000; // cap volume at $1M
        const maxReferrals = 1000; // cap referrals at 1000
        const roiScore = Math.min(100, Math.max(0, (roi / maxRoi) * 100));
        const volumeScore = Math.min(100, (volume / maxVolume) * 100);
        const referralScore = Math.min(100, (referralCount / maxReferrals) * 100);
        const compositeScore = roiScore * 0.4 + volumeScore * 0.4 + referralScore * 0.2;
        return {
            username: u.username || "",
            roiPct: roi,
            totalTrades: safe(u.total_trades),
            totalVolumeUsd: volume,
            referralCount: referralCount,
            compositeScore: compositeScore
        };
    });
    const sorted = withScores.sort((a, b) => (b.compositeScore || 0) - (a.compositeScore || 0));
    return sorted.slice(skip, skip + limit);
};
exports.getTotalLeaderboard = getTotalLeaderboard;
