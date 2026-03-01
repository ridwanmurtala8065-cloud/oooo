import TelegramBot from "node-telegram-bot-api";
import { RateLimit } from "../services/rate.limit";
import { isValidWalletAddress } from "../utils";
import { contractInfoScreenHandler } from "../screens/contract.info.screen";
import {
  AUTO_BUY_TEXT,
  BUY_XSOL_TEXT,
  PRESET_BUY_TEXT,
  SELL_XPRO_TEXT,
  SET_GAS_FEE,
  SET_JITO_FEE,
  SET_SLIPPAGE_TEXT,
  WITHDRAW_TOKEN_AMT_TEXT,
  WITHDRAW_XTOKEN_TEXT,
} from "../bot.opts";
import {
  buyHandler,
  sellHandler,
  setSlippageHandler,
} from "../screens/trade.screen";
import {
  withdrawAddressHandler,
  withdrawHandler,
} from "../screens/transfer.funds";
import {
  presetBuyBtnHandler,
  setCustomAutoBuyAmountHandler,
  setCustomBuyPresetHandler,
  setCustomFeeHandler,
  setCustomJitoFeeHandler,
} from "../screens/settings.screen";
import { handleBuyTokenInput } from "../screens/buy.flow";
import { handleSellPercentInput } from "../screens/sell.flow";
import { handleSettingsTextInput } from "../screens/settings.flow";
import { handleWatchlistTextInput } from "../screens/watchlist.flow";
import { UiStateService } from "../services/ui.state.service";
import { PinService } from "../services/pin.service";
import { WalletService } from "../services/wallet.service";
import { UserService } from "../services/user.service";

