import { handleLimitOrdersCallback } from "../screens/limit.orders.flow";
import { WalletService } from "../services/wallet.service";
import { handleRewardsWithdrawCallbacks } from "../screens/rewards.withdraw.flow";
import TelegramBot from "node-telegram-bot-api";
import { SCREEN_ROUTE_COMMAND, screenRouterHandler } from "../screens/home.dashboard";
import {
  contractInfoScreenHandler,
  refreshHandler,
} from "../screens/contract.info.screen";
import { GasFeeEnum } from "../services/user.trade.setting.service";
import {
  buyCustomAmountScreenHandler,
  buyHandler,
  sellCustomAmountScreenHandler,
  sellHandler,
  setSlippageScreenHandler,
} from "../screens/trade.screen";
import {
  cancelWithdrawHandler,
  transferFundScreenHandler,
  withdrawButtonHandler,
  withdrawCustomAmountScreenHandler,
  withdrawHandler,
} from "../screens/transfer.funds";
import {
  WelcomeScreenHandler,
  welcomeGuideHandler,
} from "../screens/welcome.screen";
import {
  autoBuyAmountScreenHandler,
  changeJitoTipFeeHandler,
  generateNewWalletHandler,
  pnlCardHandler,
  presetBuyAmountScreenHandler,
  presetBuyBtnHandler,
  revealWalletPrivatekyHandler,
  setCustomAutoBuyAmountHandler,
  setCustomJitoFeeScreenHandler,
  settingScreenHandler,
  switchAutoBuyOptsHandler,
  switchBurnOptsHandler,
  switchWalletHandler,
  walletViewHandler,
} from "../screens/settings.screen";
import { positionScreenHandler } from "../screens/position.screen";
import { OpenReferralWindowHandler } from "../screens/referral.link.handler";
import { handleWatchlistCallback } from "../screens/watchlist.flow";
import {
  openAlertBotDashboard,
  sendMsgForAlertScheduleHandler,
  updateSchedule,
} from "../screens/bot.dashboard";
import {
  backToReferralHomeScreenHandler,
  refreshPayoutHandler,
  sendPayoutAddressManageScreen,
  setSOLPayoutAddressHandler,
} from "../screens/payout.screen";

import { RateLimit } from "../services/rate.limit";
import { PinService } from "../services/pin.service";
import { UserService } from "../services/user.service";
import { UiStateService } from "../services/ui.state.service";

