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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dca_engine_1 = require("./services/dca.engine");
const limit_engine_1 = require("./services/limit.engine");
const copytrade_engine_1 = require("./services/copytrade.engine");
const alerts_cron_1 = require("./services/alerts.cron");
const node_telegram_bot_api_1 = __importDefault(require("node-telegram-bot-api"));
const config_1 = require("./config");
const env_validate_1 = require("./env.validate");
const bot_opts_1 = require("./bot.opts");
const welcome_screen_1 = require("./screens/welcome.screen");
const callback_handler_1 = require("./controllers/callback.handler");
const message_handler_1 = require("./controllers/message.handler");
const home_dashboard_1 = require("./screens/home.dashboard");
const user_service_1 = require("./services/user.service");
const alert_bot_cron_1 = require("./cron/alert.bot.cron");
const alert_bot_module_1 = require("./services/alert.bot.module");
const sol_price_cron_1 = require("./cron/sol.price.cron");
const referral_channel_service_1 = require("./services/referral.channel.service");
const referrer_list_service_1 = require("./services/referrer.list.service");
const raydium_1 = require("./raydium");
const wait_1 = require("./utils/wait");
const remove_openmarket_cron_1 = require("./cron/remove.openmarket.cron");
const sniper_engine_1 = require("./services/sniper.engine");
const token = config_1.TELEGRAM_BOT_API_TOKEN;
if (!token) {
    throw new Error("TELEGRAM_BOT API_KEY is not defined in the environment variables");
}
const startTradeBot = () => {
    (0, env_validate_1.validateEnv)();
    const bot = new node_telegram_bot_api_1.default(token, { polling: true });
    // Wrap editMessageText to gracefully handle Markdown parse errors
    try {
        const _editMessageText = bot.editMessageText.bind(bot);
        bot.editMessageText = async (text, options) => {
            try {
                return await _editMessageText(text, options);
            }
            catch (err) {
                const desc = err?.response?.body?.description || "";
                if (typeof desc === "string") {
                    if (desc.includes("can't parse entities")) {
                        const opts = { ...(options || {}) };
                        delete opts.parse_mode;
                        try {
                            return await _editMessageText(text, opts);
                        }
                        catch (err2) {
                            throw err2;
                        }
                    }
                    if (desc.includes("message is not modified")) {
                        // harmless; ignore to avoid crashing on no-op edits
                        return null;
                    }
                }
                throw err;
            }
        };
    }
    catch (e) {
        // best-effort; if monkey-patch fails, continue without it
        console.warn('Failed to wrap editMessageText for parse-error fallback');
    }
    // handle polling errors (e.g., 409 when another getUpdates is active)
    bot.on("polling_error", async (err) => {
        try {
            console.error("Polling error:", err?.response || err?.message || err);
            // If conflict with other getUpdates request, try to remove any webhook and exit with clear message
            if (err && err.response && err.response.body && err.response.body.error_code === 409) {
                console.error("Telegram returned 409 Conflict — another instance may be running.");
            }
            // Attempt to inspect webhook and delete if present (best-effort)
            try {
                // @ts-ignore
                const info = await bot.getWebhookInfo?.();
                if (info && (info.url || info.last_error_date)) {
                    console.log("Found webhook info, attempting to delete webhook...");
                    // @ts-ignore
                    await bot.deleteWebhook?.();
                    console.log("Deleted webhook (if any). If a remote polling instance exists, please stop it or rotate the token.");
                }
            }
            catch (e) {
                // ignore
            }
        }
        finally {
            // Provide clear guidance and exit so operator can address token conflict.
            console.error("Received polling error; exiting process so token conflict can be resolved.");
            process.exit(1);
        }
    });
    //
    (0, remove_openmarket_cron_1.runOpenmarketCronSchedule)();
    // Listen Raydium POOL creation
    (0, raydium_1.runListener)();
    // bot menu
    (0, alert_bot_cron_1.runAlertBotSchedule)();
    // Later: runAlertBotForChannel();
    (0, sol_price_cron_1.runSOLPriceUpdateSchedule)();
    bot.setMyCommands(bot_opts_1.BotMenu);
    // bot callback
    bot.on("callback_query", async function onCallbackQuery(callbackQuery) {
        (0, callback_handler_1.callbackQueryHandler)(bot, callbackQuery);
    });
    // bot message
    (0, alerts_cron_1.startAlertsCron)(bot);
    (0, copytrade_engine_1.startCopyTradeEngine)(bot);
    (0, dca_engine_1.startDcaEngine)(bot);
    (0, limit_engine_1.startLimitOrderEngine)(bot);
    (0, sniper_engine_1.startSniperEngine)(bot);
    // Graceful shutdown handlers
    const shutdown = async () => {
        console.log('\n✓ Shutdown signal received. Cleaning up...');
        try {
            // Stop accepting new updates
            bot.stopPolling();
            console.log('✓ Bot polling stopped.');
        }
        catch (e) {
            console.error('Error stopping bot:', e);
        }
        try {
            // Close MongoDB connection (optional; it will auto-close)
            console.log('✓ Graceful shutdown complete.');
        }
        catch (e) {
            console.error('Error during cleanup:', e);
        }
        process.exit(0);
    };
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
    bot.on("message", async (msg) => {
        (0, message_handler_1.messageHandler)(bot, msg);
    });
    // bot commands
    bot.onText(/\/start/, async (msg) => {
        // Need to remove "/start" text
        bot.deleteMessage(msg.chat.id, msg.message_id);
        await (0, welcome_screen_1.WelcomeScreenHandler)(bot, msg);
        const referralcode = user_service_1.UserService.extractUniqueCode(msg.text ?? "");
        if (referralcode && referralcode !== "") {
            // store info
            const chat = msg.chat;
            if (chat.username) {
                const data = await user_service_1.UserService.findLastOne({ username: chat.username });
                if (data && data.referral_code && data.referral_code !== "")
                    return;
                await user_service_1.UserService.updateMany({ username: chat.username }, {
                    referral_code: referralcode,
                    referral_date: new Date(),
                });
                // Increment referrer's referral_count (best-effort)
                try {
                    await user_service_1.UserService.findAndUpdateOne({ referrer_code: referralcode, retired: false }, { $inc: { referral_count: 1 } });
                }
                catch (e) {
                    console.log('referral_count increment failed');
                }
            }
        }
    });
    bot.onText(/\/position/, async (msg) => {
        // Show home dashboard first, then let user navigate to positions through UI
        const { id: chat_id, username } = msg.chat;
        if (!username) {
            bot.sendMessage(chat_id, "⚠️ You have no telegram username. Please set one first.");
            return;
        }
        await (0, home_dashboard_1.renderHomeDashboard)(bot, chat_id);
    });
    bot.onText(/\/settings/, async (msg) => {
        // Show home dashboard, settings can be accessed via UI button
        const { id: chat_id, username } = msg.chat;
        if (!username) {
            bot.sendMessage(chat_id, "⚠️ You have no telegram username. Please set one first.");
            return;
        }
        const sent = await bot.sendMessage(chat_id, "⚙️ *Settings*\n\nLoading...", { parse_mode: "Markdown" });
        const { renderSettingsScreen } = await Promise.resolve().then(() => __importStar(require("./screens/settings.flow")));
        await renderSettingsScreen(bot, chat_id, sent.message_id, username);
    });
    if (alert_bot_cron_1.alertBot) {
        alert_bot_cron_1.alertBot?.onText(/\/start/, async (msg) => {
            const { from, chat, text, message_id } = msg;
            console.log("AlertBotStart", `/start@${bot_opts_1.AlertBotID}`);
            if (text && text.includes(`/start@${bot_opts_1.AlertBotID}`)) {
                console.log("AlertBotStart Delete", Date.now());
                await (0, wait_1.wait)(3000);
                console.log("AlertBotStart Delete", Date.now());
                try {
                    alert_bot_cron_1.alertBot?.deleteMessage(chat.id, message_id);
                }
                catch (e) { }
                if (!from)
                    return;
                if (!text.includes(" "))
                    return;
                const referrerInfo = await referrer_list_service_1.ReferrerListService.findLastOne({
                    referrer: from.username,
                    chatId: chat.id.toString(),
                });
                if (!referrerInfo)
                    return;
                // for (const referrerInfo of referrerList) {
                const { referrer, chatId, channelName } = referrerInfo;
                // if (referrer === from.username && chat.id.toString() === chatId) {
                const parts = text.split(" ");
                if (parts.length < 1) {
                    return;
                }
                if (parts[0] !== `/start@${bot_opts_1.AlertBotID}`) {
                    return;
                }
                const botType = parts[1];
                if (botType === "tradebot") {
                    const referralChannelService = new referral_channel_service_1.ReferralChannelService();
                    await referralChannelService.addReferralChannel({
                        creator: referrer,
                        platform: referral_channel_service_1.ReferralPlatform.TradeBot,
                        chat_id: chatId,
                        channel_name: channelName,
                    });
                }
                else if (botType === "bridgebot") {
                    const referralChannelService = new referral_channel_service_1.ReferralChannelService();
                    await referralChannelService.addReferralChannel({
                        creator: referrer,
                        platform: referral_channel_service_1.ReferralPlatform.BridgeBot,
                        chat_id: chatId,
                        channel_name: channelName,
                    });
                }
                // }
                // }
            }
        });
        alert_bot_cron_1.alertBot.on("new_chat_members", async (msg) => {
            console.log("new Members", msg);
            const data = await (0, alert_bot_module_1.newReferralChannelHandler)(msg);
            if (!data)
                return;
            try {
                console.log("New member created");
                await referrer_list_service_1.ReferrerListService.create(data);
                console.log("New member added ended");
            }
            catch (e) { }
        });
        alert_bot_cron_1.alertBot.on("left_chat_member", async (msg) => {
            await (0, alert_bot_module_1.removeReferralChannelHandler)(msg);
        });
    }
    else {
        console.log('ℹ️  Alert bot handlers disabled - no token configured');
    }
};
exports.default = startTradeBot;
