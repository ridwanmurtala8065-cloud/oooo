"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleSecurityText = exports.handleSettingsCallback = exports.handleSecurityCallback = exports.handleWalletsCallback = exports.renderTradeHistoryScreen = exports.renderSettingsScreen = exports.renderSecurityScreen = exports.renderWalletsScreen = void 0;
const ui_state_service_1 = require("../services/ui.state.service");
const user_service_1 = require("../services/user.service");
const wallet_service_1 = require("../services/wallet.service");
const ui_helpers_1 = require("./ui.helpers");
const home_dashboard_1 = require("./home.dashboard");
const short = (addr) => (addr.length > 12 ? `${addr.slice(0, 6)}…${addr.slice(-4)}` : addr);
const renderWalletsScreen = async (bot, chatId, messageId, username) => {
    try {
        const user = await user_service_1.UserService.findOne({ username });
        if (!user)
            return;
        let text = `👛 *Wallets*\n\n` +
            `Active:\n` +
            `\`${user.wallet_address || "NONE"}\`\n` +
            `SOL: *${(user.sol_balance || 0).toFixed(2)}*\n\n`;
        const keyboard = (0, ui_helpers_1.buildKeyboard)([
            [(0, ui_helpers_1.actionButton)("➕ Create", "wallet_create"), (0, ui_helpers_1.actionButton)("🔄 Switch", "wallet_switch")],
            [(0, ui_helpers_1.actionButton)("🗑 Delete", "wallet_delete"), (0, ui_helpers_1.actionButton)("🔙 Back", (0, home_dashboard_1.screenRouteCb)("HOME_DASHBOARD"))],
        ]);
        await bot.editMessageText(text, {
            chat_id: chatId,
            message_id: messageId,
            parse_mode: "Markdown",
            reply_markup: keyboard,
        });
    }
    catch (e) {
        console.error("Error rendering wallets:", e);
    }
};
exports.renderWalletsScreen = renderWalletsScreen;
const renderSecurityScreen = async (bot, chatId, messageId, username) => {
    const user = await user_service_1.UserService.findOne({ username });
    const hasPIN = !!user?.pin_hash;
    let text = `🔐 *Account Security*\n\n` +
        `PIN Status: ${hasPIN ? "✅ *SET*" : "❌ *NOT SET*"}\n\n` +
        `PIN protects:\n` +
        `• Withdrawals\n` +
        `• Private key export\n` +
        `• Wallet deletion`;
    const keyboard = (0, ui_helpers_1.buildKeyboard)([
        [(0, ui_helpers_1.actionButton)(hasPIN ? "🔄 Change PIN" : "➕ Set PIN", "sec_set_pin")],
        [(0, ui_helpers_1.actionButton)("🔙 Back", (0, home_dashboard_1.screenRouteCb)("HOME_DASHBOARD"))],
    ]);
    await bot.editMessageText(text, {
        chat_id: chatId,
        message_id: messageId,
        parse_mode: "Markdown",
        reply_markup: keyboard,
    });
};
exports.renderSecurityScreen = renderSecurityScreen;
const renderSettingsScreen = async (bot, chatId, messageId, username) => {
    const user = await user_service_1.UserService.findOne({ username });
    let text = `⚙️ *Settings*\n\n` +
        `🎯 *Speed Mode*\n` +
        `Current: *${user?.trade_mode || "FAST"}*\n\n` +
        `🛡️ *MEV Protection*\n` +
        `Buy: ${user?.mev_buy ? "✅ ON" : "❌ OFF"}\n` +
        `Sell: ${user?.mev_sell ? "✅ ON" : "❌ OFF"}\n\n` +
        `⚡ *Other*\n` +
        `Confirm Trades: ${user?.confirm_trades ? "✅ ON" : "❌ OFF"}\n` +
        `Language: *${user?.language || "English"}*\n` +
        `Mode: *${user?.mode || "Simple"}*`;
    const keyboard = (0, ui_helpers_1.buildKeyboard)([
        [(0, ui_helpers_1.actionButton)(`⚡ Mode: ${user?.trade_mode || "FAST"}`, "set_mode"), (0, ui_helpers_1.actionButton)(`🛡️ MEV Buys: ${user?.mev_buy ? "✅" : "❌"}`, "set_mev_buy")],
        [(0, ui_helpers_1.actionButton)(`MEV Sells: ${user?.mev_sell ? "✅" : "❌"}`, "set_mev_sell"), (0, ui_helpers_1.actionButton)(`Confirm: ${user?.confirm_trades ? "✅" : "❌"}`, "set_confirm")],
        [(0, ui_helpers_1.actionButton)("🎓 Buy Settings", "set_buy"), (0, ui_helpers_1.actionButton)("📤 Sell Settings", "set_sell")],
        [(0, ui_helpers_1.actionButton)("🔙 Back", (0, home_dashboard_1.screenRouteCb)("HOME_DASHBOARD"))],
    ]);
    await bot.editMessageText(text, {
        chat_id: chatId,
        message_id: messageId,
        parse_mode: "Markdown",
        reply_markup: keyboard,
    });
};
exports.renderSettingsScreen = renderSettingsScreen;
const renderTradeHistoryScreen = async (bot, chatId, messageId, username, page = 0) => {
    try {
        const { TradeModel } = require("../models/trade.model");
        const limit = 10;
        const skip = page * limit;
        const trades = await TradeModel.find({ username })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean();
        let text = `📋 *Trade History* (Page ${page + 1})\n\n`;
        if (!trades.length) {
            text += "No trades yet.";
        }
        else {
            for (const t of trades) {
                const side = t.side === "BUY" ? "🟢" : "🔴";
                const symbol = t.token_symbol || t.token_mint.slice(0, 4);
                const pnlEmoji = (t.realized_pnl || 0) >= 0 ? "✅" : "❌";
                text += `${side} ${symbol} • ${t.amount_sol.toFixed(2)}Ø ${pnlEmoji} $${(t.realized_pnl || 0).toFixed(2)}\n`;
            }
        }
        const keyboard = (0, ui_helpers_1.buildKeyboard)([
            [
                page > 0 ? (0, ui_helpers_1.actionButton)("⬅ Prev", `history_page:${page - 1}`) : (0, ui_helpers_1.actionButton)("⬅ Prev", "history_noop"),
                (0, ui_helpers_1.actionButton)("➡ Next", `history_page:${page + 1}`),
            ],
            [(0, ui_helpers_1.actionButton)("🔙 Back", (0, home_dashboard_1.screenRouteCb)("HOME_DASHBOARD"))],
        ]);
        await bot.editMessageText(text, {
            chat_id: chatId,
            message_id: messageId,
            parse_mode: "Markdown",
            reply_markup: keyboard,
        });
    }
    catch (e) {
        console.error("Error rendering trade history:", e);
    }
};
exports.renderTradeHistoryScreen = renderTradeHistoryScreen;
const handleWalletsCallback = async (bot, callbackQuery, data) => {
    const msg = callbackQuery.message;
    const chatId = msg.chat.id;
    const messageId = msg.message_id;
    const username = callbackQuery.from?.username;
    if (!username)
        return;
    const cmd = data.command;
    if (cmd === "wallet_create") {
        const wallet = await wallet_service_1.WalletService.createWallet(username);
        await bot.sendMessage(chatId, `✅ Wallet created!\n\n\`${wallet.address}\``);
        await (0, exports.renderWalletsScreen)(bot, chatId, messageId, username);
        return;
    }
    if (cmd === "wallet_delete") {
        const keyboard = (0, ui_helpers_1.buildKeyboard)([[(0, ui_helpers_1.actionButton)("✅ Yes Delete", "wallet_delete_confirm"), (0, ui_helpers_1.actionButton)("❌ No", "wallet_noop")]]);
        await bot.editMessageText("⚠️ *Confirm delete wallet?*", {
            chat_id: chatId,
            message_id: messageId,
            parse_mode: "Markdown",
            reply_markup: keyboard,
        });
        return;
    }
};
exports.handleWalletsCallback = handleWalletsCallback;
const handleSecurityCallback = async (bot, callbackQuery, data) => {
    const msg = callbackQuery.message;
    const chatId = msg.chat.id;
    const username = callbackQuery.from?.username;
    if (!username)
        return;
    if (data.command === "sec_set_pin") {
        await ui_state_service_1.UiStateService.set(username, {
            screen_id: "SECURITY",
            chat_id: chatId,
            message_id: msg.message_id,
            context: { mode: "SET_PIN" },
        });
        await bot.sendMessage(chatId, "🔐 Enter 4-digit PIN:");
        return;
    }
};
exports.handleSecurityCallback = handleSecurityCallback;
const handleSettingsCallback = async (bot, callbackQuery, data) => {
    const msg = callbackQuery.message;
    const chatId = msg.chat.id;
    const messageId = msg.message_id;
    const username = callbackQuery.from?.username;
    if (!username)
        return;
    const cmd = data.command;
    if (cmd === "set_mode") {
        const modes = ["FAST", "TURBO", "ULTRA", "CUSTOM"];
        const user = await user_service_1.UserService.findOne({ username });
        const current = user?.trade_mode || "FAST";
        const idx = modes.indexOf(current);
        const next = modes[(idx + 1) % modes.length];
        await user_service_1.UserService.findAndUpdateOne({ username }, { $set: { trade_mode: next } });
        await (0, exports.renderSettingsScreen)(bot, chatId, messageId, username);
        return;
    }
    if (cmd === "set_mev_buy") {
        const user = await user_service_1.UserService.findOne({ username });
        await user_service_1.UserService.findAndUpdateOne({ username }, { $set: { mev_buy: !user?.mev_buy } });
        await (0, exports.renderSettingsScreen)(bot, chatId, messageId, username);
        return;
    }
    if (cmd === "set_mev_sell") {
        const user = await user_service_1.UserService.findOne({ username });
        await user_service_1.UserService.findAndUpdateOne({ username }, { $set: { mev_sell: !user?.mev_sell } });
        await (0, exports.renderSettingsScreen)(bot, chatId, messageId, username);
        return;
    }
    if (cmd === "set_confirm") {
        const user = await user_service_1.UserService.findOne({ username });
        await user_service_1.UserService.findAndUpdateOne({ username }, { $set: { confirm_trades: !user?.confirm_trades } });
        await (0, exports.renderSettingsScreen)(bot, chatId, messageId, username);
        return;
    }
};
exports.handleSettingsCallback = handleSettingsCallback;
const handleSecurityText = async (bot, msg, username) => {
    const ui = await ui_state_service_1.UiStateService.get(username);
    if (!ui || ui.screen_id !== "SECURITY")
        return false;
    const chatId = ui.chat_id;
    const mode = ui.context?.mode;
    const text = (msg.text || "").trim();
    if (mode === "SET_PIN") {
        if (!/^\d{4}$/.test(text)) {
            await bot.sendMessage(chatId, "❌ PIN must be 4 digits");
            return true;
        }
        const crypto = require("crypto");
        const pinHash = crypto.createHash("sha256").update(text).digest("hex");
        await user_service_1.UserService.findAndUpdateOne({ username }, { $set: { pin_hash: pinHash } });
        await bot.sendMessage(chatId, "✅ PIN set successfully!");
        await ui_state_service_1.UiStateService.clear(username);
        return true;
    }
    return false;
};
exports.handleSecurityText = handleSecurityText;
