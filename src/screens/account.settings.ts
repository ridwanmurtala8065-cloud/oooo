import TelegramBot, { CallbackQuery, Message } from "node-telegram-bot-api";
import { UiStateService } from "../services/ui.state.service";
import { UserService } from "../services/user.service";
import { WalletService } from "../services/wallet.service";
import { buildKeyboard, actionButton } from "./ui.helpers";
import { screenRouteCb } from "./home.dashboard";

const short = (addr: string) => (addr.length > 12 ? `${addr.slice(0, 6)}…${addr.slice(-4)}` : addr);

export const renderWalletsScreen = async (
  bot: TelegramBot,
  chatId: number,
  messageId: number,
  username: string
) => {
  try {
    const user: any = await UserService.findOne({ username });
    if (!user) return;

    let text =
      `👛 *Wallets*\n\n` +
      `Active:\n` +
      `\`${user.wallet_address || "NONE"}\`\n` +
      `SOL: *${(user.sol_balance || 0).toFixed(2)}*\n\n`;

    const keyboard = buildKeyboard([
      [actionButton("➕ Create", "wallet_create"), actionButton("🔄 Switch", "wallet_switch")],
      [actionButton("🗑 Delete", "wallet_delete"), actionButton("🔙 Back", screenRouteCb("HOME_DASHBOARD"))],
    ]);

    await bot.editMessageText(text, {
      chat_id: chatId,
      message_id: messageId,
      parse_mode: "Markdown",
      reply_markup: keyboard,
    });
  } catch (e) {
    console.error("Error rendering wallets:", e);
  }
};

export const renderSecurityScreen = async (
  bot: TelegramBot,
  chatId: number,
  messageId: number,
  username: string
) => {
  const user: any = await UserService.findOne({ username });
  const hasPIN = !!user?.pin_hash;

  let text =
    `🔐 *Account Security*\n\n` +
    `PIN Status: ${hasPIN ? "✅ *SET*" : "❌ *NOT SET*"}\n\n` +
    `PIN protects:\n` +
    `• Withdrawals\n` +
    `• Private key export\n` +
    `• Wallet deletion`;

  const keyboard = buildKeyboard([
    [actionButton(hasPIN ? "🔄 Change PIN" : "➕ Set PIN", "sec_set_pin")],
    [actionButton("🔙 Back", screenRouteCb("HOME_DASHBOARD"))],
  ]);

  await bot.editMessageText(text, {
    chat_id: chatId,
    message_id: messageId,
    parse_mode: "Markdown",
    reply_markup: keyboard,
  });
};

export const renderSettingsScreen = async (
  bot: TelegramBot,
  chatId: number,
  messageId: number,
  username: string
) => {
  const user: any = await UserService.findOne({ username });

  let text =
    `⚙️ *Settings*\n\n` +
    `🎯 *Speed Mode*\n` +
    `Current: *${user?.trade_mode || "FAST"}*\n\n` +
    `🛡️ *MEV Protection*\n` +
    `Buy: ${user?.mev_buy ? "✅ ON" : "❌ OFF"}\n` +
    `Sell: ${user?.mev_sell ? "✅ ON" : "❌ OFF"}\n\n` +
    `⚡ *Other*\n` +
    `Confirm Trades: ${user?.confirm_trades ? "✅ ON" : "❌ OFF"}\n` +
    `Language: *${user?.language || "English"}*\n` +
    `Mode: *${user?.mode || "Simple"}*`;

  const keyboard = buildKeyboard([
    [actionButton(`⚡ Mode: ${user?.trade_mode || "FAST"}`, "set_mode"), actionButton(`🛡️ MEV Buys: ${user?.mev_buy ? "✅" : "❌"}`, "set_mev_buy")],
    [actionButton(`MEV Sells: ${user?.mev_sell ? "✅" : "❌"}`, "set_mev_sell"), actionButton(`Confirm: ${user?.confirm_trades ? "✅" : "❌"}`, "set_confirm")],
    [actionButton("🎓 Buy Settings", "set_buy"), actionButton("📤 Sell Settings", "set_sell")],
    [actionButton("🔙 Back", screenRouteCb("HOME_DASHBOARD"))],
  ]);

  await bot.editMessageText(text, {
    chat_id: chatId,
    message_id: messageId,
    parse_mode: "Markdown",
    reply_markup: keyboard,
  });
};

