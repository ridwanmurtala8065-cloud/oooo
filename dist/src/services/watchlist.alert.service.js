"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WatchlistAlertService = void 0;
const watchlist_service_1 = require("./watchlist.service");
const token_metadata_1 = require("./token.metadata");
const safeNum = (v) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
};
exports.WatchlistAlertService = {
    // Checks alerts once and notifies user; clears triggered alerts.
    checkAndNotify: async (bot, username, chatId) => {
        const items = await watchlist_service_1.WatchlistService.get(username);
        if (!items.length) {
            await bot.sendMessage(chatId, "👀 Watchlist is empty.");
            return;
        }
        let triggered = 0;
        for (const it of items) {
            const mint = it.mint;
            try {
                const overview = await token_metadata_1.TokenService.getTokenOverview(mint);
                const price = safeNum(overview?.price);
                const mc = safeNum(overview?.marketCap || overview?.mc);
                const priceAlert = safeNum(it.price_alert);
                const mcAlert = safeNum(it.mc_alert);
                let hit = false;
                const parts = [];
                if (priceAlert > 0 && price > 0 && price >= priceAlert) {
                    hit = true;
                    parts.push(`💵 Price hit: $${price.toFixed(6)} (>= $${priceAlert})`);
                }
                if (mcAlert > 0 && mc > 0 && mc >= mcAlert) {
                    hit = true;
                    parts.push(`📊 MC hit: $${Math.round(mc).toLocaleString()} (>= $${mcAlert})`);
                }
                if (hit) {
                    triggered += 1;
                    await bot.sendMessage(chatId, `🔔 Alert Triggered\n🪙 ${mint}\n${parts.join("\n")}`);
                    // Clear only the alerts that triggered (keep the other)
                    const upd = {};
                    if (parts.find(p => p.startsWith("💵")))
                        upd.price_alert = 0;
                    if (parts.find(p => p.startsWith("📊")))
                        upd.mc_alert = 0;
                    if (Object.keys(upd).length) {
                        if (upd.price_alert === 0)
                            await watchlist_service_1.WatchlistService.setPriceAlert(username, mint, 0);
                        if (upd.mc_alert === 0)
                            await watchlist_service_1.WatchlistService.setMcAlert(username, mint, 0);
                    }
                }
            }
            catch (e) {
                // ignore per token
            }
        }
        if (!triggered) {
            await bot.sendMessage(chatId, "✅ No alerts triggered right now.");
        }
    },
};
