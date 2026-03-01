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
exports.handleWatchlistTextInput = exports.handleWatchlistCallback = exports.promptWatchInput = exports.renderWatchTokenScreen = exports.renderWatchlistScreen = void 0;
const watchlist_service_1 = require("../services/watchlist.service");
const ui_state_service_1 = require("../services/ui.state.service");
const token_metadata_1 = require("../services/token.metadata");
const home_dashboard_1 = require("./home.dashboard");
const ui_helpers_1 = require("./ui.helpers");
const watchlist_alert_service_1 = require("../services/watchlist.alert.service");
const shortMint = (m) => (m.length > 10 ? `${m.slice(0, 4)}…${m.slice(-4)}` : m);
const safeNum = (v) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
};
const renderWatchlistScreen = async (bot, chatId, messageId, username) => {
    const list = await watchlist_service_1.WatchlistService.get(username);
    let text = "👀 *Watchlist*\n\n";
    if (!list.length) {
        text += "You do not have any tokens in your watchlist yet!";
    }
    else {
        for (const it of list.slice(0, 20)) {
            const mint = it.mint;
            let symbol = it.symbol || "";
            try {
                if (!symbol) {
                    const ov = await token_metadata_1.TokenService.getTokenOverview(mint);
                    symbol = ov?.symbol || "";
                }
            }
            catch { }
            text += `• 🪙 ${symbol ? symbol : shortMint(mint)}\n`;
        }
        if (list.length > 20)
            text += `\n… and ${list.length - 20} more`;
    }
    const keyboard = (0, ui_helpers_1.buildKeyboard)([
        [(0, ui_helpers_1.actionButton)("➕ Add Token", "watch_add")],
        [(0, ui_helpers_1.actionButton)("🔔 Check Alerts", "watch_check")],
        [(0, ui_helpers_1.actionButton)("🔙 Back", (0, home_dashboard_1.screenRouteCb)("HOME_DASHBOARD")), (0, ui_helpers_1.actionButton)("🔄 Refresh", (0, home_dashboard_1.screenRouteCb)("WATCHLIST"))],
    ]);
    await bot.editMessageText(text, {
        chat_id: chatId,
        message_id: messageId,
        parse_mode: "Markdown",
        reply_markup: keyboard,
    });
};
exports.renderWatchlistScreen = renderWatchlistScreen;
const renderWatchTokenScreen = async (bot, chatId, messageId, username, mint) => {
    const list = await watchlist_service_1.WatchlistService.get(username);
    const item = list.find((x) => x.mint === mint);
    let symbol = item?.symbol || "";
    let price = 0;
    let mc = 0;
    try {
        const ov = await token_metadata_1.TokenService.getTokenOverview(mint);
        symbol = symbol || ov?.symbol || "";
        price = safeNum(ov?.price);
        mc = safeNum(ov?.marketCap || ov?.mc);
    }
    catch { }
    const priceAlert = safeNum(item?.price_alert);
    const mcAlert = safeNum(item?.mc_alert);
    const text = `🪙 *${symbol || shortMint(mint)}*\n` +
        `Mint: \`${mint}\`\n\n` +
        `💵 Price: ${price ? `$${price}` : "N/A"}\n` +
        `📊 Market Cap: ${mc ? `$${Math.round(mc).toLocaleString()}` : "N/A"}\n\n` +
        `🔔 Alerts\n` +
        `• Price Alert: ${priceAlert > 0 ? `$${priceAlert}` : "OFF"}\n` +
        `• MC Alert: ${mcAlert > 0 ? `$${mcAlert}` : "OFF"}`;
    const keyboard = (0, ui_helpers_1.buildKeyboard)([
        [(0, ui_helpers_1.actionButton)("💵 Set Price Alert", `watch_set_price:mint=${mint}`), (0, ui_helpers_1.actionButton)("📊 Set MC Alert", `watch_set_mc:mint=${mint}`)],
        [(0, ui_helpers_1.actionButton)("🗑 Remove", `watch_remove:mint=${mint}`), (0, ui_helpers_1.actionButton)("🧹 Clear Alerts", `watch_clear:mint=${mint}`)],
        [(0, ui_helpers_1.actionButton)("🔙 Back", (0, home_dashboard_1.screenRouteCb)("WATCHLIST")), (0, ui_helpers_1.actionButton)("🔄 Refresh", `watch_token:mint=${mint}`)],
    ]);
    await bot.editMessageText(text, {
        chat_id: chatId,
        message_id: messageId,
        parse_mode: "Markdown",
        reply_markup: keyboard,
    });
};
exports.renderWatchTokenScreen = renderWatchTokenScreen;
const promptWatchInput = async (bot, chatId, messageId, title, cancelCb) => {
    const text = `👀 *Watchlist*\n\n${title}`;
    const keyboard = (0, ui_helpers_1.buildKeyboard)([[(0, ui_helpers_1.actionButton)("❌ Cancel", cancelCb)]]);
    await bot.editMessageText(text, {
        chat_id: chatId,
        message_id: messageId,
        parse_mode: "Markdown",
        reply_markup: keyboard,
    });
};
exports.promptWatchInput = promptWatchInput;
const handleWatchlistCallback = async (bot, callbackQuery, data) => {
    const msg = callbackQuery.message;
    const chatId = msg.chat.id;
    const messageId = msg.message_id;
    const username = callbackQuery.from?.username || String(chatId);
    const cmd = data.command;
    if (cmd === "watch_add") {
        await ui_state_service_1.UiStateService.set(username, {
            screen_id: "WATCHLIST",
            chat_id: chatId,
            message_id: messageId,
            context: { mode: "ADD_TOKEN" },
        });
        await (0, exports.promptWatchInput)(bot, chatId, messageId, "Paste token mint to add:", (0, home_dashboard_1.screenRouteCb)("WATCHLIST"));
        return;
    }
    if (cmd === "watch_token") {
        await (0, exports.renderWatchTokenScreen)(bot, chatId, messageId, username, data.mint);
        return;
    }
    if (cmd === "watch_remove") {
        await watchlist_service_1.WatchlistService.remove(username, data.mint);
        await (0, exports.renderWatchlistScreen)(bot, chatId, messageId, username);
        return;
    }
    if (cmd === "watch_clear") {
        await watchlist_service_1.WatchlistService.setPriceAlert(username, data.mint, 0);
        await watchlist_service_1.WatchlistService.setMcAlert(username, data.mint, 0);
        await (0, exports.renderWatchTokenScreen)(bot, chatId, messageId, username, data.mint);
        return;
    }
    if (cmd === "watch_set_price") {
        await ui_state_service_1.UiStateService.set(username, {
            screen_id: "WATCHLIST",
            chat_id: chatId,
            message_id: messageId,
            context: { mode: "SET_PRICE", mint: data.mint },
        });
        await (0, exports.promptWatchInput)(bot, chatId, messageId, "Send price alert in USD (e.g. 0.00012):", `watch_token:mint=${data.mint}`);
        return;
    }
    if (cmd === "watch_set_mc") {
        await ui_state_service_1.UiStateService.set(username, {
            screen_id: "WATCHLIST",
            chat_id: chatId,
            message_id: messageId,
            context: { mode: "SET_MC", mint: data.mint },
        });
        await (0, exports.promptWatchInput)(bot, chatId, messageId, "Send MC alert in USD (e.g. 500000):", `watch_token:mint=${data.mint}`);
        return;
    }
    if (cmd === "watch_check") {
        await watchlist_alert_service_1.WatchlistAlertService.checkAndNotify(bot, username, chatId);
        return;
    }
};
exports.handleWatchlistCallback = handleWatchlistCallback;
const handleWatchlistTextInput = async (bot, msg) => {
    const username = msg.from?.username || String(msg.chat.id);
    const state = await ui_state_service_1.UiStateService.get(username);
    if (!state || state.screen_id !== "WATCHLIST")
        return false;
    const mode = state.context?.mode;
    if (!mode)
        return false;
    const chatId = state.chat_id;
    const messageId = state.message_id;
    const text = (msg.text || "").trim();
    // numeric matcher
    const numRe = /^[0-9]+(\.[0-9]+)?$/;
    if (mode === "ADD_TOKEN") {
        // very light validation: base58-ish length
        if (text.length < 25) {
            await bot.sendMessage(msg.chat.id, "❌ Invalid mint. Paste a valid token mint.");
            return true;
        }
        await watchlist_service_1.WatchlistService.add(username, text);
        // attempt to store symbol for nicer list
        let addedSymbol = "";
        try {
            const ov = await token_metadata_1.TokenService.getTokenOverview(text);
            const symbol = ov?.symbol || "";
            if (symbol) {
                addedSymbol = symbol;
                // update document symbol
                const WatchlistModel = (await Promise.resolve().then(() => __importStar(require("../models/watchlist.model")))).default;
                await WatchlistModel.updateOne({ username, mint: text }, { $set: { symbol } });
            }
        }
        catch { }
        await ui_state_service_1.UiStateService.clear(username);
        await (0, exports.renderWatchTokenScreen)(bot, chatId, messageId, username, text);
        try {
            await bot.editMessageText(`✅ Added ${addedSymbol || shortMint(text)} to your watchlist`, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown" });
        }
        catch (e) {
            await bot.sendMessage(chatId, `✅ Added ${addedSymbol || shortMint(text)} to your watchlist`).catch(() => { });
        }
        return true;
    }
    if (!numRe.test(text)) {
        await bot.sendMessage(msg.chat.id, "❌ Please send a number.");
        return true;
    }
    const n = Number(text);
    const mint = state.context?.mint;
    if (!mint)
        return true;
    if (mode === "SET_PRICE") {
        await watchlist_service_1.WatchlistService.setPriceAlert(username, mint, n);
        try {
            await bot.editMessageText(`🔔 Price alert set: $${n} for ${shortMint(mint)}`, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown" });
        }
        catch (e) {
            await bot.sendMessage(chatId, `🔔 Price alert set: $${n} for ${shortMint(mint)}`).catch(() => { });
        }
    }
    else if (mode === "SET_MC") {
        await watchlist_service_1.WatchlistService.setMcAlert(username, mint, n);
        try {
            await bot.editMessageText(`📊 MC alert set: $${n} for ${shortMint(mint)}`, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown" });
        }
        catch (e) {
            await bot.sendMessage(chatId, `📊 MC alert set: $${n} for ${shortMint(mint)}`).catch(() => { });
        }
    }
    await ui_state_service_1.UiStateService.clear(username);
    await (0, exports.renderWatchTokenScreen)(bot, chatId, messageId, username, mint);
    return true;
};
exports.handleWatchlistTextInput = handleWatchlistTextInput;
