"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.startAlertsCron = void 0;
const node_cron_1 = __importDefault(require("node-cron"));
const watchlist_model_1 = __importDefault(require("../models/watchlist.model"));
const user_service_1 = require("./user.service");
const token_metadata_1 = require("./token.metadata");
const watchlist_service_1 = require("./watchlist.service");
const startAlertsCron = (bot) => {
    // Every 2 minutes
    node_cron_1.default.schedule("*/2 * * * *", async () => {
        try {
            const items = await watchlist_model_1.default.find({
                $or: [{ price_alert: { $gt: 0 } }, { mc_alert: { $gt: 0 } }],
            }).lean();
            for (const it of items) {
                const username = it.username;
                const user = await user_service_1.UserService.findOne({ username });
                if (!user?.chat_id)
                    continue;
                const chatId = Number(user.chat_id);
                if (!chatId)
                    continue;
                try {
                    const ov = await token_metadata_1.TokenService.getTokenOverview(it.mint);
                    const price = Number(ov?.price || 0);
                    const mc = Number(ov?.marketCap || ov?.mcap || ov?.market_cap || 0);
                    let hit = false;
                    let parts = [];
                    if (Number(it.price_alert) > 0 && price > 0 && price >= Number(it.price_alert)) {
                        hit = true;
                        parts.push(`💵 Price hit: $${price.toFixed(8)} (target $${Number(it.price_alert).toFixed(8)})`);
                        await watchlist_service_1.WatchlistService.setPriceAlert(username, it.mint, 0);
                    }
                    if (Number(it.mc_alert) > 0 && mc > 0 && mc >= Number(it.mc_alert)) {
                        hit = true;
                        parts.push(`📊 MC hit: $${mc.toLocaleString()} (target $${Number(it.mc_alert).toLocaleString()})`);
                        await watchlist_service_1.WatchlistService.setMcAlert(username, it.mint, 0);
                    }
                    if (hit) {
                        await bot.sendMessage(chatId, `🔔 *Alert Triggered*\n\nMint: \`${it.mint}\`\n\n${parts.join("\n")}`, { parse_mode: "Markdown" });
                    }
                }
                catch {
                    // ignore per item
                }
            }
        }
        catch (e) {
            console.log("alerts cron error");
        }
    });
};
exports.startAlertsCron = startAlertsCron;
