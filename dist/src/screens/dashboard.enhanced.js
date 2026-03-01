"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleDashboardCallback = exports.renderEnhancedDashboard = void 0;
const user_service_1 = require("../services/user.service");
const position_pnl_service_1 = require("../services/position.pnl.service");
const ui_helpers_1 = require("./ui.helpers");
const short = (addr) => (addr.length > 12 ? `${addr.slice(0, 6)}…${addr.slice(-4)}` : addr);
const renderEnhancedDashboard = async (bot, chatId, messageId, username) => {
    try {
        const user = await user_service_1.UserService.findOne({ username });
        if (!user)
            return;
        const feeRate = user?.referred_by_code ? "0.85%" : "0.9%";
        const pnlSummary = await position_pnl_service_1.PositionPnlService.getPortfolioSummary(username);
        let text = `*Solana Trading Bot* 🚀\n\n` +
            `👛 *Wallet*\n` +
            `Address: \`${short(user.wallet_address || "")}\` (tap copy)\n` +
            `Balance: *${(user.sol_balance || 0).toFixed(2)}* SOL\n\n` +
            `📊 *Portfolio*\n` +
            `PnL: ${pnlSummary.unrealized_usd >= 0 ? "✅" : "❌"} *$${Math.abs(pnlSummary.unrealized_usd).toFixed(2)}*\n` +
            `Realized: $${pnlSummary.realized_usd.toFixed(2)} | Unrealized: $${pnlSummary.unrealized_usd.toFixed(2)}\n\n` +
            `⚙️ *Settings*\n` +
            `Mode: *${user.mode || "Simple"}* | Fee: *${feeRate}*`;
        const keyboard = (0, ui_helpers_1.buildKeyboard)([
            [(0, ui_helpers_1.actionButton)("🟢 Buy", "home_buy"), (0, ui_helpers_1.actionButton)("🔴 Sell", "home_sell")],
            [(0, ui_helpers_1.actionButton)("📈 Watch", "home_watch"), (0, ui_helpers_1.actionButton)("📊 Limits", "home_limits"), (0, ui_helpers_1.actionButton)("🧠 Copy", "home_copy")],
            [(0, ui_helpers_1.actionButton)("💸 Referral", "home_referral"), (0, ui_helpers_1.actionButton)("👛 Wallets", "home_wallets")],
            [(0, ui_helpers_1.actionButton)("⚙️ Settings", "home_settings"), (0, ui_helpers_1.actionButton)("📋 History", "home_history")],
            [(0, ui_helpers_1.actionButton)("🔐 Security", "home_security"), (0, ui_helpers_1.actionButton)("❓ Help", "home_help")],
        ]);
        await bot.editMessageText(text, {
            chat_id: chatId,
            message_id: messageId,
            parse_mode: "Markdown",
            reply_markup: keyboard,
        });
    }
    catch (e) {
        console.error("Error rendering dashboard:", e);
    }
};
exports.renderEnhancedDashboard = renderEnhancedDashboard;
const handleDashboardCallback = async (bot, callbackQuery, data) => {
    const msg = callbackQuery.message;
    const chatId = msg.chat.id;
    const messageId = msg.message_id;
    const username = callbackQuery.from?.username;
    if (!username)
        return;
    const cmd = data.command;
    // Route to respective screens
    if (cmd === "home_buy") {
        // Will be routed in callback.handler.ts to buy flow
        return;
    }
    if (cmd === "home_sell") {
        return;
    }
    if (cmd === "home_watch") {
        return;
    }
    if (cmd === "home_limits") {
        return;
    }
    if (cmd === "home_copy") {
        return;
    }
    // ... other routing
};
exports.handleDashboardCallback = handleDashboardCallback;
