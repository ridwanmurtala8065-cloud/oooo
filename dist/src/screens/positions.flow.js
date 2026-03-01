"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handlePositionsCallbacks = exports.handlePositionsCallback = exports.renderPositionDetail = exports.renderPositionsScreen = void 0;
const home_dashboard_1 = require("./home.dashboard");
const ui_helpers_1 = require("./ui.helpers");
const position_pnl_service_1 = require("../services/position.pnl.service");
const trade_history_1 = require("./trade.history");
const short = (m) => (m.length > 10 ? `${m.slice(0, 4)}…${m.slice(-4)}` : m);
const fmt = (n, d = 2) => (Number.isFinite(n) ? n.toFixed(d) : "0.00");
const renderPositionsScreen = async (bot, chatId, messageId, username) => {
    const summary = await position_pnl_service_1.PositionPnlService.getPortfolioSummary(username);
    const positions = await position_pnl_service_1.PositionPnlService.getAllPositions(username);
    let text = "📊 *Positions*\n\n";
    text += `📊 PnL: *${summary.total_pnl_usd >= 0 ? "✅" : "❌"} $${fmt(summary.total_pnl_usd, 2)}*  (${summary.roi_pct >= 0 ? "+" : ""}${fmt(summary.roi_pct, 2)}%)\n`;
    text += `• Realized: $${fmt(summary.realized_usd, 2)}   • Unrealized: $${fmt(summary.unrealized_usd, 2)}\n\n`;
    if (!positions.length) {
        text += "You do not have any tokens yet!\nStart trading in the Buy menu.";
    }
    else {
        text += "*Your Positions*\n";
        positions.forEach((p, i) => {
            const pnlPct = p.roi_pct;
            const emo = pnlPct >= 0 ? "✅" : "❌";
            text += `\n${i + 1}. 🪙 ${p.symbol} | ${emo} ${fmt(pnlPct, 2)}%`;
        });
    }
    const rows = [
        ...(positions.length
            ? positions.map((p) => [(0, ui_helpers_1.actionButton)(`🪙 ${p.symbol} | ${(p.roi_pct >= 0 ? "✅" : "❌")} ${fmt(p.roi_pct, 2)}%`, `positions_open_by_mint:mint=${p.mint}`)])
            : []),
        [(0, ui_helpers_1.actionButton)("🔙 Back", (0, home_dashboard_1.screenRouteCb)("HOME_DASHBOARD")), (0, ui_helpers_1.actionButton)("🔄 Refresh", (0, home_dashboard_1.screenRouteCb)("POSITIONS"))],
    ];
    await bot.editMessageText(text, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: (0, ui_helpers_1.buildKeyboard)(rows) });
};
exports.renderPositionsScreen = renderPositionsScreen;
const renderPositionDetail = async (bot, chatId, messageId, username, mint) => {
    const p = await position_pnl_service_1.PositionPnlService.getPosition(username, mint);
    const emo = p.total_pnl_usd >= 0 ? "✅" : "❌";
    const text = `🪙 *${p.symbol}*\n\n` +
        `📦 Balance: *${fmt(p.qty, 6)}*\n` +
        `💵 Value: *$${fmt(p.value_usd, 2)}*\n` +
        `🎯 Avg Entry: *$${fmt(p.avg_entry_usd, 6)}*\n` +
        `📈 Current: *$${fmt(p.current_price_usd, 6)}*\n\n` +
        `💰 Realized PnL: *${p.realized_pnl_usd >= 0 ? "✅" : "❌"} $${fmt(p.realized_pnl_usd, 2)}*\n` +
        `🚀 Unrealized PnL: *${p.unrealized_pnl_usd >= 0 ? "✅" : "❌"} $${fmt(p.unrealized_pnl_usd, 2)}*\n` +
        `📊 Total PnL: *${emo} $${fmt(p.total_pnl_usd, 2)}*  (*${fmt(p.roi_pct, 2)}%*)`;
    const rows2 = [
        [(0, ui_helpers_1.actionButton)("Sell 25%", `sell_percent_quick:mint=${mint}:pct=25`), (0, ui_helpers_1.actionButton)("Sell 50%", `sell_percent_quick:mint=${mint}:pct=50`), (0, ui_helpers_1.actionButton)("Sell 100%", `sell_percent_quick:mint=${mint}:pct=100`)],
        [(0, ui_helpers_1.actionButton)("📜 Trade History", `th_page:mint=${mint}:page=0`)],
        [(0, ui_helpers_1.actionButton)("🔙 Back", (0, home_dashboard_1.screenRouteCb)("POSITIONS")), (0, ui_helpers_1.actionButton)("🔄 Refresh", `positions_open_by_mint:mint=${mint}`)],
    ];
    await bot.editMessageText(text, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: (0, ui_helpers_1.buildKeyboard)(rows2) });
};
exports.renderPositionDetail = renderPositionDetail;
const handlePositionsCallback = async (bot, callbackQuery, data) => {
    const msg = callbackQuery.message;
    const chatId = msg.chat.id;
    const messageId = msg.message_id;
    const username = callbackQuery.from?.username;
    if (!username)
        return;
    const cmd = data.command;
    if (cmd === "positions_open_by_mint") {
        return (0, exports.renderPositionDetail)(bot, chatId, messageId, username, String(data.mint || ""));
    }
    // Delegate trade history callbacks
    if (cmd === "th_page" || cmd === "th_noop") {
        if (cmd === "th_noop")
            return;
        return (0, trade_history_1.renderTradeHistory)(bot, chatId, messageId, username, data.mint || undefined, Number(data.page || 0));
    }
};
exports.handlePositionsCallback = handlePositionsCallback;
// Backward-compatible export expected by home.dashboard router
const handlePositionsCallbacks = async (bot, callbackMessage, data) => {
    const chatId = callbackMessage.chat.id;
    const messageId = callbackMessage.message_id;
    const username = callbackMessage.chat.username;
    if (!username)
        return;
    if (data.screen_id === 'POSITIONS') {
        await (0, exports.renderPositionsScreen)(bot, chatId, messageId, username);
        return;
    }
    if (data.screen_id === 'POSITION_DETAIL' && data.mint) {
        await (0, exports.renderPositionDetail)(bot, chatId, messageId, username, String(data.mint));
        return;
    }
};
exports.handlePositionsCallbacks = handlePositionsCallbacks;
