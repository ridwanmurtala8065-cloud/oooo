import TelegramBot, { InlineKeyboardMarkup } from "node-telegram-bot-api";
import { buildKeyboard, actionButton } from "./ui.helpers";
import { ScreenId } from "./home.dashboard";
import { UiStateService } from "../services/ui.state.service";
import { UserService } from "../services/user.service";
import { UserTradeSettingService, GasFeeEnum } from "../services/user.trade.setting.service";
import { UserUiPrefService, LanguageCode, PriorityMode } from "../services/user.ui.pref.service";
import { FEE_EXPLANATION, CUSTOM_AMOUNT_HELP } from "../services/fee.explanation";

const SETTINGS_SCREEN: ScreenId = "SETTINGS";

const modeToGas = (mode: PriorityMode): GasFeeEnum => {
  switch (mode) {
    case "Fast":
      return GasFeeEnum.LOW;
    case "Turbo":
      return GasFeeEnum.MEDIUM;
    case "Ultra":
      return GasFeeEnum.HIGH;
    case "Custom":
      return GasFeeEnum.CUSTOM;
    default:
      return GasFeeEnum.LOW;
  }
};

const gasToMode = (gas: GasFeeEnum): PriorityMode => {
  switch (gas) {
    case GasFeeEnum.LOW:
      return "Fast";
    case GasFeeEnum.MEDIUM:
      return "Turbo";
    case GasFeeEnum.HIGH:
      return "Ultra";
    case GasFeeEnum.CUSTOM:
      return "Custom";
    default:
      return "Fast";
  }
};

const boolDot = (v: boolean) => (v ? "🟢" : "🔴");

const fmtSol = (v?: number) => {
  const n = typeof v === "number" && Number.isFinite(v) ? v : 0;
  if (n === 0) return "0";
  if (n >= 1) return n.toFixed(2);
  if (n >= 0.1) return n.toFixed(3);
  return n.toFixed(4);
};

const langLabel = (code: LanguageCode) => {
  switch (code) {
    case "en":
      return "English";
    case "zh":
      return "中文";
    case "ru":
      return "Русский";
    case "ko":
      return "한국어";
    case "ja":
      return "日本語";
    case "id":
      return "Bahasa Indonesia";
    default:
      return "English";
  }
};

