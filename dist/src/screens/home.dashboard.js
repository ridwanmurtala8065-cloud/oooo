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
exports.screenRouterHandler = exports.renderHomeDashboard = exports.homeDashboardKeyboard = exports.getHelpText = exports.getHomeDashboardText = exports.screenRouteCb = exports.SCREEN_ROUTE_COMMAND = void 0;
const ui_helpers_1 = require("./ui.helpers");
const web3_js_1 = require("@solana/web3.js");
const user_service_1 = require("../services/user.service");
const config_1 = require("../config");
const utils_1 = require("../utils");
exports.SCREEN_ROUTE_COMMAND = "screen_route";
const screenRouteCb = (screen_id, action = "OPEN", extra = {}) => {
    const obj = { command: exports.SCREEN_ROUTE_COMMAND, screen_id, action, ...extra };
    const s = JSON.stringify(obj);
    try {
        if (Buffer.byteLength(s, "utf8") <= 64)
            return s;
    }
    catch (e) { }
    const parts = ["scr", String(screen_id), String(action)];
    Object.keys(extra || {}).forEach((k) => {
        const v = extra[k];
        parts.push(k + "=" + String(v));
    });
    return parts.join(":");
};
exports.screenRouteCb = screenRouteCb;
const getHomeDashboardText = async (chatId) => {
    const user = await user_service_1.UserService.findOne({ chat_id: String(chatId) });
    const wallet = user?.wallet_address ?? "";
    const username = user?.username ?? "";
    let sol = 0;
    try {
        if (wallet) {
            const lamports = await config_1.connection.getBalance(new web3_js_1.PublicKey(wallet));
            sol = (0, utils_1.fromWeiToValue)(lamports, 9);
        }
    }
    catch (e) { }
    let botUsername = process.env.BOT_USERNAME || "CoinHunterAIBot";
    const refCode = username || "user";
    const referralLink = "https://t.me/" + botUsername + "?start=" + refCode;
    const explorerLink = wallet ? `<a href="https://solscan.io/address/${wallet}">🅴 Explorer</a>` : "🅴";
    const supportLink = `<a href="https://t.me/CoinHunterAIBot">📞 Support</a>`;
    const xLink = `<a href="https://x.com/CoinHunterAIBot">𝕏</a>`;
    const lines = [
        `Solana · ${explorerLink}`,
        `Wallet: <code>${wallet}</code>`,
        "Balance: " + sol.toFixed(4) + " SOL ($0.00)",
        "—",
        "Click on the Refresh button to update your current balance.",
        "",
        `${supportLink} | ${xLink}`,
        "",
        "",
        "Your Referral Link",
        "`" + referralLink + "`"
    ];
    return lines.join("\n");
};
exports.getHomeDashboardText = getHomeDashboardText;
const getHelpText = () => {
    const lines = [
        "❓ *Help & Commands*",
        "",
        "Below is a quick guide to the buttons and commands available in the bot:",
        "",
        "*🔧 Tools / Trading*",
        "• 🟢 *Buy* – purchase a token using Jupiter swap routes.",
        "• 🔴 *Sell* – sell tokens from your wallet or positions.",
        "• 📊 *Positions* – view open positions and PnL.",
        "• 👀 *Watchlist* – manage tokens you are tracking.",
        "• 📈 *Limits* – set limit orders for automatic execution.",
        "• 🔄 *DCA* – schedule dollar-cost averaging orders.",
        "• 🤖 *Copy Trade* – mirror trades from other users.",
        "• 🎯 *Sniper* – automatic buy when target conditions met.",
        "",
        "*⚙️ Account / Settings*",
        "• 💸 *Withdraw* – transfer SOL out of your reserve.",
        "• 👛 *Wallets* – add or remove deposit addresses.",
        "• ⚙️ *Settings* – adjust preferences, gas/jito fees, custom amounts.",
        "• 🏆 *Leaderboard* – (admin) view top traders by volume.",
        "• 👥 *Referral* – manage your referral code and rewards.",
        "• ❓ *Help* – this screen (or send /help).",
        "",
        "*Other Commands*",
        "• /history [mint] – show trade history, optional token mint.",
        "• /help – display this help message.",
        "",
        "Tap a button or type a command to proceed. If you need support,",
        "contact the bot administrator or your trading team."
    ];
    return lines.join("\n");
};
exports.getHelpText = getHelpText;
const homeDashboardKeyboard = () => {
    return (0, ui_helpers_1.buildKeyboard)([
        [(0, ui_helpers_1.actionButton)("🟢 Buy", "scr_buy"), (0, ui_helpers_1.actionButton)("🔴 Sell", "scr_sell")],
        [(0, ui_helpers_1.actionButton)("📊 Positions", "scr_pos"), (0, ui_helpers_1.actionButton)("� Withdraw", "scr_withdraw")],
        [(0, ui_helpers_1.actionButton)("👀 Watchlist", "scr_watch"), (0, ui_helpers_1.actionButton)("📈 Limits", "scr_limit")],
        [(0, ui_helpers_1.actionButton)("🔄 DCA", "scr_dca"), (0, ui_helpers_1.actionButton)("🤖 Copy", "scr_copy")],
        [(0, ui_helpers_1.actionButton)("🎯 Sniper", "scr_sniper"), (0, ui_helpers_1.actionButton)("👛 Wallets", "scr_wallets")],
        [(0, ui_helpers_1.actionButton)("⚙️ Settings", "scr_settings"), (0, ui_helpers_1.actionButton)("👥 Referral", "scr_referral")],
        [(0, ui_helpers_1.actionButton)("🏆 Leaderboard", "scr_leaderboard"), (0, ui_helpers_1.actionButton)("❓ Help", "scr_help")],
        [(0, ui_helpers_1.actionButton)("🔄 Refresh", "refresh")]
    ]);
};
exports.homeDashboardKeyboard = homeDashboardKeyboard;
const renderHomeDashboard = async (bot, chatId, messageId) => {
    const text = await (0, exports.getHomeDashboardText)(chatId);
    const opts = {
        parse_mode: "HTML",
        reply_markup: (0, exports.homeDashboardKeyboard)(),
        disable_web_page_preview: true,
    };
    if (messageId) {
        await bot.editMessageText(text, { chat_id: chatId, message_id: messageId, ...opts });
        return;
    }
    await bot.sendMessage(chatId, text, opts);
};
exports.renderHomeDashboard = renderHomeDashboard;
const screenRouterHandler = async (bot, callbackMessage, data) => {
    const chatId = callbackMessage.chat.id;
    const messageId = callbackMessage.message_id;
    const username = callbackMessage.chat.username || "";
    if (data.screen_id === "BUY_ENTER_TOKEN" || data.screen_id === "BUY_TOKEN_OVERVIEW" || data.screen_id === "BUY_CONFIRM") {
        const { handleBuyCallbacks } = await Promise.resolve().then(() => __importStar(require("./buy.flow")));
        await handleBuyCallbacks(bot, callbackMessage, data);
        return;
    }
    if (data.screen_id === "SELL_SELECT_TOKEN" || data.screen_id === "SELL_TOKEN_OVERVIEW" || data.screen_id === "SELL_CONFIRM") {
        const { handleSellCallbacks } = await Promise.resolve().then(() => __importStar(require("./sell.flow")));
        await handleSellCallbacks(bot, callbackMessage, data);
        return;
    }
    if (data.screen_id === "SETTINGS") {
        const { handleSettingsCallbacks } = await Promise.resolve().then(() => __importStar(require("./settings.flow")));
        await handleSettingsCallbacks(bot, callbackMessage, data);
        return;
    }
    if (data.screen_id === "POSITIONS" || data.screen_id === "POSITION_DETAIL") {
        const { handlePositionsCallbacks } = await Promise.resolve().then(() => __importStar(require("./positions.flow")));
        await handlePositionsCallbacks(bot, callbackMessage, data);
        return;
    }
    if (data.screen_id === "WALLETS") {
        const { handleWalletsCallbacks } = await Promise.resolve().then(() => __importStar(require("./wallet.flow")));
        await handleWalletsCallbacks(bot, callbackMessage, data);
        return;
    }
    if (data.screen_id === "WITHDRAW") {
        const { handleWithdrawCallbacks } = await Promise.resolve().then(() => __importStar(require("./withdraw.flow")));
        await handleWithdrawCallbacks(bot, callbackMessage, data);
        return;
    }
    if (data.screen_id === "REFERRAL") {
        const { renderReferralScreen } = await Promise.resolve().then(() => __importStar(require("./referral.flow")));
        await renderReferralScreen(bot, chatId, messageId, username);
        return;
    }
    if (data.screen_id === "LEADERBOARD") {
        const { handleLeaderboardCallbacks } = await Promise.resolve().then(() => __importStar(require("./leaderboard.flow")));
        await handleLeaderboardCallbacks(bot, callbackMessage, data);
        return;
    }
    switch (data.screen_id) {
        case "HOME_DASHBOARD":
            await (0, exports.renderHomeDashboard)(bot, chatId, messageId);
            return;
        case "WATCHLIST":
            {
                const { renderWatchlistScreen } = await Promise.resolve().then(() => __importStar(require("./watchlist.flow")));
                await renderWatchlistScreen(bot, chatId, messageId, username);
            }
            return;
        case "LIMIT_ORDERS":
            {
                const { renderLimitOrdersScreen } = await Promise.resolve().then(() => __importStar(require("./limit.orders.flow")));
                await renderLimitOrdersScreen(bot, chatId, messageId, username);
            }
            return;
        case "DCA_ORDERS":
            {
                const { renderDcaOrdersScreen } = await Promise.resolve().then(() => __importStar(require("./dca.flow")));
                await renderDcaOrdersScreen(bot, chatId, messageId, username);
            }
            return;
        case "COPY_TRADE":
            {
                const { renderCopyTradeScreen } = await Promise.resolve().then(() => __importStar(require("./copytrade.flow")));
                await renderCopyTradeScreen(bot, chatId, messageId, username);
            }
            return;
        case "SNIPER":
            {
                const { renderSniperScreen } = await Promise.resolve().then(() => __importStar(require("./sniper.flow")));
                await renderSniperScreen(bot, chatId, messageId, username);
            }
            return;
        case "HELP":
            {
                const helpText = (0, exports.getHelpText)();
                const keyboard = (0, ui_helpers_1.buildKeyboard)([[(0, ui_helpers_1.actionButton)("⬅️ Back", (0, exports.screenRouteCb)("HOME_DASHBOARD"))]]);
                await bot.editMessageText(helpText, {
                    chat_id: chatId,
                    message_id: messageId,
                    parse_mode: "Markdown",
                    reply_markup: keyboard
                });
            }
            return;
        default:
            await (0, exports.renderHomeDashboard)(bot, chatId, messageId);
            return;
    }
};
exports.screenRouterHandler = screenRouterHandler;