export const messageHandler = async (
  bot: TelegramBot,
  msg: TelegramBot.Message
) => {
  try {
    const messageText = msg.text;
    const chatId = msg.chat.id;
    if (messageText?.startsWith("/start")) {
      const startCode = messageText.split(" ")[1];
      if (startCode) {
        const referralCode = startCode.startsWith("r_") ? startCode.substring(2) : startCode;
        // Set referred_by_code on new user
        await UserService.findAndUpdateOne({ chat_id: String(chatId) }, { $set: { referred_by_code: referralCode } });
        // Increment referrer's referral_count
        try {
          await UserService.findAndUpdateOne({ referral_code: referralCode }, { $inc: { referral_count: 1 } });
        } catch (e) {
          // Best-effort; referrer may not exist yet
        }
      }
    }

    const { reply_to_message } = msg;

    if (!messageText) return;

    const rlKey = `msg:${msg.chat.id}`;
    if (!RateLimit.hit(rlKey, 10, 5000)) {
      await bot.sendMessage(msg.chat.id, "⏳ Slow down").catch(() => {});
      return;
    }


    // Coin Hunter UI: token input for BUY flow (app-like editMessageText)
    const handledByBuyFlow = await handleBuyTokenInput(bot, msg);
    if (handledByBuyFlow) return;

    const handledBySellFlow = await handleSellPercentInput(bot, msg);
    if (handledBySellFlow) return;

    const handledBySettingsFlow = await handleSettingsTextInput(bot, msg);
    if (handledBySettingsFlow) return;

    const handledByWatchlist = await handleWatchlistTextInput(bot, msg);
    if (handledByWatchlist) return;

    // PIN + Wallet actions (Coin Hunter)
    const username = msg.chat.username;
    if (username) {
      const ui = await UiStateService.get(username);
      // ❓ Help command
      if ((messageText || "").trim().toLowerCase().startsWith("/help")) {
        // reuse help screen text
        const { getHelpText } = await import("../screens/home.dashboard");
        const text = getHelpText();
        await bot.sendMessage(msg.chat.id, text, { parse_mode: "Markdown" }).catch(() => {});
        return;
      }

      // 📜 Trade History command
      if ((messageText || "").trim().toLowerCase().startsWith("/history")) {
        const parts = (messageText || "").trim().split(/\s+/);
        const mint = parts.length > 1 ? parts[1] : undefined;

        const { renderTradeHistory } = await import("../screens/trade.history");
        let chatId = msg.chat.id;
        let messageId = ui?.message_id;

        if (!messageId) {
          const sent = await bot.sendMessage(chatId, "📜 Loading Trade History...");
          messageId = sent.message_id;
          await UiStateService.set(username, { screen_id: "TRADE_HISTORY", chat_id: chatId, message_id: messageId, context: {} });
        }

        await renderTradeHistory(bot, chatId, messageId, username, mint, 0);
        return;
      }

      // 💩 Token Info command
      if ((messageText || "").trim().toLowerCase().startsWith("/token")) {
        const parts = (messageText || "").trim().split(/\s+/);
        const mint = parts.length > 1 ? parts[1] : undefined;

        if (!mint) {
          await bot.sendMessage(msg.chat.id, "Usage: /token <mint_address>\nExample: /token So111...", { parse_mode: "Markdown" }).catch(() => {});
          return;
        }

        let chatId = msg.chat.id;
        let messageId = ui?.message_id;

        if (!messageId) {
          const sent = await bot.sendMessage(chatId, "📊 Loading Token Info...");
          messageId = sent.message_id;
        }

        // Use contractInfoScreenHandler to display token info
        try {
          await contractInfoScreenHandler(bot, msg, mint);
        } catch (err) {
          await bot.sendMessage(chatId, "❌ Failed to load token info. Invalid mint address?").catch(() => {});
        }
        return;
      }


      if (ui?.screen_id === "PIN_SET") {
        const pin = (messageText || "").trim();
        await PinService.setPin(username, pin);
        await UiStateService.clear(username);
        await bot.sendMessage(msg.chat.id, "✅ PIN set successfully.");
        return;
      }

      if (ui?.screen_id === "PIN_UNLOCK") {
        const pin = (messageText || "").trim();
        const ok = await PinService.verify(username, pin);
        if (!ok) {
          await bot.sendMessage(msg.chat.id, "❌ Wrong PIN. Try again.").catch(() => {});
          return;
        }
        // unlock for 15 minutes
        await UserService.findAndUpdateOne({ username, retired: false }, { $set: { pin_unlocked_until: Date.now() + 15 * 60 * 1000 } });
        await UiStateService.clear(username);
        await bot.sendMessage(msg.chat.id, "✅ Unlocked. Please retry the action.").catch(() => {});
        return;
      }


      if (ui?.screen_id === "WITHDRAW_INPUT") {
        const step = ui.context?.step;
        const chatId = ui.chat_id;
        const messageId = ui.message_id;
        if (step === "ENTER_ADDRESS") {
          const addr = (messageText || "").trim();
          // move to amount step
          await UiStateService.set(username, { screen_id: "WITHDRAW_INPUT", chat_id: chatId, message_id: messageId, context: { step: "ENTER_AMOUNT", address: addr } });
          const { renderWithdrawScreen } = await import("../screens/withdraw.flow");
          await renderWithdrawScreen(bot as any, chatId, messageId, "ENTER_AMOUNT", { address: addr });
          return;
        }
        if (step === "ENTER_AMOUNT") {
          const amt = (messageText || "").trim();
          const addr = ui.context?.address;
          await UiStateService.set(username, { screen_id: "WITHDRAW_INPUT", chat_id: chatId, message_id: messageId, context: { step: "CONFIRM", address: addr, amount: amt } });
          const { renderWithdrawScreen } = await import("../screens/withdraw.flow");
          await renderWithdrawScreen(bot as any, chatId, messageId, "CONFIRM", { address: addr, amount: amt });
          return;
        }
      }


      if (ui?.screen_id === "REWARDS_WITHDRAW_INPUT") {
        const step = ui.context?.step;
        if (step === "ENTER_ADDRESS") {
          const addr = (messageText || "").trim();
          await UiStateService.set(username, { screen_id: "IDLE", chat_id: ui.chat_id, message_id: ui.message_id, context: { rewards_withdraw_to: addr } });
          try {
            const { renderRewardsWithdrawScreen } = await import("../screens/rewards.withdraw.flow");
            await renderRewardsWithdrawScreen(bot as any, ui.chat_id, ui.message_id, username);
          } catch {}
          return;
        }
      }

      if (ui?.screen_id === "PIN_PROMPT") {
        const pin = (messageText || "").trim();
        const ok = await PinService.verify(username, pin);
        if (!ok) {
          await bot.sendMessage(msg.chat.id, "❌ Wrong PIN. Try again.");
          return;
        }

        const next = ui.context?.next;
        await UiStateService.clear(username);

        if (next === "EXPORT") {
          const priv = await WalletService.exportPrivateKey(username);
          await bot.sendMessage(
            msg.chat.id,
            `🔐 *Private Key (KEEP SECRET!)*\n\n\`${priv}\``,
            { parse_mode: "Markdown" }
          );
          return;
        }

        if (next === "DELETE_SELECT") {
          try {
            const { renderWalletDeleteSelection } = await import("../screens/wallet.flow");
            await renderWalletDeleteSelection(bot as any, ui.chat_id, ui.message_id, username);
          } catch {
            await bot.sendMessage(msg.chat.id, "✅ PIN verified.");
          }
          return;
        }
      }

      // DCA Orders flow (new)
      if (ui?.screen_id === "DCA_ORDERS") {
        const { handleDcaText } = await import("../screens/dca.flow");
        const handled = await handleDcaText(bot as any, msg as any, username);
        if (handled) return;
      }

      // Sniper flow text input
      if (ui?.screen_id === "SNIPER") {
        const { handleSniperText } = await import("../screens/sniper.flow");
        const handled = await handleSniperText(bot as any, msg as any, username);
        if (handled) return;
      }

      
      // Limit Orders wizard text input
      if (true) {
        const { handleLimitOrdersText } = await import("../screens/limit.orders.flow");
        const handled = await handleLimitOrdersText(bot as any, msg as any, username);
        if (handled) return;
      }

// Copy Trade flow (new)
      if (ui?.screen_id === "COPY_TRADE") {
        const { handleCopyTradeText } = await import("../screens/copytrade.flow");
        const handled = await handleCopyTradeText(bot as any, msg as any, username);
        if (handled) return;
      }
    }

    if (reply_to_message && reply_to_message.text) {
      const { text } = reply_to_message;
      // if number, input amount
      const regex = /^[0-9]+(\.[0-9]+)?$/;
      const isNumber = regex.test(messageText) === true;
      const reply_message_id = reply_to_message.message_id;

      if (isNumber) {
        const amount = Number(messageText);

        if (text === BUY_XSOL_TEXT.replace(/<[^>]*>/g, "")) {
          await buyHandler(bot, msg, amount, reply_message_id);
        } else if (text === SELL_XPRO_TEXT.replace(/<[^>]*>/g, "")) {
          await sellHandler(bot, msg, amount, reply_message_id);
        } else if (text === WITHDRAW_XTOKEN_TEXT.replace(/<[^>]*>/g, "")) {
          await withdrawHandler(bot, msg, messageText, reply_message_id);
        } else if (text === SET_SLIPPAGE_TEXT.replace(/<[^>]*>/g, "")) {
          await setSlippageHandler(bot, msg, amount, reply_message_id);
        } else if (text === PRESET_BUY_TEXT.replace(/<[^>]*>/g, "")) {
          await setCustomBuyPresetHandler(bot, msg, amount, reply_message_id);
        } else if (text === AUTO_BUY_TEXT.replace(/<[^>]*>/g, "")) {
          await setCustomAutoBuyAmountHandler(
            bot,
            msg,
            amount,
            reply_message_id
          );
        } else if (text === SET_GAS_FEE.replace(/<[^>]*>/g, "")) {
          await setCustomFeeHandler(bot, msg, amount, reply_message_id);
        } else if (text === SET_JITO_FEE.replace(/<[^>]*>/g, "")) {
          if (amount > 0.0001) {
            await setCustomJitoFeeHandler(bot, msg, amount, reply_message_id);
          } else {
            await setCustomJitoFeeHandler(bot, msg, 0.0001, reply_message_id);
          }
        }
      } else {
        if (text === WITHDRAW_TOKEN_AMT_TEXT.replace(/<[^>]*>/g, "")) {
          await withdrawAddressHandler(bot, msg, messageText, reply_message_id);
        }
      }
      return;
    }

    // // wallet address
    // if (isValidWalletAddress(messageText)) {
    //   await contractInfoScreenHandler(bot, msg, messageText, 'switch_sell');
    //   return;
    // }
    // wallet address
    if (isValidWalletAddress(messageText)) {
      await contractInfoScreenHandler(bot, msg, messageText);
      return;
    }
  } catch (e) {
    console.log("~messageHandler~", e);
  }
};
