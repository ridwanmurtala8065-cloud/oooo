import TelegramBot, { InlineKeyboardMarkup } from "node-telegram-bot-api";
import { ScreenId, screenRouteCb } from "./home.dashboard";
import { WalletService } from "../services/wallet.service";
import { buildKeyboard, actionButton } from "./ui.helpers";
import { UiStateService } from "../services/ui.state.service";
import { PinService } from "../services/pin.service";

const editOrSend = async (
  bot: TelegramBot,
  chatId: number,
  messageId: number,
  text: string,
  keyboard: InlineKeyboardMarkup
) => {
  try {
    await bot.editMessageText(text, {
      chat_id: chatId,
      message_id: messageId,
      parse_mode: "Markdown",
      reply_markup: keyboard,
      disable_web_page_preview: true,
    });
  } catch {
    await bot.sendMessage(chatId, text, {
      parse_mode: "Markdown",
      reply_markup: keyboard,
      disable_web_page_preview: true,
    });
  }
};

const short = (a: string) => (a ? `${a.slice(0, 4)}...${a.slice(-4)}` : "—");


export const renderWalletDeleteSelection = async (
  bot: TelegramBot,
  chatId: number,
  messageId: number,
  username: string
) => {
  const { wallets, activeId } = await WalletService.getWallets(username);

  const rows: any[] = [];
  rows.push(...wallets.filter((w) => wallets.length > 1).map((w) => [actionButton(`${w.id === activeId ? "✅ Active" : "🗑 Delete"} • ${w.name} (${short(w.address)})`, `cmd:wallet_delete_do:walletId=${w.id}`)]));
  rows.push([actionButton("🔙 Back", screenRouteCb("WALLETS", "OPEN")), actionButton("🔄 Refresh", "wallet_delete_open")]);

  await editOrSend(bot, chatId, messageId, `🗑 *Delete Wallet*\n\nSelect a wallet to delete:`, buildKeyboard(rows));
};

export const renderWalletsScreen = async (
  bot: TelegramBot,
  chatId: number,
  messageId: number,
  username: string
) => {
  const { wallets, activeId } = await WalletService.getWallets(username);
  const active = wallets.find((w) => w.id === activeId) || wallets[0];

  const lines = wallets.map((w, i) => {
    const mark = w.id === active?.id ? "✅" : "▫️";
    return `${mark} ${i + 1}. *${w.name}* — \`${short(w.address)}\``;
  });

  const text = [
    "👛 *Wallets*",
    "",
    `Active: \`${active?.address || "—"}\``,
    "",
    lines.length ? lines.join("\n") : "_No wallets found_",
    "",
    "_Press & hold any address to copy it_",
  ].join("\n");

  const rows2: any[] = [
    [actionButton("➖ Copy Active Address", "wallet_copy")],
    [actionButton("➕ Create Wallet", screenRouteCb("WALLETS", "CREATE"))],
    [actionButton("🔄 Switch Wallet", screenRouteCb("WALLETS", "SWITCH"))],
    [actionButton("📤 Export Private Key", screenRouteCb("WALLETS", "EXPORT"))],
    [actionButton("🗑 Delete Wallet", screenRouteCb("WALLETS", "DELETE"))],
    [actionButton("🔐 Set/Change PIN", screenRouteCb("WALLETS", "PIN"))],
    [actionButton("🔙 Back", screenRouteCb("HOME_DASHBOARD")), actionButton("🔄 Refresh", screenRouteCb("WALLETS", "REFRESH"))],
  ];

  await editOrSend(bot, chatId, messageId, text, buildKeyboard(rows2));
};

export const handleWalletsCallbacks = async (
  bot: TelegramBot,
  callbackMessage: TelegramBot.Message,
  data: { screen_id: ScreenId; action?: string; [k: string]: any }
) => {
  const chatId = callbackMessage.chat.id;
  const messageId = callbackMessage.message_id;
  const username = callbackMessage.chat.username;
  if (!username) return;

  const action = (data.action || "OPEN").toUpperCase();

  if (action === "OPEN" || action === "REFRESH") {
    await renderWalletsScreen(bot, chatId, messageId, username);
    return;
  }

  if (action === "CREATE") {
    const w = await WalletService.createWallet(username, "Wallet");
    await renderWalletsScreen(bot, chatId, messageId, username);
    await bot.sendMessage(chatId, `✅ New wallet created\n\nAddress: \`${w.address}\``, { parse_mode: "Markdown" });
    return;
  }

  if (action === "SWITCH") {
    const { wallets, activeId } = await WalletService.getWallets(username);
    const rows3: any[] = [];
    rows3.push(...wallets.map((w) => [actionButton(`${w.id === activeId ? "✅" : "▫️"} ${w.name} (${short(w.address)})`, `cmd:wallet_switch:walletId=${w.id}`)]));
    rows3.push([actionButton("🔙 Back", screenRouteCb("WALLETS", "OPEN")), actionButton("🔄 Refresh", screenRouteCb("WALLETS", "SWITCH"))]);
    await editOrSend(bot, chatId, messageId, "🔄 *Switch Wallet*\n\nSelect a wallet:", buildKeyboard(rows3));
    return;
  }

  if (action === "PIN") {
    await UiStateService.set(username, {
      screen_id: "PIN_SET",
      chat_id: chatId,
      message_id: messageId,
      context: {},
    });
    await bot.sendMessage(chatId, "🔐 Send your new PIN (4+ digits).");
    return;
  }

  // Export/Delete require PIN
  if (action === "EXPORT" || action === "DELETE") {
    const isSet = await PinService.isSet(username);
    if (!isSet) {
      await bot.sendMessage(chatId, "🔐 You need to set a PIN first. Use *Set/Change PIN*.", { parse_mode: "Markdown" });
      await renderWalletsScreen(bot, chatId, messageId, username);
      return;
    }

    await UiStateService.set(username, {
      screen_id: "PIN_PROMPT",
      chat_id: chatId,
      message_id: messageId,
      context: { next: action === "DELETE" ? "DELETE_SELECT" : action },
    });

    await bot.sendMessage(chatId, "🔑 Enter your PIN to continue:");
    return;
  }

  await renderWalletsScreen(bot, chatId, messageId, username);
};