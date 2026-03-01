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
exports.callbackQueryHandler = void 0;
const limit_orders_flow_1 = require("../screens/limit.orders.flow");
const rewards_withdraw_flow_1 = require("../screens/rewards.withdraw.flow");
const home_dashboard_1 = require("../screens/home.dashboard");
const contract_info_screen_1 = require("../screens/contract.info.screen");
const user_trade_setting_service_1 = require("../services/user.trade.setting.service");
const trade_screen_1 = require("../screens/trade.screen");
const transfer_funds_1 = require("../screens/transfer.funds");
const welcome_screen_1 = require("../screens/welcome.screen");
const settings_screen_1 = require("../screens/settings.screen");
const position_screen_1 = require("../screens/position.screen");
const referral_link_handler_1 = require("../screens/referral.link.handler");
const watchlist_flow_1 = require("../screens/watchlist.flow");
const bot_dashboard_1 = require("../screens/bot.dashboard");
const payout_screen_1 = require("../screens/payout.screen");
const rate_limit_1 = require("../services/rate.limit");
const pin_service_1 = require("../services/pin.service");
const user_service_1 = require("../services/user.service");
const ui_state_service_1 = require("../services/ui.state.service");
const callbackQueryHandler = async (bot, callbackQuery) => {
    try {
        const { data: callbackData, message: callbackMessage } = callbackQuery;
        if (!callbackData || !callbackMessage)
            return;
        // Handle both JSON and string callback data formats
        let data;
        try {
            data = JSON.parse(callbackData);
        }
        catch {
            // If not JSON, treat as string command
            data = { command: callbackData };
        }
        // Support compact 'scr:' callback format produced by screenRouteCb when JSON is too large.
        if (data && typeof data.command === 'string' && data.command.startsWith('scr:')) {
            const parts = data.command.split(':');
            // parts: [ 'scr', screen_id, action, key=val, ... ]
            const parsed = { command: home_dashboard_1.SCREEN_ROUTE_COMMAND, screen_id: parts[1] || '', action: parts[2] || 'OPEN' };
            for (let i = 3; i < parts.length; i++) {
                const kv = parts[i].split('=');
                if (kv[0])
                    parsed[kv[0]] = kv.slice(1).join('=');
            }
            data = parsed;
        }
        // Support general compact colon-delimited commands like "limit_open:id=..." or "cmd:action:key=val"
        if (data && typeof data.command === 'string' && data.command.includes(':') && !data.command.startsWith('scr:')) {
            const parts = data.command.split(':');
            const parsed = { command: parts[0] };
            for (let i = 1; i < parts.length; i++) {
                const kv = parts[i].split('=');
                if (kv.length === 1) {
                    // plain flag or segment without '=', store as true
                    parsed[parts[i]] = true;
                }
                else if (kv[0]) {
                    parsed[kv[0]] = kv.slice(1).join('=');
                }
            }
            data = parsed;
        }
        // basic anti-spam rate limit
        const rlKey = `cb:${callbackMessage.chat.id}`;
        if (!rate_limit_1.RateLimit.hit(rlKey, 12, 5000)) {
            await bot.answerCallbackQuery({ callback_query_id: callbackQuery.id, text: "⏳ Slow down", show_alert: false }).catch(() => { });
            return;
        }
        console.log(`[CB] Received callback: command=${data.command}, callbackData=${callbackData}`);
        // New modular UI router (Coin Hunter / Trojan-like screens)
        if (data.command && typeof data.command === 'string' && data.command.startsWith('watch_')) {
            await (0, watchlist_flow_1.handleWatchlistCallback)(bot, callbackQuery, data);
            return;
        }
        if (data.command && typeof data.command === 'string' && data.command.startsWith('dca_')) {
            const { handleDcaCallback } = await Promise.resolve().then(() => __importStar(require('../screens/dca.flow')));
            await handleDcaCallback(bot, callbackQuery, data);
            return;
        }
        if (data.command && typeof data.command === 'string' && data.command.startsWith('limit_')) {
            await (0, limit_orders_flow_1.handleLimitOrdersCallback)(bot, callbackQuery, data);
            return;
        }
        if (data.command && typeof data.command === 'string' && data.command.startsWith('rewards_withdraw_')) {
            const chatId = callbackMessage.chat.id;
            const username = (await user_service_1.UserService.findOne({ chat_id: String(chatId) }))?.username;
            if (username) {
                await (0, rewards_withdraw_flow_1.handleRewardsWithdrawCallbacks)(bot, chatId, callbackMessage.message_id, username, data.command);
            }
            return;
        }
        if (data.command === "wallet_copy") {
            const { UserService } = await Promise.resolve().then(() => __importStar(require("../services/user.service")));
            const { WalletService } = await Promise.resolve().then(() => __importStar(require("../services/wallet.service")));
            const chatId = callbackMessage.chat.id;
            const user = await UserService.findOne({ chat_id: String(chatId) });
            const username = user?.username;
            if (username) {
                const wallet = await WalletService.getActiveWallet(username);
                if (wallet?.address) {
                    await bot.answerCallbackQuery({ callback_query_id: callbackQuery.id, text: "📋 Address sent 👇", show_alert: false }).catch(() => { });
                    await bot.sendMessage(chatId, `\`${wallet.address}\``, { parse_mode: "Markdown" }).catch(() => { });
                }
            }
            return;
        }
        // Handle simplified screen route commands (to avoid callback_data size limit)
        const screenMap = {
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
        const settingsShortMap = {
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
            const { handleSettingsCallbacks } = await Promise.resolve().then(() => __importStar(require("../screens/settings.flow")));
            let action = "OPEN";
            let extra = {};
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
            const { handleSettingsCallbacks } = await Promise.resolve().then(() => __importStar(require("../screens/settings.flow")));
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
            const { screenRouterHandler } = await Promise.resolve().then(() => __importStar(require("../screens/home.dashboard")));
            await screenRouterHandler(bot, callbackMessage, { screen_id: screenMap[data.command], action: "OPEN" });
            return;
        }
        if (data.command === "refresh" || data.command === "refresh_dashboard") {
            const { renderHomeDashboard } = await Promise.resolve().then(() => __importStar(require("../screens/home.dashboard")));
            await renderHomeDashboard(bot, callbackMessage.chat.id, callbackMessage.message_id);
            return;
        }
        if (data.command && typeof data.command === 'string' && data.command.startsWith('copy_')) {
            const { handleCopyTradeCallback } = await Promise.resolve().then(() => __importStar(require('../screens/copytrade.flow')));
            await handleCopyTradeCallback(bot, callbackQuery, data);
            return;
        }
        if (data.command && typeof data.command === 'string' && (data.command.startsWith('positions_') || data.command.startsWith('th_'))) {
            const { handlePositionsCallback } = await Promise.resolve().then(() => __importStar(require('../screens/positions.flow')));
            await handlePositionsCallback(bot, callbackQuery, data);
            return;
        }
        // Specific sniper callbacks (sniper_quick, sniper_custom, etc.)
        if (data.command && typeof data.command === 'string' && data.command.startsWith('sniper')) {
            const { handleSniperCallbacks } = await Promise.resolve().then(() => __importStar(require('../screens/sniper.flow')));
            await handleSniperCallbacks(bot, callbackQuery, data);
            return;
        }
        if (data.command === home_dashboard_1.SCREEN_ROUTE_COMMAND) {
            // pass caller user id for admin-gated screens
            data.__from_id = callbackQuery.from?.id;
            await (0, home_dashboard_1.screenRouterHandler)(bot, callbackMessage, data);
            return;
        }
        // Handle referral and leaderboard callbacks
        if (data.command && (data.command.startsWith("ref_") || data.command.startsWith("lb_"))) {
            const username = callbackQuery.from?.username;
            if (!username) {
                await bot.answerCallbackQuery({ callback_query_id: callbackQuery.id || "", text: "❌ Username required", show_alert: true }).catch(() => { });
                return;
            }
            if (data.command.startsWith("ref_")) {
                const { handleReferralCallback } = await Promise.resolve().then(() => __importStar(require("../screens/referral.flow")));
                await handleReferralCallback(bot, callbackQuery, data);
                return;
            }
            if (data.command.startsWith("lb_")) {
                const { handleLeaderboardCallbacks } = await Promise.resolve().then(() => __importStar(require("../screens/leaderboard.flow")));
                const fromId = callbackQuery.from?.id;
                data.__from_id = fromId;
                await handleLeaderboardCallbacks(bot, callbackQuery, data);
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
                }
                catch (e) {
                    console.error('Failed to get bot username:', e);
                }
            }
            const me = callbackQuery.from?.username ? `@${callbackQuery.from.username}` : "";
            let refCode = "CODE";
            try {
                const uname = callbackQuery.from?.username;
                if (uname) {
                    const u = await (await Promise.resolve().then(() => __importStar(require('../services/user.service')))).UserService.findOne({ username: uname });
                    refCode = u?.referrer_code || u?.referral_code || refCode;
                }
            }
            catch (e) { }
            const link = `https://t.me/${botUsername}?start=${refCode}`;
            await bot.sendMessage(callbackMessage.chat.id, `🔗 Referral link:\n${link}`);
            return;
        }
        if (data.command.includes("dismiss_message")) {
            bot.deleteMessage(opts.chat_id, opts.message_id);
            return;
        }
        if (data.command.includes("cancel_withdraw")) {
            await (0, transfer_funds_1.cancelWithdrawHandler)(bot, callbackMessage);
            return;
        }
        if (data.command.includes("dummy_button")) {
            return;
        }
        if (data.command.includes("sniper")) {
            await (0, home_dashboard_1.screenRouterHandler)(bot, callbackMessage, { screen_id: "SNIPER", action: "OPEN" });
            return;
        }
        if (data.command.includes("position")) {
            // const replaceId = callbackMessage.message_id;
            await (0, position_screen_1.positionScreenHandler)(bot, callbackMessage);
            return;
        }
        if (data.command.includes("burn_switch")) {
            await (0, settings_screen_1.switchBurnOptsHandler)(bot, callbackMessage);
            return;
        }
        if (data.command.includes("autobuy_switch")) {
            await (0, settings_screen_1.switchAutoBuyOptsHandler)(bot, callbackMessage);
            return;
        }
        if (data.command.includes("autobuy_amount")) {
            const replaceId = callbackMessage.message_id;
            await (0, settings_screen_1.autoBuyAmountScreenHandler)(bot, callbackMessage, replaceId);
            return;
        }
        if (data.command === "pos_ref") {
            const replaceId = callbackMessage.message_id;
            await (0, position_screen_1.positionScreenHandler)(bot, callbackMessage, replaceId);
            return;
        }
        // click on mint symbol from position
        if (data.command.includes("SPS_")) {
            const mint = data.command.slice(4);
            await (0, contract_info_screen_1.contractInfoScreenHandler)(bot, callbackMessage, mint, "switch_buy", true);
            return;
        }
        if (data.command.includes("BS_")) {
            const mint = data.command.slice(3);
            await (0, contract_info_screen_1.contractInfoScreenHandler)(bot, callbackMessage, mint, "switch_buy");
            return;
        }
        if (data.command.includes("SS_")) {
            const mint = data.command.slice(3);
            await (0, contract_info_screen_1.contractInfoScreenHandler)(bot, callbackMessage, mint, "switch_sell");
            return;
        }
        if (data.command.includes("transfer_funds")) {
            const replaceId = callbackMessage.message_id;
            await (0, transfer_funds_1.transferFundScreenHandler)(bot, callbackMessage, replaceId);
            return;
        }
        if (data.command.includes("TF_")) {
            const mint = data.command.slice(3);
            await (0, transfer_funds_1.withdrawButtonHandler)(bot, callbackMessage, mint);
            return;
        }
        if (data.command.includes("withdrawtoken_custom")) {
            await (0, transfer_funds_1.withdrawCustomAmountScreenHandler)(bot, callbackMessage);
            return;
        }
        const withdrawstr = "withdraw_";
        if (data.command.includes(withdrawstr)) {
            const percent = data.command.slice(withdrawstr.length);
            await (0, transfer_funds_1.withdrawHandler)(bot, callbackMessage, percent);
            return;
        }
        if (data.command.includes("settings")) {
            console.log("Settings");
            const replaceId = callbackMessage.message_id;
            await (0, settings_screen_1.settingScreenHandler)(bot, callbackMessage, replaceId);
            return;
        }
        if (data.command.includes("generate_wallet")) {
            await (0, settings_screen_1.generateNewWalletHandler)(bot, callbackMessage);
            return;
        }
        const pkstr = "revealpk_";
        if (data.command.includes(pkstr)) {
            const nonce = Number(data.command.slice(pkstr.length));
            await (0, settings_screen_1.revealWalletPrivatekyHandler)(bot, callbackMessage, nonce);
            return;
        }
        const usewalletstr = "usewallet_";
        if (data.command.includes(usewalletstr)) {
            const nonce = Number(data.command.slice(usewalletstr.length));
            await (0, settings_screen_1.switchWalletHandler)(bot, callbackMessage, nonce);
            return;
        }
        if (data.command.includes("back_home")) {
            const replaceId = callbackMessage.message_id;
            await (0, welcome_screen_1.welcomeGuideHandler)(bot, callbackMessage, replaceId);
            return;
        }
        if (data.command === "switch_gas") {
            const { changeGasFeeHandler } = await Promise.resolve().then(() => __importStar(require("../screens/settings.screen")));
            await changeGasFeeHandler(bot, callbackMessage, user_trade_setting_service_1.GasFeeEnum.LOW);
            return;
        }
        if (data.command === "custom_gas") {
            const { setCustomFeeScreenHandler } = await Promise.resolve().then(() => __importStar(require("../screens/settings.screen")));
            await setCustomFeeScreenHandler(bot, callbackMessage);
            return;
        }
        if (data.command === "switch_jito") {
            await (0, settings_screen_1.changeJitoTipFeeHandler)(bot, callbackMessage);
            return;
        }
        if (data.command === "custom_jito") {
            await (0, settings_screen_1.setCustomJitoFeeScreenHandler)(bot, callbackMessage);
            return;
        }
        if (data.command === "switch_mev") {
            await (0, settings_screen_1.changeJitoTipFeeHandler)(bot, callbackMessage);
            return;
        }
        if (data.command === "custom_jitofee") {
            await (0, settings_screen_1.setCustomJitoFeeScreenHandler)(bot, callbackMessage);
            return;
        }
        const buyTokenStr = "buytoken_";
        if (data.command.includes(buyTokenStr)) {
            const buyAmount = Number(data.command.slice(buyTokenStr.length));
            await (0, trade_screen_1.buyHandler)(bot, callbackMessage, buyAmount);
            return;
        }
        const sellTokenStr = "selltoken_";
        if (data.command.includes(sellTokenStr)) {
            const sellPercent = Number(data.command.slice(sellTokenStr.length));
            await (0, trade_screen_1.sellHandler)(bot, callbackMessage, sellPercent);
            return;
        }
        if (data.command.includes("buy_custom")) {
            await (0, trade_screen_1.buyCustomAmountScreenHandler)(bot, callbackMessage);
            return;
        }
        if (data.command.includes("sell_custom")) {
            await (0, trade_screen_1.sellCustomAmountScreenHandler)(bot, callbackMessage);
            return;
        }
        if (data.command.includes("set_slippage")) {
            await (0, trade_screen_1.setSlippageScreenHandler)(bot, callbackMessage);
            return;
        }
        if (data.command.includes("preset_setting")) {
            await (0, settings_screen_1.presetBuyBtnHandler)(bot, callbackMessage);
            return;
        }
        if (data.command.includes("wallet_view")) {
            await (0, settings_screen_1.walletViewHandler)(bot, callbackMessage);
            return;
        }
        if (data.command === "referral") {
            await (0, referral_link_handler_1.OpenReferralWindowHandler)(bot, callbackMessage);
        }
        // Open payout dashboard
        if (data.command === "payout_address") {
            await (0, payout_screen_1.sendPayoutAddressManageScreen)(bot, callbackMessage.chat, callbackMessage.message_id);
        }
        // Update SOL address
        if (data.command === "set_sol_address") {
            await (0, payout_screen_1.setSOLPayoutAddressHandler)(bot, callbackMessage.chat);
        }
        else if (data.command === "refresh_payout") {
            await (0, payout_screen_1.refreshPayoutHandler)(bot, callbackMessage);
        }
        // Alert Bot
        if (data.command === "alert_bot" || data.command === "refresh_alert_bot") {
            bot.deleteMessage(callbackMessage.chat.id, callbackMessage.message_id);
            await (0, bot_dashboard_1.openAlertBotDashboard)(bot, callbackMessage.chat);
        }
        // Schedule
        else if (data.command.includes("alert_schedule")) {
            await (0, bot_dashboard_1.sendMsgForAlertScheduleHandler)(bot, callbackMessage.chat);
        }
        // Back home
        else if (data.command === "back_from_ref") {
            await (0, payout_screen_1.backToReferralHomeScreenHandler)(bot, callbackMessage.chat, callbackMessage);
        }
        else if (data.command.includes("schedule_time_")) {
            const scheduleTime = data.command.slice(14);
            await (0, bot_dashboard_1.updateSchedule)(bot, callbackMessage.chat, scheduleTime);
        }
        const presetBuyStr = "preset_buy_";
        if (data.command.includes(presetBuyStr)) {
            const preset_index = parseInt(data.command.slice(presetBuyStr.length));
            await (0, settings_screen_1.presetBuyAmountScreenHandler)(bot, callbackMessage, preset_index);
            return;
        }
        if (data.command === "refresh") {
            await (0, contract_info_screen_1.refreshHandler)(bot, callbackMessage);
            return;
        }
        if (data.command === "pnl_card") {
            await (0, settings_screen_1.pnlCardHandler)(bot, callbackMessage);
            return;
        }
        // 🔐 PIN gate for sensitive actions
        const isSensitive = (() => {
            const cmd = String(data.command || "");
            const sid = String(data.screen_id || "");
            if (sid === "BUY_ENTER_TOKEN" || sid === "SELL_SELECT_TOKEN" || sid === "WITHDRAW" || sid === "WALLETS")
                return true;
            if (cmd.startsWith("buy_") || cmd.startsWith("sell_") || cmd.startsWith("withdraw_") || cmd.startsWith("wallet_") || cmd.startsWith("limit_") || cmd.startsWith("dca_") || cmd.startsWith("copy_"))
                return true;
            // allow safe view-only commands
            if (cmd.startsWith("th_") || cmd.startsWith("positions_") || sid === "POSITIONS")
                return false;
            return false;
        })();
        const username = callbackQuery.from?.username;
        if (username && isSensitive) {
            const hasPin = await pin_service_1.PinService.isSet(username);
            if (hasPin) {
                const u = await user_service_1.UserService.findOne({ username });
                const unlocked = Number(u?.pin_unlocked_until || 0) > Date.now();
                if (!unlocked) {
                    const chatId = callbackMessage.chat.id;
                    await ui_state_service_1.UiStateService.set(username, { screen_id: "PIN_UNLOCK", chat_id: chatId, message_id: callbackMessage.message_id, context: {} });
                    await bot.editMessageText("🔐 *Enter your PIN to continue*\n\nSend your PIN as a message.", { chat_id: chatId, message_id: callbackMessage.message_id, parse_mode: "Markdown" }).catch(() => { });
                    await bot.answerCallbackQuery({ callback_query_id: callbackQuery.id, text: "🔐 PIN required", show_alert: false }).catch(() => { });
                    return;
                }
            }
        }
    }
    catch (e) {
        console.log(e);
    }
};
exports.callbackQueryHandler = callbackQueryHandler;
