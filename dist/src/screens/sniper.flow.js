"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleSniperText = exports.handleSniperCallbacks = exports.renderSniperScreen = void 0;
const ui_helpers_1 = require("./ui.helpers");
const home_dashboard_1 = require("./home.dashboard");
const sniper_service_1 = require("../services/sniper.service");
const ui_state_service_1 = require("../services/ui.state.service");
const editOrSend = async (bot, chatId, messageId, text, keyboard) => {
    try {
        await bot.editMessageText(text, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: keyboard });
    }
    catch (e) {
        await bot.sendMessage(chatId, text, { parse_mode: "Markdown", reply_markup: keyboard });
    }
};
const renderSniperScreen = async (bot, chatId, messageId, username) => {
    const text = [
        "🎯 *Sniper Mode*",
        "",
        "Quick sniper will attempt a fast buy at best available price.",
        "Custom sniper allows specifying mint, size and slippage.",
        "",
        "_Use with caution — high risk feature._",
    ].join("\n");
    const keyboard = (0, ui_helpers_1.buildKeyboard)([
        [(0, ui_helpers_1.actionButton)("⚡ Quick Sniper", "sniper_quick"), (0, ui_helpers_1.actionButton)("✍️ Custom Sniper", "sniper_custom")],
        [(0, ui_helpers_1.actionButton)("⬅️ Back", (0, home_dashboard_1.screenRouteCb)("HOME_DASHBOARD"))],
    ]);
    await editOrSend(bot, chatId, messageId, text, keyboard);
};
exports.renderSniperScreen = renderSniperScreen;
const handleSniperCallbacks = async (bot, callbackQuery, data) => {
    const msg = callbackQuery.message;
    const chatId = msg.chat.id;
    const username = callbackQuery.from?.username;
    const cmd = data.command || "";
    if (!username) {
        await bot.answerCallbackQuery(callbackQuery.id || "", { text: "Username required" }).catch(() => { });
        return;
    }
    if (cmd === "sniper_quick") {
        await bot.answerCallbackQuery(callbackQuery.id || "", { text: "Starting quick sniper..." }).catch(() => { });
        const res = await sniper_service_1.SniperService.startQuickSniper(username);
        await bot.sendMessage(chatId, res.success ? `✅ Sniper started` : `❌ ${res.message}`);
        return;
    }
    if (cmd === "sniper_custom") {
        // Enter custom sniper flow: ask for parameters
        await ui_state_service_1.UiStateService.set(username, { screen_id: "SNIPER", chat_id: chatId, message_id: msg.message_id, context: { mode: "CUSTOM_PARAMS" } });
        await bot.sendMessage(chatId, "✍️ Enter custom sniper params as JSON (example: {\"mint\":\"...\",\"size\":0.5,\"slippage\":1})");
        return;
    }
    if (cmd === "sniper_back") {
        await bot.editMessageText("⬅️ Returning to dashboard...", { chat_id: chatId, message_id: msg.message_id }).catch(() => { });
        return;
    }
};
exports.handleSniperCallbacks = handleSniperCallbacks;
const handleSniperText = async (bot, msg, username) => {
    const ui = await ui_state_service_1.UiStateService.get(username);
    if (!ui || ui.screen_id !== "SNIPER")
        return false;
    const mode = ui.context?.mode;
    const chatId = ui.chat_id;
    const text = (msg.text || "").trim();
    if (mode === "CUSTOM_PARAMS") {
        try {
            const params = JSON.parse(text);
            await bot.sendMessage(chatId, "⏳ Starting custom sniper...");
            const res = await sniper_service_1.SniperService.startCustomSniper(username, params);
            await bot.sendMessage(chatId, res.success ? "✅ Custom sniper started" : `❌ ${res.message}`);
            await ui_state_service_1.UiStateService.clear(username);
        }
        catch (e) {
            await bot.sendMessage(chatId, "❌ Invalid JSON. Try again or send /cancel.");
        }
        return true;
    }
    return false;
};
exports.handleSniperText = handleSniperText;
exports.default = exports.renderSniperScreen;
