"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleTradeHistoryCallback = exports.renderTradeHistory = void 0;
const position_pnl_service_1 = require("../services/position.pnl.service");
const home_dashboard_1 = require("./home.dashboard");
const ui_helpers_1 = require("./ui.helpers");
const short = (m) => (m.length > 10 ? `${m.slice(0, 4)}…${m.slice(-4)}` : m);
const fmt = (n, d = 2) => (Number.isFinite(n) ? n.toFixed(d) : "0.00");
const renderTradeHistory = async (bot, chatId, messageId, username, mint, page = 0) => {
    const pageSize = 8;
    const { total, trades, pnlBySig } = await position_pnl_service_1.PositionPnlService.getTradeHistory(username, mint, page, pageSize);
    let header = "📜 *Trade History*\n";
    if (mint)
        header += `Token: *${short(mint)}*\n`;
    header += `\nShowing *${Math.min(total, page * pageSize + 1)}* - *${Math.min(total, page * pageSize + trades.length)}* of *${total}*\n\n`;
    if (!trades.length) {
        header += "No trades yet.";
    }
    else {
        for (const t of trades) {
            const side = t.trade_type === "BUY" ? "🟢 BUY" : "🔴 SELL";
            const sol = Number(t.sol_amount || 0);
            const usd = sol * Number(t.sol_price || 0);
            const qty = Number(t.spl_amount || 0);
            const sym = t.mint ? short(String(t.mint)) : "—";
            const pnl = t.trade_type === "SELL" ? Number(pnlBySig[String(t.signature || "")] || 0) : 0;
            header += `${side} *${sym}*\n`;
            header += `• Qty: *${fmt(qty, 4)}*\n`;
            header += `• SOL: *${fmt(sol, 4)}*  (~$${fmt(usd, 2)})\n`;
            if (t.trade_type === "SELL")
                header += `• PnL: *${pnl >= 0 ? "✅" : "❌"} $${fmt(pnl, 2)}*\n`;
            header += "\n";
        }
    }
    const maxPage = Math.max(0, Math.ceil(total / pageSize) - 1);
    const prevDisabled = page <= 0;
    const nextDisabled = page >= maxPage;
    const rows = [
        [(0, ui_helpers_1.actionButton)(prevDisabled ? "⬅️ Prev" : "⬅️ Prev", `th_page:mint=${mint}:page=${Math.max(0, page - 1)}`), (0, ui_helpers_1.actionButton)(`${page + 1}/${maxPage + 1}`, "th_noop"), (0, ui_helpers_1.actionButton)(nextDisabled ? "Next ➡️" : "Next ➡️", `th_page:mint=${mint}:page=${Math.min(maxPage, page + 1)}`)],
        [(mint ? { text: "🔙 Back", callback_data: `positions_open_by_mint:mint=${mint}` } : (0, ui_helpers_1.actionButton)("🔙 Back", (0, home_dashboard_1.screenRouteCb)("HOME_DASHBOARD"))), (0, ui_helpers_1.actionButton)("🔄 Refresh", `th_page:mint=${mint}:page=${page}`)],
    ];
    await bot.editMessageText(header, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: (0, ui_helpers_1.buildKeyboard)(rows) });
};
exports.renderTradeHistory = renderTradeHistory;
const handleTradeHistoryCallback = async (bot, callbackQuery, data) => {
    const msg = callbackQuery.message;
    const chatId = msg.chat.id;
    const messageId = msg.message_id;
    const username = callbackQuery.from?.username;
    if (!username)
        return;
    const cmd = data.command;
    if (cmd === "th_page") {
        return (0, exports.renderTradeHistory)(bot, chatId, messageId, username, data.mint || undefined, Number(data.page || 0));
    }
};
exports.handleTradeHistoryCallback = handleTradeHistoryCallback;