export const callbackQueryHandler = async (
  bot: TelegramBot,
  callbackQuery: TelegramBot.CallbackQuery
) => {
  try {
    const { data: callbackData, message: callbackMessage } = callbackQuery;
    if (!callbackData || !callbackMessage) return;

    // Handle both JSON and string callback data formats
    let data: any;
    try {
      data = JSON.parse(callbackData);
    } catch {
      // If not JSON, treat as string command
      data = { command: callbackData };
    }

    // Support compact 'scr:' callback format produced by screenRouteCb when JSON is too large.
    if (data && typeof data.command === 'string' && data.command.startsWith('scr:')) {
      const parts = data.command.split(':');
      // parts: [ 'scr', screen_id, action, key=val, ... ]
      const parsed: any = { command: SCREEN_ROUTE_COMMAND, screen_id: parts[1] || '', action: parts[2] || 'OPEN' };
      for (let i = 3; i < parts.length; i++) {
        const kv = parts[i].split('=');
        if (kv[0]) parsed[kv[0]] = kv.slice(1).join('=');
      }
      data = parsed;
    }

    // Support general compact colon-delimited commands like "limit_open:id=..." or "cmd:action:key=val"
    if (data && typeof data.command === 'string' && data.command.includes(':') && !data.command.startsWith('scr:')) {
      const parts = data.command.split(':');
      const parsed: any = { command: parts[0] };
      for (let i = 1; i < parts.length; i++) {
        const kv = parts[i].split('=');
        if (kv.length === 1) {
          // plain flag or segment without '=', store as true
          parsed[parts[i]] = true;
        } else if (kv[0]) {
          parsed[kv[0]] = kv.slice(1).join('=');
        }
      }
      data = parsed;
    }

    // basic anti-spam rate limit
    const rlKey = `cb:${callbackMessage.chat.id}`;
    if (!RateLimit.hit(rlKey, 12, 5000)) {
      await bot.answerCallbackQuery({ callback_query_id: callbackQuery.id, text: "⏳ Slow down", show_alert: false }).catch(() => {});
      return;
    }

    console.log(`[CB] Received callback: command=${data.command}, callbackData=${callbackData}`);

    // New modular UI router (Coin Hunter / Trojan-like screens)
    if (data.command && typeof data.command === 'string' && data.command.startsWith('watch_')) {
      await handleWatchlistCallback(bot, callbackQuery, data);
      return;
    }

    if (data.command && typeof data.command === 'string' && data.command.startsWith('dca_')) {
      const { handleDcaCallback } = await import('../screens/dca.flow');
      await handleDcaCallback(bot, callbackQuery, data);
      return;
    }

    if (data.command && typeof data.command === 'string' && data.command.startsWith('limit_')) {
      await handleLimitOrdersCallback(bot, callbackQuery, data);
      return;
    }

    if (data.command && typeof data.command === 'string' && data.command.startsWith('rewards_withdraw_')) {
      const chatId = callbackMessage.chat.id;
      const username = (await UserService.findOne({ chat_id: String(chatId) }))?.username;
      if (username) {
        await handleRewardsWithdrawCallbacks(bot, chatId, callbackMessage.message_id, username, data.command);
      }
      return;
    }

    if (data.command === "wallet_copy") {
      const { UserService } = await import("../services/user.service");
      const { WalletService } = await import("../services/wallet.service");
      const chatId = callbackMessage.chat.id;
      const user = await UserService.findOne({ chat_id: String(chatId) });
      const username = user?.username;
      if (username) {
        const wallet = await WalletService.getActiveWallet(username);
        if (wallet?.address) {
          await bot.answerCallbackQuery({ callback_query_id: callbackQuery.id, text: "📋 Address sent 👇", show_alert: false }).catch(() => {});
          await bot.sendMessage(chatId, `\`${wallet.address}\``, { parse_mode: "Markdown" }).catch(() => {});
        }
      }
      return;
    }

    // Handle simplified screen route commands (to avoid callback_data size limit)
    const screenMap: { [key: string]: string } = {
      "scr_buy": "BUY_ENTER_TOKEN",
      "scr_sell": "SELL_SELECT_TOKEN",
      "scr_pos": "POSITIONS",
      "scr_watch": "WATCHLIST",
      "scr_limit": "LIMIT_ORDERS",
      "scr_dca": "DCA_ORDERS",
      "scr_copy": "COPY_TRADE",
      "scr_sniper": "SNIPER",
      "scr_withdraw": "WITHDRAW",
      "scr_wallets": "WALLETS",
      "scr_settings": "SETTINGS",
      "scr_leader": "LEADERBOARD",
      "scr_referral": "REFERRAL",
      "scr_help": "HELP",
      "home_dashboard": "HOME_DASHBOARD",
    };

    // Handle settings-specific short callbacks
    const settingsShortMap: { [key: string]: boolean } = {
      "set_fast": true,
      "set_turbo": true,
      "set_ultra": true,
      "set_custom_priority": true,
      "toggle_mev_buys": true,
      "toggle_mev_sells": true,
      "custom_mev_tip": true,
      "toggle_confirm": true,
      "toggle_protect": true,
      "toggle_show_tokens": true,
      "toggle_pnl": true,
      "toggle_charts": true,
      "lang_menu": true,
      "toggle_advanced": true,
      "open_buy_settings": true,
      "open_sell_settings": true,
      "open_pin": true,
      "open_lang": true,
    };

    // Map short settings codes to full settings callbacks
    if (typeof data.command === 'string' && settingsShortMap[data.command]) {
      console.log(`[CB] Matched settings short: ${data.command}`);
      const { handleSettingsCallbacks } = await import("../screens/settings.flow");
      
      let action = "OPEN";
      let extra: any = {};
      
      switch (data.command) {
        case "set_fast":
          action = "SET_MODE";
          extra = { mode: "Fast" };
          break;
        case "set_turbo":
          action = "SET_MODE";
          extra = { mode: "Turbo" };
          break;
        case "set_ultra":
          action = "SET_MODE";
          extra = { mode: "Ultra" };
          break;
        case "set_custom_priority":
          action = "CUSTOM_PRIORITY";
          break;
        case "toggle_mev_buys":
          action = "TOGGLE";
          extra = { key: "mev_protect_buys" };
          break;
        case "toggle_mev_sells":
          action = "TOGGLE";
          extra = { key: "mev_protect_sells" };
          break;
        case "custom_mev_tip":
          action = "CUSTOM_MEV_TIP";
          break;
        case "toggle_confirm":
          action = "TOGGLE";
          extra = { key: "confirm_trades" };
          break;
        case "toggle_protect":
          action = "TOGGLE";
          extra = { key: "sell_protection" };
          break;
        case "toggle_show_tokens":
          action = "TOGGLE";
          extra = { key: "show_tokens" };
          break;
        case "toggle_pnl":
          action = "TOGGLE";
          extra = { key: "pnl_cards" };
          break;
        case "toggle_charts":
          action = "TOGGLE";
          extra = { key: "chart_preview" };
          break;
        case "lang_menu":
          action = "OPEN_LANG";
          break;
        case "toggle_advanced":
          action = "TOGGLE";
          extra = { key: "advanced_mode" };
          break;
        case "open_buy_settings":
          action = "OPEN_LEGACY";
          extra = { target: "BUY_SETTINGS" };
          break;
        case "open_sell_settings":
          action = "OPEN_LEGACY";
          extra = { target: "SELL_SETTINGS" };
          break;
        case "open_pin":
          action = "OPEN_PIN";
          break;
        case "open_lang":
          action = "OPEN_LANG";
          break;
      }
      
      await handleSettingsCallbacks(bot, callbackMessage, { 
        screen_id: "SETTINGS", 
        action, 
        ...extra 
      });
      return;
    }

    // Handle language selection callbacks (lang_XX)
    if (typeof data.command === 'string' && data.command.startsWith('lang_') && data.command !== 'lang_menu') {
      const { handleSettingsCallbacks } = await import("../screens/settings.flow");
      const langCode = data.command.substring(5); // Remove "lang_" prefix
      await handleSettingsCallbacks(bot, callbackMessage, { 
        screen_id: "SETTINGS", 
        action: "SET_LANG", 
        lang: langCode 
      });
      return;
    }

    if (data.command && screenMap[data.command]) {
      console.log(`[CB] Matched screenMap: ${data.command}`);
      const { screenRouterHandler } = await import("../screens/home.dashboard");
      await screenRouterHandler(bot, callbackMessage, { screen_id: screenMap[data.command], action: "OPEN" } as any);
      return;
    }

    if (data.command === "refresh" || data.command === "refresh_dashboard") {
      const { renderHomeDashboard } = await import("../screens/home.dashboard");
      await renderHomeDashboard(bot, callbackMessage.chat.id, callbackMessage.message_id);
      return;
    }

    if (data.command && typeof data.command === 'string' && data.command.startsWith('copy_')) {
      const { handleCopyTradeCallback } = await import('../screens/copytrade.flow');
      await handleCopyTradeCallback(bot, callbackQuery, data);
      return;
    }

    if (data.command && typeof data.command === 'string' && (data.command.startsWith('positions_') || data.command.startsWith('th_'))) {
      const { handlePositionsCallback } = await import('../screens/positions.flow');
      await handlePositionsCallback(bot, callbackQuery, data);
      return;
    }

    // Specific sniper callbacks (sniper_quick, sniper_custom, etc.)
    if (data.command && typeof data.command === 'string' && data.command.startsWith('sniper')) {
      const { handleSniperCallbacks } = await import('../screens/sniper.flow');
      await handleSniperCallbacks(bot, callbackQuery, data);
      return;
    }

    if (data.command === SCREEN_ROUTE_COMMAND) {
      // pass caller user id for admin-gated screens
      (data as any).__from_id = callbackQuery.from?.id;
      await screenRouterHandler(bot, callbackMessage, data as any);
      return;
    }

    // Handle referral and leaderboard callbacks
    if (data.command && (data.command.startsWith("ref_") || data.command.startsWith("lb_"))) {
      const username = callbackQuery.from?.username;
      if (!username) {
        await bot.answerCallbackQuery({ callback_query_id: callbackQuery.id || "", text: "❌ Username required", show_alert: true }).catch(() => {});
        return;
      }

      if (data.command.startsWith("ref_")) {
        const { handleReferralCallback } = await import("../screens/referral.flow");
        await handleReferralCallback(bot, callbackQuery as any, data);
        return;
      }

      if (data.command.startsWith("lb_")) {
        const { handleLeaderboardCallbacks } = await import("../screens/leaderboard.flow");
        const fromId = callbackQuery.from?.id;
        data.__from_id = fromId;
        await handleLeaderboardCallbacks(bot, callbackQuery as any, data);
        return;
      }
    }

const opts = {
      chat_id: callbackMessage.chat.id,
      message_id: callbackMessage.message_id,
    };

    // Copy referral link (Coin Hunter UI)
    if (data.command === "ref_copy_link") {
      let botUsername = process.env.BOT_USERNAME || "";
      if (!botUsername) {
        try {
          const me = await bot.getMe();
          botUsername = me.username || "";
        } catch (e) {
          console.error('Failed to get bot username:', e);
        }
      }
      const me = callbackQuery.from?.username ? `@${callbackQuery.from.username}` : "";
      let refCode = "CODE";
      try {
        const uname = callbackQuery.from?.username;
        if (uname) {
          const u = await (await import('../services/user.service')).UserService.findOne({ username: uname });
          refCode = u?.referrer_code || u?.referral_code || refCode;
        }
      } catch (e) {}

      const link = `https://t.me/${botUsername}?start=${refCode}`;
      await bot.sendMessage(callbackMessage.chat.id, `🔗 Referral link:\n${link}`);
      return;
    }

    if (data.command.includes("dismiss_message")) {
      bot.deleteMessage(opts.chat_id, opts.message_id);
      return;
    }

    if (data.command.includes("cancel_withdraw")) {
      await cancelWithdrawHandler(bot, callbackMessage);
      return;
    }

    if (data.command.includes("dummy_button")) {
      return;
    }

    if (data.command.includes("sniper")) {
      await screenRouterHandler(bot, callbackMessage, { screen_id: "SNIPER" as any, action: "OPEN" });
      return;
    }

    if (data.command.includes("position")) {
      // const replaceId = callbackMessage.message_id;
      await positionScreenHandler(bot, callbackMessage);
      return;
    }

    if (data.command.includes("burn_switch")) {
      await switchBurnOptsHandler(bot, callbackMessage);
      return;
    }

    if (data.command.includes("autobuy_switch")) {
      await switchAutoBuyOptsHandler(bot, callbackMessage);
      return;
    }

    if (data.command.includes("autobuy_amount")) {
      const replaceId = callbackMessage.message_id;
      await autoBuyAmountScreenHandler(bot, callbackMessage, replaceId);
      return;
    }

    if (data.command === "pos_ref") {
      const replaceId = callbackMessage.message_id;
      await positionScreenHandler(bot, callbackMessage, replaceId);
      return;
    }

    // click on mint symbol from position
    if (data.command.includes("SPS_")) {
      const mint = data.command.slice(4);
      await contractInfoScreenHandler(
        bot,
        callbackMessage,
        mint,
        "switch_buy",
        true
      );
      return;
    }

    if (data.command.includes("BS_")) {
      const mint = data.command.slice(3);
      await contractInfoScreenHandler(bot, callbackMessage, mint, "switch_buy");
      return;
    }

    if (data.command.includes("SS_")) {
      const mint = data.command.slice(3);
      await contractInfoScreenHandler(
        bot,
        callbackMessage,
        mint,
        "switch_sell"
      );
      return;
    }

    if (data.command.includes("transfer_funds")) {
      const replaceId = callbackMessage.message_id;
      await transferFundScreenHandler(bot, callbackMessage, replaceId);
      return;
    }

    if (data.command.includes("TF_")) {
      const mint = data.command.slice(3);
      await withdrawButtonHandler(bot, callbackMessage, mint);
      return;
    }

    if (data.command.includes("withdrawtoken_custom")) {
      await withdrawCustomAmountScreenHandler(bot, callbackMessage);
      return;
    }

    const withdrawstr = "withdraw_";
    if (data.command.includes(withdrawstr)) {
      const percent = data.command.slice(withdrawstr.length);
      await withdrawHandler(bot, callbackMessage, percent);
      return;
    }

    if (data.command.includes("settings")) {
      console.log("Settings");
      const replaceId = callbackMessage.message_id;
      await settingScreenHandler(bot, callbackMessage, replaceId);
      return;
    }

    if (data.command.includes("generate_wallet")) {
      await generateNewWalletHandler(bot, callbackMessage);
      return;
    }

    const pkstr = "revealpk_";
    if (data.command.includes(pkstr)) {
      const nonce = Number(data.command.slice(pkstr.length));
      await revealWalletPrivatekyHandler(bot, callbackMessage, nonce);
      return;
    }

    const usewalletstr = "usewallet_";
    if (data.command.includes(usewalletstr)) {
      const nonce = Number(data.command.slice(usewalletstr.length));
      await switchWalletHandler(bot, callbackMessage, nonce);
      return;
    }

    if (data.command.includes("back_home")) {
      const replaceId = callbackMessage.message_id;
      await welcomeGuideHandler(bot, callbackMessage, replaceId);
      return;
    }

    if (data.command === "switch_gas") {
      const { changeGasFeeHandler } = await import("../screens/settings.screen");
      await changeGasFeeHandler(bot, callbackMessage, GasFeeEnum.LOW);
      return;
    }
    if (data.command === "custom_gas") {
      const { setCustomFeeScreenHandler } = await import("../screens/settings.screen");
      await setCustomFeeScreenHandler(bot, callbackMessage);
      return;
    }

    if (data.command === "switch_jito") {
      await changeJitoTipFeeHandler(bot, callbackMessage);
      return;
    }

    if (data.command === "custom_jito") {
      await setCustomJitoFeeScreenHandler(bot, callbackMessage);
      return;
    }

    if (data.command === "switch_mev") {
      await changeJitoTipFeeHandler(bot, callbackMessage);
      return;
    }

    if (data.command === "custom_jitofee") {
      await setCustomJitoFeeScreenHandler(bot, callbackMessage);
      return;
    }

    const buyTokenStr = "buytoken_";
    if (data.command.includes(buyTokenStr)) {
      const buyAmount = Number(data.command.slice(buyTokenStr.length));
      await buyHandler(bot, callbackMessage, buyAmount);
      return;
    }
    const sellTokenStr = "selltoken_";
    if (data.command.includes(sellTokenStr)) {
      const sellPercent = Number(data.command.slice(sellTokenStr.length));
      await sellHandler(bot, callbackMessage, sellPercent);
      return;
    }
    if (data.command.includes("buy_custom")) {
      await buyCustomAmountScreenHandler(bot, callbackMessage);
      return;
    }
    if (data.command.includes("sell_custom")) {
      await sellCustomAmountScreenHandler(bot, callbackMessage);
      return;
    }
    if (data.command.includes("set_slippage")) {
      await setSlippageScreenHandler(bot, callbackMessage);
      return;
    }
    if (data.command.includes("preset_setting")) {
      await presetBuyBtnHandler(bot, callbackMessage);
      return;
    }
    if (data.command.includes("wallet_view")) {
      await walletViewHandler(bot, callbackMessage);
      return;
    }
    if (data.command === "referral") {
      await OpenReferralWindowHandler(bot, callbackMessage);
    }
    // Open payout dashboard
    if (data.command === "payout_address") {
      await sendPayoutAddressManageScreen(
        bot,
        callbackMessage.chat,
        callbackMessage.message_id
      );
    }
    // Update SOL address
    if (data.command === "set_sol_address") {
      await setSOLPayoutAddressHandler(bot, callbackMessage.chat);
    } else if (data.command === "refresh_payout") {
      await refreshPayoutHandler(bot, callbackMessage);
    }
    // Alert Bot
    if (data.command === "alert_bot" || data.command === "refresh_alert_bot") {
      bot.deleteMessage(callbackMessage.chat.id, callbackMessage.message_id);
      await openAlertBotDashboard(bot, callbackMessage.chat);
    }
    // Schedule
    else if (data.command.includes("alert_schedule")) {
      await sendMsgForAlertScheduleHandler(bot, callbackMessage.chat);
    }
    // Back home
    else if (data.command === "back_from_ref") {
      await backToReferralHomeScreenHandler(
        bot,
        callbackMessage.chat,
        callbackMessage
      );
    } else if (data.command.includes("schedule_time_")) {
      const scheduleTime = data.command.slice(14);

      await updateSchedule(bot, callbackMessage.chat, scheduleTime);
    }
    const presetBuyStr = "preset_buy_";
    if (data.command.includes(presetBuyStr)) {
      const preset_index = parseInt(data.command.slice(presetBuyStr.length));
      await presetBuyAmountScreenHandler(bot, callbackMessage, preset_index);
      return;
    }
    if (data.command === "refresh") {
      await refreshHandler(bot, callbackMessage);
      return;
    }

    if (data.command === "pnl_card") {
      await pnlCardHandler(bot, callbackMessage);
      return;
    }

    // 🔐 PIN gate for sensitive actions
    const isSensitive = (() => {
      const cmd = String(data.command || "");
      const sid = String(data.screen_id || "");
      if (sid === "BUY_ENTER_TOKEN" || sid === "SELL_SELECT_TOKEN" || sid === "WITHDRAW" || sid === "WALLETS") return true;
      if (cmd.startsWith("buy_") || cmd.startsWith("sell_") || cmd.startsWith("withdraw_") || cmd.startsWith("wallet_") || cmd.startsWith("limit_") || cmd.startsWith("dca_") || cmd.startsWith("copy_")) return true;
      // allow safe view-only commands
      if (cmd.startsWith("th_") || cmd.startsWith("positions_") || sid === "POSITIONS") return false;
      return false;
    })();

    const username = callbackQuery.from?.username;
    if (username && isSensitive) {
      const hasPin = await PinService.isSet(username);
      if (hasPin) {
        const u: any = await UserService.findOne({ username });
        const unlocked = Number(u?.pin_unlocked_until || 0) > Date.now();
        if (!unlocked) {
          const chatId = callbackMessage.chat.id;
          await UiStateService.set(username, { screen_id: "PIN_UNLOCK", chat_id: chatId, message_id: callbackMessage.message_id, context: {} });
          await bot.editMessageText("🔐 *Enter your PIN to continue*\n\nSend your PIN as a message.", { chat_id: chatId, message_id: callbackMessage.message_id, parse_mode: "Markdown" }).catch(() => {});
          await bot.answerCallbackQuery({ callback_query_id: callbackQuery.id, text: "🔐 PIN required", show_alert: false }).catch(() => {});
          return;
        }
      }
    }
  } catch (e) {
    console.log(e);
  }
};