export const renderSettingsScreen = async (
  bot: TelegramBot,
  chatId: number,
  messageId: number,
  username: string
) => {
  const prefs = await UserUiPrefService.get(username);

  // Try to sync mode with existing gas settings if present
  const gas = await UserTradeSettingService.getGas(username);
  const mode = gasToMode(gas.gas);
  if (mode !== prefs.priority_mode) {
    await UserUiPrefService.set(username, { priority_mode: mode });
  }

  // Pro mode layout (advanced_mode ON)
  if (prefs.advanced_mode) {
    const priorityText =
      prefs.priority_mode === "Custom"
        ? `Custom (${fmtSol(prefs.custom_priority_fee_sol)} SOL)`
        : prefs.priority_mode;

    const text =
      [
        "⚙️ *Settings (Pro)*",
        "",
        `⚡ *Priority Fees:* ${priorityText}`,
        `🛡 *MEV Protect:* Buys ${boolDot(prefs.mev_protect_buys)} | Sells ${boolDot(prefs.mev_protect_sells)}`,
        `💸 *MEV Tip:* ${fmtSol(prefs.mev_tip_sol)} SOL`,
        "",
        `🧾 Confirm Trades: ${boolDot(prefs.confirm_trades)}`,
        `🛑 Sell Protection: ${boolDot(prefs.sell_protection)}`,
        `👁️ Show Tokens: ${boolDot(prefs.show_tokens)}`,
        "",
        `🌍 Language: *${langLabel(prefs.language)}*`,
      ].join("\n");

    const kb: InlineKeyboardMarkup = buildKeyboard([
      [actionButton(`⚡ Fast ${prefs.priority_mode === "Fast" ? "✅" : ""}`.trim(), "set_fast"), actionButton(`⚡ Turbo ${prefs.priority_mode === "Turbo" ? "✅" : ""}`.trim(), "set_turbo")],
      [actionButton(`⚡ Ultra ${prefs.priority_mode === "Ultra" ? "✅" : ""}`.trim(), "set_ultra"), actionButton(`✏️ Custom ${prefs.priority_mode === "Custom" ? "✅" : ""}`.trim(), "set_custom_priority")],
      [actionButton(`🛡 MEV Buys ${prefs.mev_protect_buys ? "✅" : ""}`.trim(), "toggle_mev_buys"), actionButton(`🛡 MEV Sells ${prefs.mev_protect_sells ? "✅" : ""}`.trim(), "toggle_mev_sells")],
      [actionButton("✏️ MEV Tip", "custom_mev_tip"), actionButton(`💸 ${fmtSol(prefs.mev_tip_sol)} SOL`, "custom_mev_tip")],
      [actionButton(`🧾 Confirm ${prefs.confirm_trades ? "✅" : ""}`.trim(), "toggle_confirm"), actionButton(`🛑 Protect ${prefs.sell_protection ? "✅" : ""}`.trim(), "toggle_protect")],
      [actionButton(`👁️ Show Tokens ${prefs.show_tokens ? "✅" : ""}`.trim(), "toggle_show_tokens")],
      [actionButton(`🌍 ${langLabel(prefs.language)}`, "lang_menu"), actionButton(`🎚 ${prefs.advanced_mode ? "Advanced" : "Simple"} →`, "toggle_advanced")],
      [actionButton("🔄 Refresh", "refresh_settings"), actionButton("⬅️ Back", "home_dashboard")],
    ]);

    await bot.editMessageText(text, {
      chat_id: chatId,
      message_id: messageId,
      parse_mode: "Markdown",
      reply_markup: kb,
    }).catch((err) => {
      // Ignore "message is not modified" errors
      if (err.message && err.message.includes("message is not modified")) {
        console.log(`[SETTINGS] Message not modified (expected)`);
        return;
      }
      throw err;
    });
    return;
  }

  const text = [
    "⚙️ *Coin Hunter Settings*",
    "",
    `${boolDot(prefs.mev_protect_buys)} 🛡 MEV Protect (Buys)`,
    `${boolDot(prefs.mev_protect_sells)} 🛡 MEV Protect (Sells)`,
    "",
    `${boolDot(prefs.confirm_trades)} ✅ Confirm Trades`,
    `${boolDot(prefs.sell_protection)} 🧯 Sell Protection`,
    `${boolDot(prefs.show_tokens)} 👁 Show/Hide Tokens`,
    "",
    `🌍 Language: *${langLabel(prefs.language)}*`,
    `🎚 Mode: *${prefs.advanced_mode ? "Advanced" : "Simple"}*`,
  ].join("\n");

  const kb: InlineKeyboardMarkup = buildKeyboard([
    [actionButton(`${boolDot(prefs.mev_protect_buys)} MEV Protect (Buys)`, "toggle_mev_buys"), actionButton(`${boolDot(prefs.mev_protect_sells)} MEV Protect (Sells)`, "toggle_mev_sells")],
    [actionButton(`${boolDot(prefs.confirm_trades)} Confirm Trades`, "toggle_confirm"), actionButton(`${boolDot(prefs.sell_protection)} Sell Protection`, "toggle_protect")],
    [actionButton(`${boolDot(prefs.show_tokens)} Show/Hide Tokens`, "toggle_show_tokens")],
    [actionButton(`🌍 ${langLabel(prefs.language)}`, "open_lang"), actionButton(`🎚 ${prefs.advanced_mode ? "Advanced" : "Simple"} →`, "toggle_advanced")],
    [actionButton("🔙 Back", "home_dashboard"), actionButton("🔄 Refresh", "refresh_settings")],
  ]);

  await bot.editMessageText(text, {
    chat_id: chatId,
    message_id: messageId,
    parse_mode: "Markdown",
    reply_markup: kb,
    disable_web_page_preview: true,
  }).catch((err) => {
    // Ignore "message is not modified" errors
    if (err && err.message && err.message.includes("message is not modified")) {
      console.log(`[SETTINGS] Message not modified (expected)`);
      return;
    }
    throw err;
  });

  await UiStateService.set(username, { screen_id: SETTINGS_SCREEN, chat_id: chatId, message_id: messageId, context: { awaiting: null } });
};

const renderLanguagePicker = async (bot: TelegramBot, chatId: number, messageId: number, username: string) => {
  const prefs = await UserUiPrefService.get(username);
  const langs: LanguageCode[] = ["en", "zh", "ru", "ko", "ja", "id"];
  const choices = [
    [
      { code: "en" as LanguageCode, label: "English" },
      { code: "zh" as LanguageCode, label: "中文" },
    ],
    [
      { code: "ru" as LanguageCode, label: "Русский" },
      { code: "ko" as LanguageCode, label: "한국어" },
    ],
    [
      { code: "ja" as LanguageCode, label: "日本語" },
      { code: "id" as LanguageCode, label: "Bahasa Indonesia" },
    ],
  ];

  const kb = buildKeyboard([
    ...choices.map((r) => r.map((x) => actionButton(`${prefs.language === x.code ? "✅ " : ""}${x.label}`, `lang_${x.code}`))),
    [actionButton("🔙 Back", "scr_settings"), actionButton("🔄 Refresh", "scr_settings")],
  ]);

  await bot.editMessageText("🌍 *Language*\n\nSelect your preferred language.", {
    chat_id: chatId,
    message_id: messageId,
    parse_mode: "Markdown",
    reply_markup: kb,
  }).catch((err) => {
    // Ignore "message is not modified" errors
    if (err.message && err.message.includes("message is not modified")) {
      console.log(`[SETTINGS] Message not modified (expected)`);
      return;
    }
    throw err;
  });
};

