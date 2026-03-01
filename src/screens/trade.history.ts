
import TelegramBot, { CallbackQuery } from "node-telegram-bot-api";
import { PositionPnlService } from "../services/position.pnl.service";
import { screenRouteCb } from "./home.dashboard";
import { buildKeyboard, actionButton } from "./ui.helpers";

const short = (m: string) => (m.length > 10 ? `${m.slice(0, 4)}…${m.slice(-4)}` : m);
const fmt = (n: number, d = 2) => (Number.isFinite(n) ? n.toFixed(d) : "0.00");

export const renderTradeHistory = async (
  bot: TelegramBot,
  chatId: number,
  messageId: number,
  username: string,
  mint?: string,
  page = 0
) => {
  const pageSize = 8;
  const { total, trades, pnlBySig } = await PositionPnlService.getTradeHistory(username, mint, page, pageSize);

  let header = "📜 *Trade History*\n";
  if (mint) header += `Token: *${short(mint)}*\n`;
  header += `\nShowing *${Math.min(total, page * pageSize + 1)}* - *${Math.min(total, page * pageSize + trades.length)}* of *${total}*\n\n`;

  if (!trades.length) {
    header += "No trades yet.";
  } else {
    for (const t of trades as any[]) {
      const side = t.trade_type === "BUY" ? "🟢 BUY" : "🔴 SELL";
      const sol = Number(t.sol_amount || 0);
      const usd = sol * Number(t.sol_price || 0);
      const qty = Number(t.spl_amount || 0);
      const sym = t.mint ? short(String(t.mint)) : "—";
      const pnl = t.trade_type === "SELL" ? Number(pnlBySig[String(t.signature || "")] || 0) : 0;

      header += `${side} *${sym}*\n`;
      header += `• Qty: *${fmt(qty, 4)}*\n`;
      header += `• SOL: *${fmt(sol, 4)}*  (~$${fmt(usd, 2)})\n`;
      if (t.trade_type === "SELL") header += `• PnL: *${pnl >= 0 ? "✅" : "❌"} $${fmt(pnl, 2)}*\n`;
      header += "\n";
    }
  }

  const maxPage = Math.max(0, Math.ceil(total / pageSize) - 1);
  const prevDisabled = page <= 0;
  const nextDisabled = page >= maxPage;

  const rows = [
    [actionButton(prevDisabled ? "⬅️ Prev" : "⬅️ Prev", `th_page:mint=${mint}:page=${Math.max(0, page - 1)}`), actionButton(`${page + 1}/${maxPage + 1}`, "th_noop"), actionButton(nextDisabled ? "Next ➡️" : "Next ➡️", `th_page:mint=${mint}:page=${Math.min(maxPage, page + 1)}`)],
    [ (mint ? { text: "🔙 Back", callback_data: `positions_open_by_mint:mint=${mint}` } : actionButton("🔙 Back", screenRouteCb("HOME_DASHBOARD"))), actionButton("🔄 Refresh", `th_page:mint=${mint}:page=${page}`) ],
  ];

  await bot.editMessageText(header, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: buildKeyboard(rows) });
};

export const handleTradeHistoryCallback = async (bot: TelegramBot, callbackQuery: CallbackQuery, data: any) => {
  const msg = callbackQuery.message as any;
  const chatId = msg.chat.id;
  const messageId = msg.message_id;
  const username = callbackQuery.from?.username;
  if (!username) return;

  const cmd = data.command;
  if (cmd === "th_page") {
    return renderTradeHistory(bot, chatId, messageId, username, data.mint || undefined, Number(data.page || 0));
  }
};
