
import TelegramBot, { CallbackQuery } from "node-telegram-bot-api";
import { screenRouteCb } from "./home.dashboard";
import { buildKeyboard, actionButton } from "./ui.helpers";
import { PositionPnlService } from "../services/position.pnl.service";
import { renderTradeHistory } from "./trade.history";

const short = (m: string) => (m.length > 10 ? `${m.slice(0, 4)}…${m.slice(-4)}` : m);
const fmt = (n: number, d = 2) => (Number.isFinite(n) ? n.toFixed(d) : "0.00");

export const renderPositionsScreen = async (bot: TelegramBot, chatId: number, messageId: number, username: string) => {
  const summary = await PositionPnlService.getPortfolioSummary(username);
  const positions = await PositionPnlService.getAllPositions(username);

  let text = "📊 *Positions*\n\n";
  text += `📊 PnL: *${summary.total_pnl_usd >= 0 ? "✅" : "❌"} $${fmt(summary.total_pnl_usd, 2)}*  (${summary.roi_pct >= 0 ? "+" : ""}${fmt(summary.roi_pct, 2)}%)\n`;
  text += `• Realized: $${fmt(summary.realized_usd, 2)}   • Unrealized: $${fmt(summary.unrealized_usd, 2)}\n\n`;
  if (!positions.length) {
    text += "You do not have any tokens yet!\nStart trading in the Buy menu.";
  } else {
    text += "*Your Positions*\n";
    positions.forEach((p, i) => {
      const pnlPct = p.roi_pct;
      const emo = pnlPct >= 0 ? "✅" : "❌";
      text += `\n${i + 1}. 🪙 ${p.symbol} | ${emo} ${fmt(pnlPct, 2)}%`;
    });
  }

  const rows: any[] = [
    ...(positions.length
      ? positions.map((p) => [actionButton(`🪙 ${p.symbol} | ${(p.roi_pct >= 0 ? "✅" : "❌")} ${fmt(p.roi_pct, 2)}%`, `positions_open_by_mint:mint=${p.mint}`)])
      : []),
    [actionButton("🔙 Back", screenRouteCb("HOME_DASHBOARD")), actionButton("🔄 Refresh", screenRouteCb("POSITIONS"))],
  ];

  await bot.editMessageText(text, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: buildKeyboard(rows) });
};

export const renderPositionDetail = async (bot: TelegramBot, chatId: number, messageId: number, username: string, mint: string) => {
  const p = await PositionPnlService.getPosition(username, mint);

  const emo = p.total_pnl_usd >= 0 ? "✅" : "❌";
  const text =
    `🪙 *${p.symbol}*\n\n` +
    `📦 Balance: *${fmt(p.qty, 6)}*\n` +
    `💵 Value: *$${fmt(p.value_usd, 2)}*\n` +
    `🎯 Avg Entry: *$${fmt(p.avg_entry_usd, 6)}*\n` +
    `📈 Current: *$${fmt(p.current_price_usd, 6)}*\n\n` +
    `💰 Realized PnL: *${p.realized_pnl_usd >= 0 ? "✅" : "❌"} $${fmt(p.realized_pnl_usd, 2)}*\n` +
    `🚀 Unrealized PnL: *${p.unrealized_pnl_usd >= 0 ? "✅" : "❌"} $${fmt(p.unrealized_pnl_usd, 2)}*\n` +
    `📊 Total PnL: *${emo} $${fmt(p.total_pnl_usd, 2)}*  (*${fmt(p.roi_pct, 2)}%*)`;

  const rows2: any[] = [
    [actionButton("Sell 25%", `sell_percent_quick:mint=${mint}:pct=25`), actionButton("Sell 50%", `sell_percent_quick:mint=${mint}:pct=50`), actionButton("Sell 100%", `sell_percent_quick:mint=${mint}:pct=100`)],
    [actionButton("📜 Trade History", `th_page:mint=${mint}:page=0`)],
    [actionButton("🔙 Back", screenRouteCb("POSITIONS")), actionButton("🔄 Refresh", `positions_open_by_mint:mint=${mint}`)],
  ];

  await bot.editMessageText(text, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: buildKeyboard(rows2) });
};

export const handlePositionsCallback = async (bot: TelegramBot, callbackQuery: CallbackQuery, data: any) => {
  const msg = callbackQuery.message as any;
  const chatId = msg.chat.id;
  const messageId = msg.message_id;
  const username = callbackQuery.from?.username;
  if (!username) return;

  const cmd = data.command;
  if (cmd === "positions_open_by_mint") {
    return renderPositionDetail(bot, chatId, messageId, username, String(data.mint || ""));
  }

  // Delegate trade history callbacks
  if (cmd === "th_page" || cmd === "th_noop") {
    if (cmd === "th_noop") return;
    return renderTradeHistory(bot, chatId, messageId, username, data.mint || undefined, Number(data.page || 0));
  }
};


// Backward-compatible export expected by home.dashboard router
export const handlePositionsCallbacks = async (bot: any, callbackMessage: any, data: any) => {
  const chatId = callbackMessage.chat.id;
  const messageId = callbackMessage.message_id;
  const username = callbackMessage.chat.username;
  if (!username) return;

  if (data.screen_id === 'POSITIONS') {
    await renderPositionsScreen(bot, chatId, messageId, username);
    return;
  }
  if (data.screen_id === 'POSITION_DETAIL' && (data as any).mint) {
    await renderPositionDetail(bot, chatId, messageId, username, String((data as any).mint));
    return;
  }
};