export const renderTradeHistoryScreen = async (
  bot: TelegramBot,
  chatId: number,
  messageId: number,
  username: string,
  page: number = 0
) => {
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
    } else {
      for (const t of trades) {
        const side = t.side === "BUY" ? "🟢" : "🔴";
        const symbol = t.token_symbol || t.token_mint.slice(0, 4);
        const pnlEmoji = (t.realized_pnl || 0) >= 0 ? "✅" : "❌";
        text += `${side} ${symbol} • ${t.amount_sol.toFixed(2)}Ø ${pnlEmoji} $${(t.realized_pnl || 0).toFixed(2)}\n`;
      }
    }

    const keyboard = buildKeyboard([
      [
        page > 0 ? actionButton("⬅ Prev", `history_page:${page - 1}`) : actionButton("⬅ Prev", "history_noop"),
        actionButton("➡ Next", `history_page:${page + 1}`),
      ],
      [actionButton("🔙 Back", screenRouteCb("HOME_DASHBOARD"))],
    ]);

    await bot.editMessageText(text, {
      chat_id: chatId,
      message_id: messageId,
      parse_mode: "Markdown",
      reply_markup: keyboard,
    });
  } catch (e) {
    console.error("Error rendering trade history:", e);
  }
};

export const handleWalletsCallback = async (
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

  if (cmd === "wallet_create") {
    const wallet = await WalletService.createWallet(username);
    await bot.sendMessage(chatId, `✅ Wallet created!\n\n\`${wallet.address}\``);
    await renderWalletsScreen(bot, chatId, messageId, username);
    return;
  }

  if (cmd === "wallet_delete") {
    const keyboard = buildKeyboard([[actionButton("✅ Yes Delete", "wallet_delete_confirm"), actionButton("❌ No", "wallet_noop")]]);
    await bot.editMessageText("⚠️ *Confirm delete wallet?*", {
      chat_id: chatId,
      message_id: messageId,
      parse_mode: "Markdown",
      reply_markup: keyboard,
    });
    return;
  }
};

export const handleSecurityCallback = async (
  bot: TelegramBot,
  callbackQuery: CallbackQuery,
  data: any
) => {
  const msg = callbackQuery.message as any;
  const chatId = msg.chat.id;
  const username = callbackQuery.from?.username;
  if (!username) return;

  if (data.command === "sec_set_pin") {
    await UiStateService.set(username, {
      screen_id: "SECURITY",
      chat_id: chatId,
      message_id: msg.message_id,
      context: { mode: "SET_PIN" },
    });
    await bot.sendMessage(chatId, "🔐 Enter 4-digit PIN:");
    return;
  }
};

export const handleSettingsCallback = async (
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

  if (cmd === "set_mode") {
    const modes = ["FAST", "TURBO", "ULTRA", "CUSTOM"];
    const user: any = await UserService.findOne({ username });
    const current = user?.trade_mode || "FAST";
    const idx = modes.indexOf(current);
    const next = modes[(idx + 1) % modes.length];
    await UserService.findAndUpdateOne({ username }, { $set: { trade_mode: next } });
    await renderSettingsScreen(bot, chatId, messageId, username);
    return;
  }

  if (cmd === "set_mev_buy") {
    const user: any = await UserService.findOne({ username });
    await UserService.findAndUpdateOne({ username }, { $set: { mev_buy: !user?.mev_buy } });
    await renderSettingsScreen(bot, chatId, messageId, username);
    return;
  }

  if (cmd === "set_mev_sell") {
    const user: any = await UserService.findOne({ username });
    await UserService.findAndUpdateOne({ username }, { $set: { mev_sell: !user?.mev_sell } });
    await renderSettingsScreen(bot, chatId, messageId, username);
    return;
  }

  if (cmd === "set_confirm") {
    const user: any = await UserService.findOne({ username });
    await UserService.findAndUpdateOne({ username }, { $set: { confirm_trades: !user?.confirm_trades } });
    await renderSettingsScreen(bot, chatId, messageId, username);
    return;
  }
};

export const handleSecurityText = async (
  bot: TelegramBot,
  msg: Message,
  username: string
) => {
  const ui = await UiStateService.get(username);
  if (!ui || ui.screen_id !== "SECURITY") return false;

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

    await UserService.findAndUpdateOne({ username }, { $set: { pin_hash: pinHash } });
    await bot.sendMessage(chatId, "✅ PIN set successfully!");
    await UiStateService.clear(username);
    return true;
  }

  return false;
};
