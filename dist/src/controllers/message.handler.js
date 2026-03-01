"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.messageHandler = void 0;
const rate_limit_1 = require("../services/rate.limit");
const utils_1 = require("../utils");
const contract_info_screen_1 = require("../screens/contract.info.screen");
const bot_opts_1 = require("../bot.opts");
const trade_screen_1 = require("../screens/trade.screen");
const transfer_funds_1 = require("../screens/transfer.funds");
const settings_screen_1 = require("../screens/settings.screen");
const buy_flow_1 = require("../screens/buy.flow");
const sell_flow_1 = require("../screens/sell.flow");
const settings_flow_1 = require("../screens/settings.flow");
const watchlist_flow_1 = require("../screens/watchlist.flow");
const ui_state_service_1 = require("../services/ui.state.service");
const pin_service_1 = require("../services/pin.service");
const wallet_service_1 = require("../services/wallet.service");
const user_service_1 = require("../services/user.service");
const messageHandler = async (bot, msg) => {
    try {
        const messageText = msg.text;
        const chatId = msg.chat.id;
        if (messageText?.startsWith("/start")) {
            const startCode = messageText.split(" ")[1];
            if (startCode) {
                const referralCode = startCode.startsWith("r_") ? startCode.substring(2) : startCode;
                // Set referred_by_code on new user
                await user_service_1.UserService.findAndUpdateOne({ chat_id: String(chatId) }, { $set: { referred_by_code: referralCode } });
                // Increment referrer's referral_count
                try {
                    await user_service_1.UserService.findAndUpdateOne({ referral_code: referralCode }, { $inc: { referral_count: 1 } });
                }
                catch (e) {
                    // Best-effort; referrer may not exist yet
                }
            }
        }
        const { reply_to_message } = msg;
        if (!messageText)
            return;
        const rlKey = `msg:${msg.chat.id}`;
        if (!rate_limit_1.RateLimit.hit(rlKey, 10, 5000)) {
            await bot.sendMessage(msg.chat.id, "⏳ Slow down").catch(() => { });
            return;
        }
        // Coin Hunter UI: token input for BUY flow (app-like editMessageText)
        const handledByBuyFlow = await (0, buy_flow_1.handleBuyTokenInput)(bot, msg);
        if (handledByBuyFlow)
            return;
        const handledBySellFlow = await (0, sell_flow_1.handleSellPercentInput)(bot, msg);
        if (handledBySellFlow)
            return;
        const handledBySettingsFlow = await (0, settings_flow_1.handleSettingsTextInput)(bot, msg);
        if (handledBySettingsFlow)
            return;
        const handledByWatchlist = await (0, watchlist_flow_1.handleWatchlistTextInput)(bot, msg);
        if (handledByWatchlist)
            return;
        // PIN + Wallet actions (Coin Hunter)
        const username = msg.chat.username;
        if (username) {
            const ui = await ui_state_service_1.UiStateService.get(username);
            // ❓ Help command
            if ((messageText || "").trim().toLowerCase().startsWith("/help")) {
                // reuse help screen text
                const { getHelpText } = await Promise.resolve().then(() => __importStar(require("../screens/home.dashboard")));
                const text = getHelpText();
                await bot.sendMessage(msg.chat.id, text, { parse_mode: "Markdown" }).catch(() => { });
                return;
            }
            // 📜 Trade History command
            if ((messageText || "").trim().toLowerCase().startsWith("/history")) {
                const parts = (messageText || "").trim().split(/\s+/);
                const mint = parts.length > 1 ? parts[1] : undefined;
                const { renderTradeHistory } = await Promise.resolve().then(() => __importStar(require("../screens/trade.history")));
                let chatId = msg.chat.id;
                let messageId = ui?.message_id;
                if (!messageId) {
                    const sent = await bot.sendMessage(chatId, "📜 Loading Trade History...");
                    messageId = sent.message_id;
                    await ui_state_service_1.UiStateService.set(username, { screen_id: "TRADE_HISTORY", chat_id: chatId, message_id: messageId, context: {} });
                }
                await renderTradeHistory(bot, chatId, messageId, username, mint, 0);
                return;
            }
            // 💩 Token Info command
            if ((messageText || "").trim().toLowerCase().startsWith("/token")) {
                const parts = (messageText || "").trim().split(/\s+/);
                const mint = parts.length > 1 ? parts[1] : undefined;
                if (!mint) {
                    await bot.sendMessage(msg.chat.id, "Usage: /token <mint_address>\nExample: /token So111...", { parse_mode: "Markdown" }).catch(() => { });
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
                    await (0, contract_info_screen_1.contractInfoScreenHandler)(bot, msg, mint);
                }
                catch (err) {
                    await bot.sendMessage(chatId, "❌ Failed to load token info. Invalid mint address?").catch(() => { });
                }
                return;
            }
            if (ui?.screen_id === "PIN_SET") {
                const pin = (messageText || "").trim();
                await pin_service_1.PinService.setPin(username, pin);
                await ui_state_service_1.UiStateService.clear(username);
                await bot.sendMessage(msg.chat.id, "✅ PIN set successfully.");
                return;
            }
            if (ui?.screen_id === "PIN_UNLOCK") {
                const pin = (messageText || "").trim();
                const ok = await pin_service_1.PinService.verify(username, pin);
                if (!ok) {
                    await bot.sendMessage(msg.chat.id, "❌ Wrong PIN. Try again.").catch(() => { });
                    return;
                }
                // unlock for 15 minutes
                await user_service_1.UserService.findAndUpdateOne({ username, retired: false }, { $set: { pin_unlocked_until: Date.now() + 15 * 60 * 1000 } });
                await ui_state_service_1.UiStateService.clear(username);
                await bot.sendMessage(msg.chat.id, "✅ Unlocked. Please retry the action.").catch(() => { });
                return;
            }
            if (ui?.screen_id === "WITHDRAW_INPUT") {
                const step = ui.context?.step;
                const chatId = ui.chat_id;
                const messageId = ui.message_id;
                if (step === "ENTER_ADDRESS") {
                    const addr = (messageText || "").trim();
                    // move to amount step
                    await ui_state_service_1.UiStateService.set(username, { screen_id: "WITHDRAW_INPUT", chat_id: chatId, message_id: messageId, context: { step: "ENTER_AMOUNT", address: addr } });
                    const { renderWithdrawScreen } = await Promise.resolve().then(() => __importStar(require("../screens/withdraw.flow")));
                    await renderWithdrawScreen(bot, chatId, messageId, "ENTER_AMOUNT", { address: addr });
                    return;
                }
                if (step === "ENTER_AMOUNT") {
                    const amt = (messageText || "").trim();
                    const addr = ui.context?.address;
                    await ui_state_service_1.UiStateService.set(username, { screen_id: "WITHDRAW_INPUT", chat_id: chatId, message_id: messageId, context: { step: "CONFIRM", address: addr, amount: amt } });
                    const { renderWithdrawScreen } = await Promise.resolve().then(() => __importStar(require("../screens/withdraw.flow")));
                    await renderWithdrawScreen(bot, chatId, messageId, "CONFIRM", { address: addr, amount: amt });
                    return;
                }
            }
            if (ui?.screen_id === "REWARDS_WITHDRAW_INPUT") {
                const step = ui.context?.step;
                if (step === "ENTER_ADDRESS") {
                    const addr = (messageText || "").trim();
                    await ui_state_service_1.UiStateService.set(username, { screen_id: "IDLE", chat_id: ui.chat_id, message_id: ui.message_id, context: { rewards_withdraw_to: addr } });
                    try {
                        const { renderRewardsWithdrawScreen } = await Promise.resolve().then(() => __importStar(require("../screens/rewards.withdraw.flow")));
                        await renderRewardsWithdrawScreen(bot, ui.chat_id, ui.message_id, username);
                    }
                    catch { }
                    return;
                }
            }
            if (ui?.screen_id === "PIN_PROMPT") {
                const pin = (messageText || "").trim();
                const ok = await pin_service_1.PinService.verify(username, pin);
                if (!ok) {
                    await bot.sendMessage(msg.chat.id, "❌ Wrong PIN. Try again.");
                    return;
                }
                const next = ui.context?.next;
                await ui_state_service_1.UiStateService.clear(username);
                if (next === "EXPORT") {
                    const priv = await wallet_service_1.WalletService.exportPrivateKey(username);
                    await bot.sendMessage(msg.chat.id, `🔐 *Private Key (KEEP SECRET!)*\n\n\`${priv}\``, { parse_mode: "Markdown" });
                    return;
                }
                if (next === "DELETE_SELECT") {
                    try {
                        const { renderWalletDeleteSelection } = await Promise.resolve().then(() => __importStar(require("../screens/wallet.flow")));
                        await renderWalletDeleteSelection(bot, ui.chat_id, ui.message_id, username);
                    }
                    catch {
                        await bot.sendMessage(msg.chat.id, "✅ PIN verified.");
                    }
                    return;
                }
            }
            // DCA Orders flow (new)
            if (ui?.screen_id === "DCA_ORDERS") {
                const { handleDcaText } = await Promise.resolve().then(() => __importStar(require("../screens/dca.flow")));
                const handled = await handleDcaText(bot, msg, username);
                if (handled)
                    return;
            }
            // Sniper flow text input
            if (ui?.screen_id === "SNIPER") {
                const { handleSniperText } = await Promise.resolve().then(() => __importStar(require("../screens/sniper.flow")));
                const handled = await handleSniperText(bot, msg, username);
                if (handled)
                    return;
            }
            // Limit Orders wizard text input
            if (true) {
                const { handleLimitOrdersText } = await Promise.resolve().then(() => __importStar(require("../screens/limit.orders.flow")));
                const handled = await handleLimitOrdersText(bot, msg, username);
                if (handled)
                    return;
            }
            // Copy Trade flow (new)
            if (ui?.screen_id === "COPY_TRADE") {
                const { handleCopyTradeText } = await Promise.resolve().then(() => __importStar(require("../screens/copytrade.flow")));
                const handled = await handleCopyTradeText(bot, msg, username);
                if (handled)
                    return;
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
                if (text === bot_opts_1.BUY_XSOL_TEXT.replace(/<[^>]*>/g, "")) {
                    await (0, trade_screen_1.buyHandler)(bot, msg, amount, reply_message_id);
                }
                else if (text === bot_opts_1.SELL_XPRO_TEXT.replace(/<[^>]*>/g, "")) {
                    await (0, trade_screen_1.sellHandler)(bot, msg, amount, reply_message_id);
                }
                else if (text === bot_opts_1.WITHDRAW_XTOKEN_TEXT.replace(/<[^>]*>/g, "")) {
                    await (0, transfer_funds_1.withdrawHandler)(bot, msg, messageText, reply_message_id);
                }
                else if (text === bot_opts_1.SET_SLIPPAGE_TEXT.replace(/<[^>]*>/g, "")) {
                    await (0, trade_screen_1.setSlippageHandler)(bot, msg, amount, reply_message_id);
                }
                else if (text === bot_opts_1.PRESET_BUY_TEXT.replace(/<[^>]*>/g, "")) {
                    await (0, settings_screen_1.setCustomBuyPresetHandler)(bot, msg, amount, reply_message_id);
                }
                else if (text === bot_opts_1.AUTO_BUY_TEXT.replace(/<[^>]*>/g, "")) {
                    await (0, settings_screen_1.setCustomAutoBuyAmountHandler)(bot, msg, amount, reply_message_id);
                }
                else if (text === bot_opts_1.SET_GAS_FEE.replace(/<[^>]*>/g, "")) {
                    await (0, settings_screen_1.setCustomFeeHandler)(bot, msg, amount, reply_message_id);
                }
                else if (text === bot_opts_1.SET_JITO_FEE.replace(/<[^>]*>/g, "")) {
                    if (amount > 0.0001) {
                        await (0, settings_screen_1.setCustomJitoFeeHandler)(bot, msg, amount, reply_message_id);
                    }
                    else {
                        await (0, settings_screen_1.setCustomJitoFeeHandler)(bot, msg, 0.0001, reply_message_id);
                    }
                }
            }
            else {
                if (text === bot_opts_1.WITHDRAW_TOKEN_AMT_TEXT.replace(/<[^>]*>/g, "")) {
                    await (0, transfer_funds_1.withdrawAddressHandler)(bot, msg, messageText, reply_message_id);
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
        if ((0, utils_1.isValidWalletAddress)(messageText)) {
            await (0, contract_info_screen_1.contractInfoScreenHandler)(bot, msg, messageText);
            return;
        }
    }
    catch (e) {
        console.log("~messageHandler~", e);
    }
};
exports.messageHandler = messageHandler;