export const handleSettingsCallbacks = async (
  bot: TelegramBot,
  callbackMessage: TelegramBot.Message,
  data: { screen_id: ScreenId; action?: string; [k: string]: any }
) => {
  const chatId = callbackMessage.chat.id;
  const messageId = callbackMessage.message_id;

  const user = await UserService.findOne({ chat_id: String(chatId) });
  const username = user?.username;
  if (!username) return;

  const action = data.action ?? "OPEN";

  if (action === "OPEN" || action === "REFRESH") {
    await renderSettingsScreen(bot, chatId, messageId, username);
    return;
  }

  if (action === "OPEN_LANG") {
    await renderLanguagePicker(bot, chatId, messageId, username);
    return;
  }

  if (action === "SET_LANG") {
    const lang = data.lang as LanguageCode;
    await UserUiPrefService.set(username, { language: lang });
    await renderSettingsScreen(bot, chatId, messageId, username);
    return;
  }

  if (action === "SET_MODE") {
    const mode = (data.mode as PriorityMode) ?? "Fast";
    await UserUiPrefService.set(username, { priority_mode: mode });

    const gas = modeToGas(mode);
    if (gas !== GasFeeEnum.CUSTOM) {
      await UserTradeSettingService.setGas(username, { gas });
    }
    await renderSettingsScreen(bot, chatId, messageId, username);
    return;
  }

  if (action === "CUSTOM_PRIORITY") {
    await UserUiPrefService.set(username, { priority_mode: "Custom" });
    await UiStateService.set(username, {
      screen_id: SETTINGS_SCREEN,
      chat_id: chatId,
      message_id: messageId,
      context: { awaiting: "custom_priority_fee" },
    });

    await bot.editMessageText("✏️ *Custom Priority Fee*\n\nSend a number in SOL (example: `0.0015`).\n\nThis affects priority/gas settings.", { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: buildKeyboard([[actionButton("🔙 Back", "scr_settings")]]) });
    return;
  }

  if (action === "CUSTOM_MEV_TIP") {
    await UiStateService.set(username, {
      screen_id: SETTINGS_SCREEN,
      chat_id: chatId,
      message_id: messageId,
      context: { awaiting: "custom_mev_tip" },
    });

    await bot.editMessageText("🛡️ *MEV Tip (Pro)*\n\nSend a number in SOL (example: `0.002`).\n\nThis is used when *MEV Protect* is enabled.", { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: buildKeyboard([[actionButton("🔙 Back", "scr_settings")]]) });
    return;
  }

  if (action === "CUSTOM_AMOUNTS") {
    const user = await UserService.findOne({ username });
    const customBuy = user?.custom_buy_amount || "0";
    const customSell = user?.custom_sell_percent || "100";
    
    const text = [
      "💵 *Custom Trading Amounts*",
      "━━━━━━━━━━━━━━━━━━━",
      "",
      "🔵 *Buy Amount (SOL)*",
      `Current: ${customBuy} SOL`,
      "Enter custom buy amount outside preset buttons.",
      "",
      "📊 *Sell Percentage (%)*",
      `Current: ${customSell}%`,
      "Enter % of holdings to sell (0-100%).",
    ].join("\n");
    
    const kb = buildKeyboard([
      [actionButton("✏️ Set Buy Amount", "set_custom_buy"), actionButton("✏️ Set Sell %", "set_custom_sell")],
      [actionButton("ℹ️ How to use", "custom_amounts_help"), actionButton("🔙 Back", "scr_settings")],
    ]);
    
    await bot.editMessageText(text, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: kb });
    return;
  }

  if (action === "FEE_INFO") {
    const text = [
      "💰 *How Fees Work*",
      "",
      "📊 *Component Breakdown:*",
      "",
      "⚡ *Priority Fee* (Gas)",
      "Paid to Solana validators for transaction confirmation",
      "LOW: 0.005 SOL | MED: 0.02 SOL | HIGH: 0.05 SOL",
      "",
      "🛡️ *Jito MEV Protection*",
      "Prevents sandwich attacks on your trade",
      "LIGHT: 0.0015 SOL | SAFE: 0.0045 SOL | TURBO: 0.0075 SOL",
      "",
      "🎁 *Platform Cashback*",
      "Earn cashback on every trade (1-2% varies)",
      "",
      "👥 *Referral Rewards*",
      "Earn referral bonuses when others use your code",
      "",
      "💡 *Total Cost* = Priority + Jito",
      "Example: 0.005 + 0.0045 = 0.0095 SOL per trade",
    ].join("\n");
    const kb = buildKeyboard([[actionButton("🔙 Back", "scr_settings")]]);
    await bot.editMessageText(text, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: kb });
    return;
  }

  if (action === "FEE_INFO_DETAILED") {
    const text = [
      "📖 *Fee Details*",
      "",
      "*How Cashback Works:*",
      "• Earn 1-2% cashback on every trade",
      "• Automatically credited to your account",
      "• Withdraw anytime with no minimum",
      "",
      "*How Referral Works:*",
      "• Share your referral link",
      "• Earn commissions from referred users",
      "• Lifetime rewards on their trades",
    ].join("\n");
    const kb = buildKeyboard([[actionButton("🔙 Back", "fee_info")]]);
    await bot.editMessageText(text, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: kb });
    return;
  }

  if (action === "FEE_INFO_RECOMMENDED") {
    const text = [
      "✅ *Recommended Setup*",
      "",
      "📊 *For Regular Traders:*",
      "Priority: MEDIUM (0.02 SOL)",
      "MEV: SAFE (0.0045 SOL)",
      "Total: ~0.0245 SOL per trade",
      "",
      "🚀 *For Fast Execution:*",
      "Priority: HIGH (0.05 SOL)",
      "MEV: TURBO (0.0075 SOL)",
      "Total: ~0.0575 SOL per trade",
      "",
      "💰 *To Save Fees:*",
      "Priority: LOW (0.005 SOL)",
      "MEV: LIGHT (0.0015 SOL)",
      "Total: ~0.0065 SOL per trade",
    ].join("\n");
    await bot.editMessageText(text, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: buildKeyboard([[actionButton("🔙 Back", "fee_info")]]) });
    return;
  }

  if (action === "SET_CUSTOM_BUY") {
    await UiStateService.set(username, {
      screen_id: SETTINGS_SCREEN,
      chat_id: chatId,
      message_id: messageId,
      context: { awaiting: "custom_buy_amount" },
    });

    await bot.editMessageText("💵 *Set Custom Buy Amount*\n\nSend a number in SOL (example: `2.5`)\n\nUse this amount when buying outside preset buttons.", { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: buildKeyboard([[actionButton("🔙 Back", "custom_amounts")]]) });
    return;
  }

  if (action === "SET_CUSTOM_SELL") {
    await UiStateService.set(username, {
      screen_id: SETTINGS_SCREEN,
      chat_id: chatId,
      message_id: messageId,
      context: { awaiting: "custom_sell_percent" },
    });

    await bot.editMessageText("📊 *Set Custom Sell Percentage*\n\nSend a number 0-100 (example: `50` for half)\n\nThis % of holdings will be sold.", { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: buildKeyboard([[actionButton("🔙 Back", "custom_amounts")]]) });
    return;
  }

  if (action === "CUSTOM_AMOUNTS_HELP") {
    const buyHelp = CUSTOM_AMOUNT_HELP.BUY_CUSTOM.description;
    const sellHelp = CUSTOM_AMOUNT_HELP.SELL_CUSTOM.description;
    const text = `💵 ${buyHelp}\n\n📊 ${sellHelp}`;
    
    await bot.editMessageText(text, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: buildKeyboard([[actionButton("🔙 Back", "custom_amounts")]]) });
    return;
  }

  if (action === "TOGGLE") {
    const key = String(data.key || "");
    console.log(`[SETTINGS] TOGGLE action: key=${key}`);

    if (key === "pnl_cards" || key === "chart_preview") {
      await bot.answerCallbackQuery({ callback_query_id: (callbackMessage as any).id, text: "🏗 Under construction", show_alert: false }).catch(() => {});
      await renderSettingsScreen(bot, chatId, messageId, username);
      return;
    }

    const prefs = await UserUiPrefService.get(username);
    console.log(`[SETTINGS] Current pref '${key}' = ${(prefs as any)[key]}`);
    
    if (!(key in prefs)) {
      console.log(`[SETTINGS] Key '${key}' not found in prefs! Available: ${Object.keys(prefs).join(", ")}`);
      await renderSettingsScreen(bot, chatId, messageId, username);
      return;
    }
    const nextVal = !(prefs as any)[key];
    console.log(`[SETTINGS] Toggling ${key}: ${(prefs as any)[key]} -> ${nextVal}`);
    // @ts-ignore
    await UserUiPrefService.set(username, { [key]: nextVal });
    console.log(`[SETTINGS] Saved to DB`);

    await renderSettingsScreen(bot, chatId, messageId, username);
    return;
  }

  if (action === "OPEN_BUY_SETTINGS") {
    // Navigate to buy defaults settings
    await renderSettingsScreen(bot, chatId, messageId, username);
    return;
  }

  if (action === "OPEN_SELL_SETTINGS") {
    // Navigate to sell defaults settings
    await renderSettingsScreen(bot, chatId, messageId, username);
    return;
  }

  if (action === "refresh_settings") {
    await renderSettingsScreen(bot, chatId, messageId, username);
    return;
  }

  if (action === "OPEN_LEGACY") {
    // Handle Buy/Sell specific settings
    if (data.target === "BUY_SETTINGS") {
      const text = [
        "🟢 *Buy Default Settings*",
        "━━━━━━━━━━━━━━━━━━━",
        "",
        "Default amounts and behaviors\nwhen buying tokens.",
        "",
      ].join("\n");
      const kb = buildKeyboard([[actionButton("📋 Preset Amounts", "preset_setting")], [actionButton("⚙️ Auto Buy", "open_buy_settings")], [actionButton("🔙 Back", "scr_settings")]]);
      await bot.editMessageText(text, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: kb });
      return;
    }
    if (data.target === "SELL_SETTINGS") {
      const text = [
        "🔴 *Sell Default Settings*",
        "━━━━━━━━━━━━━━━━━━━",
        "",
        "Default amounts and behaviors\nwhen selling tokens.",
        "",
      ].join("\n");
      const kb = buildKeyboard([[actionButton("📋 Preset Amounts", "preset_setting")], [actionButton("⚙️ Auto Sell", "open_sell_settings")], [actionButton("🔙 Back", "scr_settings")]]);
      await bot.editMessageText(text, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: kb });
      return;
    }
    // Keep compatibility with existing deep settings screens if you want them later.
    await renderSettingsScreen(bot, chatId, messageId, username);
    return;
  }

  if (action === "OPEN_PIN" || action === "OPEN_WALLET" || action === "OPEN_ACCOUNT") {
    // Route to Wallets screen which handles PIN, Wallet, and Account Security
    const { renderWalletsScreen } = await import("./wallet.flow");
    await renderWalletsScreen(bot, chatId, messageId, username);
    return;
  }

  // fallback
  await renderSettingsScreen(bot, chatId, messageId, username);
};

