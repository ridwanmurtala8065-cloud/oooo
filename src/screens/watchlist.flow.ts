import TelegramBot, { CallbackQuery, Message } from "node-telegram-bot-api";
import { WatchlistService } from "../services/watchlist.service";
import { UiStateService } from "../services/ui.state.service";
import { TokenService } from "../services/token.metadata";
import { screenRouteCb } from "./home.dashboard";
import { buildKeyboard, actionButton } from "./ui.helpers";
import { WatchlistAlertService } from "../services/watchlist.alert.service";

type WatchUiMode = "ADD_TOKEN" | "SET_PRICE" | "SET_MC";

const shortMint = (m: string) => (m.length > 10 ? `${m.slice(0, 4)}…${m.slice(-4)}` : m);

const safeNum = (v: any) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

export const renderWatchlistScreen = async (
  bot: TelegramBot,
  chatId: number,
  messageId: number,
  username: string
) => {
  const list = await WatchlistService.get(username);

  let text = "👀 *Watchlist*\n\n";

  if (!list.length) {
    text += "You do not have any tokens in your watchlist yet!";
  } else {
    for (const it of list.slice(0, 20)) {
      const mint = it.mint;
      let symbol = (it as any).symbol || "";
      try {
        if (!symbol) {
          const ov = await TokenService.getTokenOverview(mint);
          symbol = (ov as any)?.symbol || "";
        }
      } catch {}
      text += `• 🪙 ${symbol ? symbol : shortMint(mint)}\n`;
    }
    if (list.length > 20) text += `\n… and ${list.length - 20} more`;
  }

  const keyboard = buildKeyboard([
    [actionButton("➕ Add Token", "watch_add")],
    [actionButton("🔔 Check Alerts", "watch_check")],
    [actionButton("🔙 Back", screenRouteCb("HOME_DASHBOARD")), actionButton("🔄 Refresh", screenRouteCb("WATCHLIST"))],
  ]);

  await bot.editMessageText(text, {
    chat_id: chatId,
    message_id: messageId,
    parse_mode: "Markdown",
    reply_markup: keyboard,
  });
};

export const renderWatchTokenScreen = async (
  bot: TelegramBot,
  chatId: number,
  messageId: number,
  username: string,
  mint: string
) => {
  const list = await WatchlistService.get(username);
  const item = list.find((x: any) => x.mint === mint);

  let symbol = item?.symbol || "";
  let price = 0;
  let mc = 0;

  try {
    const ov = await TokenService.getTokenOverview(mint);
    symbol = symbol || (ov as any)?.symbol || "";
    price = safeNum((ov as any)?.price);
    mc = safeNum((ov as any)?.marketCap || (ov as any)?.mc);
  } catch {}

  const priceAlert = safeNum((item as any)?.price_alert);
  const mcAlert = safeNum((item as any)?.mc_alert);

  const text =
    `🪙 *${symbol || shortMint(mint)}*\n` +
    `Mint: \`${mint}\`\n\n` +
    `💵 Price: ${price ? `$${price}` : "N/A"}\n` +
    `📊 Market Cap: ${mc ? `$${Math.round(mc).toLocaleString()}` : "N/A"}\n\n` +
    `🔔 Alerts\n` +
    `• Price Alert: ${priceAlert > 0 ? `$${priceAlert}` : "OFF"}\n` +
    `• MC Alert: ${mcAlert > 0 ? `$${mcAlert}` : "OFF"}`;

  const keyboard = buildKeyboard([
    [actionButton("💵 Set Price Alert", `watch_set_price:mint=${mint}`), actionButton("📊 Set MC Alert", `watch_set_mc:mint=${mint}`)],
    [actionButton("🗑 Remove", `watch_remove:mint=${mint}`), actionButton("🧹 Clear Alerts", `watch_clear:mint=${mint}`)],
    [actionButton("🔙 Back", screenRouteCb("WATCHLIST")), actionButton("🔄 Refresh", `watch_token:mint=${mint}`)],
  ]);

  await bot.editMessageText(text, {
    chat_id: chatId,
    message_id: messageId,
    parse_mode: "Markdown",
    reply_markup: keyboard,
  });
};

export const promptWatchInput = async (
  bot: TelegramBot,
  chatId: number,
  messageId: number,
  title: string,
  cancelCb: string
) => {
  const text = `👀 *Watchlist*\n\n${title}`;

  const keyboard = buildKeyboard([[actionButton("❌ Cancel", cancelCb)]]);

  await bot.editMessageText(text, {
    chat_id: chatId,
    message_id: messageId,
    parse_mode: "Markdown",
    reply_markup: keyboard,
  });
};

