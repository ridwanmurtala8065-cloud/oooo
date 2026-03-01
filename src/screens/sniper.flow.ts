import TelegramBot, { CallbackQuery } from "node-telegram-bot-api";
import { buildKeyboard, actionButton } from "./ui.helpers";
import { screenRouteCb } from "./home.dashboard";
import { SniperService } from "../services/sniper.service";
import { UiStateService } from "../services/ui.state.service";

const editOrSend = async (bot: TelegramBot, chatId: number, messageId: number, text: string, keyboard: any) => {
  try {
    await bot.editMessageText(text, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: keyboard });
  } catch (e) {
    await bot.sendMessage(chatId, text, { parse_mode: "Markdown", reply_markup: keyboard });
  }
};

export const renderSniperScreen = async (bot: TelegramBot, chatId: number, messageId: number, username: string) => {
  const text = [
    "🎯 *Sniper Mode*",
    "",
    "Quick sniper will attempt a fast buy at best available price.",
    "Custom sniper allows specifying mint, size and slippage.",
    "",
    "_Use with caution — high risk feature._",
  ].join("\n");

  const keyboard = buildKeyboard([
    [actionButton("⚡ Quick Sniper", "sniper_quick"), actionButton("✍️ Custom Sniper", "sniper_custom")],
    [actionButton("⬅️ Back", screenRouteCb("HOME_DASHBOARD"))],
  ]);

  await editOrSend(bot, chatId, messageId, text, keyboard);
};

export const handleSniperCallbacks = async (bot: TelegramBot, callbackQuery: CallbackQuery, data: any) => {
  const msg = callbackQuery.message as any;
  const chatId = msg.chat.id;
  const username = callbackQuery.from?.username;
  const cmd = data.command || "";

  if (!username) {
    await bot.answerCallbackQuery(callbackQuery.id || "", { text: "Username required" }).catch(() => {});
    return;
  }

  if (cmd === "sniper_quick") {
    await bot.answerCallbackQuery(callbackQuery.id || "", { text: "Starting quick sniper..." }).catch(() => {});
    const res = await SniperService.startQuickSniper(username);
    await bot.sendMessage(chatId, res.success ? `✅ Sniper started` : `❌ ${res.message}`);
    return;
  }

  if (cmd === "sniper_custom") {
    // Enter custom sniper flow: ask for parameters
    await UiStateService.set(username, { screen_id: "SNIPER", chat_id: chatId, message_id: msg.message_id, context: { mode: "CUSTOM_PARAMS" } });
    await bot.sendMessage(chatId, "✍️ Enter custom sniper params as JSON (example: {\"mint\":\"...\",\"size\":0.5,\"slippage\":1})");
    return;
  }

  if (cmd === "sniper_back") {
    await bot.editMessageText("⬅️ Returning to dashboard...", { chat_id: chatId, message_id: msg.message_id }).catch(() => {});
    return;
  }
};

export const handleSniperText = async (bot: TelegramBot, msg: any, username: string) => {
  const ui = await UiStateService.get(username);
  if (!ui || ui.screen_id !== "SNIPER") return false;

  const mode = ui.context?.mode;
  const chatId = ui.chat_id;
  const text = (msg.text || "").trim();

  if (mode === "CUSTOM_PARAMS") {
    try {
      const params = JSON.parse(text);
      await bot.sendMessage(chatId, "⏳ Starting custom sniper...");
      const res = await SniperService.startCustomSniper(username, params);
      await bot.sendMessage(chatId, res.success ? "✅ Custom sniper started" : `❌ ${res.message}`);
      await UiStateService.clear(username);
    } catch (e) {
      await bot.sendMessage(chatId, "❌ Invalid JSON. Try again or send /cancel.");
    }
    return true;
  }

  return false;
};

export default renderSniperScreen;