export const handleSettingsTextInput = async (bot: TelegramBot, msg: TelegramBot.Message): Promise<boolean> => {
  const chatId = msg.chat.id;
  const user = await UserService.findOne({ chat_id: String(chatId) });
  const username = user?.username;
  if (!username) return false;

  const state = await UiStateService.get(username);
  if (!state || state.screen_id !== SETTINGS_SCREEN) return false;

  const text = (msg.text || "").trim();

  if (state.context?.awaiting === "custom_priority_fee") {
    const num = Number(text);
    if (!Number.isFinite(num) || num <= 0) {
      await bot.sendMessage(chatId, "❌ Invalid amount. Send a number like 0.0015").catch(() => {});
      return true;
    }

    await UserTradeSettingService.setGas(username, { gas: GasFeeEnum.CUSTOM, value: num });
    await UserUiPrefService.set(username, { priority_mode: "Custom", custom_priority_fee_sol: num });

    // return to settings screen
    await renderSettingsScreen(bot, state.chat_id, state.message_id, username);
    await UiStateService.set(username, { ...state, context: { awaiting: null } });
    return true;
  }

  if (state.context?.awaiting === "custom_mev_tip") {
    const num = Number(text);
    if (!Number.isFinite(num) || num < 0 || num > 0.5) {
      await bot
        .sendMessage(chatId, "❌ Invalid amount. Send a number in SOL (example: 0.002). Max: 0.5 SOL")
        .catch(() => {});
      return true;
    }

    await UserUiPrefService.set(username, { mev_tip_sol: num });

    // return to settings screen
    await renderSettingsScreen(bot, state.chat_id, state.message_id, username);
    await UiStateService.set(username, { ...state, context: { awaiting: null } });
    return true;
  }

  return false;
};
