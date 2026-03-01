import TelegramBot, { CallbackQuery } from "node-telegram-bot-api";
import { UiStateService } from "../services/ui.state.service";
import { UserService } from "../services/user.service";
import { FeeService } from "../services/fee.service";
import { PositionPnlService } from "../services/position.pnl.service";
import { buildKeyboard, actionButton, separatorLine } from "./ui.helpers";

const short = (addr: string) => (addr.length > 12 ? `${addr.slice(0, 6)}…${addr.slice(-4)}` : addr);

export const renderEnhancedDashboard = async (
  bot: TelegramBot,
  chatId: number,
  messageId: number,
  username: string
) => {
  try {
    const user: any = await UserService.findOne({ username });
    if (!user) return;

    const feeRate = user?.referred_by_code ? "0.85%" : "0.9%";
    const pnlSummary = await PositionPnlService.getPortfolioSummary(username);

    let text =
      `*Solana Trading Bot* 🚀\n\n` +
      `👛 *Wallet*\n` +
      `Address: \`${short(user.wallet_address || "")}\` (tap copy)\n` +
      `Balance: *${(user.sol_balance || 0).toFixed(2)}* SOL\n\n` +
      `📊 *Portfolio*\n` +
      `PnL: ${pnlSummary.unrealized_usd >= 0 ? "✅" : "❌"} *$${Math.abs(pnlSummary.unrealized_usd).toFixed(2)}*\n` +
      `Realized: $${pnlSummary.realized_usd.toFixed(2)} | Unrealized: $${pnlSummary.unrealized_usd.toFixed(2)}\n\n` +
      `⚙️ *Settings*\n` +
      `Mode: *${user.mode || "Simple"}* | Fee: *${feeRate}*`;

    const keyboard = buildKeyboard([
      [actionButton("🟢 Buy", "home_buy"), actionButton("🔴 Sell", "home_sell")],
      [actionButton("📈 Watch", "home_watch"), actionButton("📊 Limits", "home_limits"), actionButton("🧠 Copy", "home_copy")],
      [actionButton("💸 Referral", "home_referral"), actionButton("👛 Wallets", "home_wallets")],
      [actionButton("⚙️ Settings", "home_settings"), actionButton("📋 History", "home_history")],
      [actionButton("🔐 Security", "home_security"), actionButton("❓ Help", "home_help")],
    ]);

    await bot.editMessageText(text, {
      chat_id: chatId,
      message_id: messageId,
      parse_mode: "Markdown",
      reply_markup: keyboard,
    });
  } catch (e) {
    console.error("Error rendering dashboard:", e);
  }
};

export const handleDashboardCallback = async (
  bot: TelegramBot,
  callbackQuery: CallbackQuery,
  data: any
) => {
  const msg = callbackQuery.message as any;
  const chatId = msg.chat.id;
  const messageId = msg.message_id;
  const username = callbackQuery.from?.username;
  if (!username) return;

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