export const handleWatchlistCallback = async (
  bot: TelegramBot,
  callbackQuery: CallbackQuery,
  data: any
) => {
  const msg = callbackQuery.message as any;
  const chatId = msg.chat.id;
  const messageId = msg.message_id;
  const username = callbackQuery.from?.username || String(chatId);

  const cmd = data.command;
  if (cmd === "watch_add") {
    await UiStateService.set(username, {
      screen_id: "WATCHLIST",
      chat_id: chatId,
      message_id: messageId,
      context: { mode: "ADD_TOKEN" as WatchUiMode },
    });
    await promptWatchInput(bot, chatId, messageId, "Paste token mint to add:", screenRouteCb("WATCHLIST"));
    return;
  }

  if (cmd === "watch_token") {
    await renderWatchTokenScreen(bot, chatId, messageId, username, data.mint);
    return;
  }

  if (cmd === "watch_remove") {
    await WatchlistService.remove(username, data.mint);
    await renderWatchlistScreen(bot, chatId, messageId, username);
    return;
  }

  if (cmd === "watch_clear") {
    await WatchlistService.setPriceAlert(username, data.mint, 0);
    await WatchlistService.setMcAlert(username, data.mint, 0);
    await renderWatchTokenScreen(bot, chatId, messageId, username, data.mint);
    return;
  }

  if (cmd === "watch_set_price") {
    await UiStateService.set(username, {
      screen_id: "WATCHLIST",
      chat_id: chatId,
      message_id: messageId,
      context: { mode: "SET_PRICE" as WatchUiMode, mint: data.mint },
    });
    await promptWatchInput(bot, chatId, messageId, "Send price alert in USD (e.g. 0.00012):", `watch_token:mint=${data.mint}`);
    return;
  }

  if (cmd === "watch_set_mc") {
    await UiStateService.set(username, {
      screen_id: "WATCHLIST",
      chat_id: chatId,
      message_id: messageId,
      context: { mode: "SET_MC" as WatchUiMode, mint: data.mint },
    });
    await promptWatchInput(bot, chatId, messageId, "Send MC alert in USD (e.g. 500000):", `watch_token:mint=${data.mint}`);
    return;
  }

  if (cmd === "watch_check") {
    await WatchlistAlertService.checkAndNotify(bot, username, chatId);
    return;
  }
};

export const handleWatchlistTextInput = async (bot: TelegramBot, msg: Message): Promise<boolean> => {
  const username = msg.from?.username || String(msg.chat.id);
  const state = await UiStateService.get(username);
  if (!state || state.screen_id !== "WATCHLIST") return false;
  const mode = (state.context as any)?.mode as WatchUiMode;
  if (!mode) return false;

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
    await WatchlistService.add(username, text);

    // attempt to store symbol for nicer list
    let addedSymbol = "";
    try {
      const ov = await TokenService.getTokenOverview(text);
      const symbol = (ov as any)?.symbol || "";
      if (symbol) {
        addedSymbol = symbol;
        // update document symbol
        const WatchlistModel = (await import("../models/watchlist.model")).default;
        await WatchlistModel.updateOne({ username, mint: text }, { $set: { symbol } });
      }
    } catch {}

    await UiStateService.clear(username);
    await renderWatchTokenScreen(bot, chatId, messageId, username, text);
    try {
      await bot.editMessageText(`✅ Added ${addedSymbol || shortMint(text)} to your watchlist`, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown" });
    } catch (e) {
      await bot.sendMessage(chatId, `✅ Added ${addedSymbol || shortMint(text)} to your watchlist`).catch(() => {});
    }
    return true;
  }

  if (!numRe.test(text)) {
    await bot.sendMessage(msg.chat.id, "❌ Please send a number.");
    return true;
  }

  const n = Number(text);
  const mint = (state.context as any)?.mint as string;
  if (!mint) return true;

    if (mode === "SET_PRICE") {
    await WatchlistService.setPriceAlert(username, mint, n);
    try {
      await bot.editMessageText(`🔔 Price alert set: $${n} for ${shortMint(mint)}`, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown" });
    } catch (e) {
      await bot.sendMessage(chatId, `🔔 Price alert set: $${n} for ${shortMint(mint)}`).catch(() => {});
    }
  } else if (mode === "SET_MC") {
    await WatchlistService.setMcAlert(username, mint, n);
    try {
      await bot.editMessageText(`📊 MC alert set: $${n} for ${shortMint(mint)}`, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown" });
    } catch (e) {
      await bot.sendMessage(chatId, `📊 MC alert set: $${n} for ${shortMint(mint)}`).catch(() => {});
    }
  }

  await UiStateService.clear(username);
  await renderWatchTokenScreen(bot, chatId, messageId, username, mint);
  return true;
};