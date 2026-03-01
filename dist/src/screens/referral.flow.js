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
exports.handleReferralText = exports.handleReferralCallback = exports.renderLeaderboardScreen = exports.renderWithdrawScreen = exports.renderReferralScreen = void 0;
const home_dashboard_1 = require("./home.dashboard");
const ui_helpers_1 = require("./ui.helpers");
const referral_rewards_service_1 = require("../services/referral.rewards.service");
const user_service_1 = require("../services/user.service");
const ui_state_service_1 = require("../services/ui.state.service");
const editOrSend = async (bot, chatId, messageId, text, keyboard) => {
    try {
        await bot.editMessageText(text, {
            chat_id: chatId,
            message_id: messageId,
            parse_mode: "Markdown",
            reply_markup: keyboard,
            disable_web_page_preview: true,
        });
    }
    catch (e) {
        // If message can't be edited (too old / not modified), send a new one.
        await bot.sendMessage(chatId, text, {
            parse_mode: "Markdown",
            reply_markup: keyboard,
            disable_web_page_preview: true,
        });
    }
};
const renderReferralScreen = async (bot, chatId, messageId, username) => {
    try {
        // Import here to avoid circular deps
        const { GenerateReferralCode } = await Promise.resolve().then(() => __importStar(require('./referral.link.handler')));
        let link = await referral_rewards_service_1.ReferralService.getReferralLink(username, process.env.BOT_USERNAME || "CoinHunterBot");
        // Generate referral code if user doesn't have one
        if (!link) {
            await GenerateReferralCode(username);
            link = await referral_rewards_service_1.ReferralService.getReferralLink(username, process.env.BOT_USERNAME || "CoinHunterBot");
        }
        const stats = await referral_rewards_service_1.ReferralService.getReferralStats(username);
        const linkText = link || "(No referral link yet)";
        const text = `👥 *Referral Program*\n\n` +
            `🔗 *Your Referral Link:*\n` +
            `\`${linkText}\`\n\n` +
            `📊 *Your Stats*\n` +
            `👤 Referred: *${stats.referredCount}* users\n` +
            `💰 Referral: *${stats.referralEarned.toFixed(4)}* SOL\n` +
            `🔥 Cashback: *${stats.cashbackEarned.toFixed(4)}* SOL\n` +
            `📈 Total: *${(stats.referralEarned + stats.cashbackEarned).toFixed(4)}* SOL\n\n` +
            `_No minimum for withdrawal_`;
        const keyboard = (0, ui_helpers_1.buildKeyboard)([
            [(0, ui_helpers_1.actionButton)("💸 Withdraw", "ref_withdraw"), (0, ui_helpers_1.actionButton)("🏆 Leaderboard", "ref_leaderboard")],
            [(0, ui_helpers_1.actionButton)("🔙 Back", (0, home_dashboard_1.screenRouteCb)("HOME_DASHBOARD"))],
        ]);
        await editOrSend(bot, chatId, messageId, text, keyboard);
    }
    catch (e) {
        console.error("Error rendering referral screen:", e);
    }
};
exports.renderReferralScreen = renderReferralScreen;
const renderWithdrawScreen = async (bot, chatId, messageId, username) => {
    try {
        const rewards = await referral_rewards_service_1.ReferralService.getAvailableRewards(username);
        const text = `💸 *Withdraw Rewards*\n\n` +
            `💰 *Available to Withdraw:*\n` +
            `Referral: *${rewards.referralAvailable.toFixed(4)}* SOL\n` +
            `Cashback: *${rewards.cashbackAvailable.toFixed(4)}* SOL\n` +
            `Total: *${(rewards.referralAvailable + rewards.cashbackAvailable).toFixed(4)}* SOL\n\n` +
            `_Choose amount to withdraw_`;
        const keyboard = (0, ui_helpers_1.buildKeyboard)([
            [(0, ui_helpers_1.actionButton)("📊 All Rewards", "ref_withdraw_all"), (0, ui_helpers_1.actionButton)("💵 Custom Amount", "ref_withdraw_custom")],
            [(0, ui_helpers_1.actionButton)("🔙 Back", "ref_back")],
        ]);
        await editOrSend(bot, chatId, messageId, text, keyboard);
    }
    catch (e) {
        console.error("Error rendering withdraw screen:", e);
    }
};
exports.renderWithdrawScreen = renderWithdrawScreen;
const renderLeaderboardScreen = async (bot, chatId, messageId, metric = "REFERRAL", page = 0) => {
    try {
        const leaderboard = await referral_rewards_service_1.ReferralService.getLeaderboard(metric, 5, page * 5);
        let text = `🏆 *Leaderboard - ${metric === "REFERRAL" ? "Top Referrers" : "Top Volume"}*\n\n`;
        if (!leaderboard.length) {
            text += "No data yet.";
        }
        else {
            for (let i = 0; i < leaderboard.length; i++) {
                const entry = leaderboard[i];
                const medal = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : "  ";
                text += `${medal} #${entry.rank} *${entry.username}* — ${entry.description}\n`;
            }
        }
        const keyboard = (0, ui_helpers_1.buildKeyboard)([
            [
                (0, ui_helpers_1.actionButton)(metric === "REFERRAL" ? "📈 Volume" : "👥 Referral", `ref_lb_${metric === "REFERRAL" ? "VOLUME" : "REFERRAL"}_0`),
                page > 0 ? (0, ui_helpers_1.actionButton)("⬅ Prev", `ref_lb_${metric}_${page - 1}`) : (0, ui_helpers_1.actionButton)("⬅ Prev", "ref_lb_noop"),
                (0, ui_helpers_1.actionButton)("➡ Next", `ref_lb_${metric}_${page + 1}`),
            ],
            [(0, ui_helpers_1.actionButton)("🔙 Back", "ref_back")],
        ]);
        await editOrSend(bot, chatId, messageId, text, keyboard);
    }
    catch (e) {
        console.error("Error rendering leaderboard:", e);
    }
};
exports.renderLeaderboardScreen = renderLeaderboardScreen;
const handleReferralCallback = async (bot, callbackQuery, data) => {
    const msg = callbackQuery.message;
    const chatId = msg.chat.id;
    const messageId = msg.message_id;
    const username = callbackQuery.from?.username;
    if (!username)
        return;
    const cmd = data.command || "";
    if (cmd === "ref_withdraw") {
        await (0, exports.renderWithdrawScreen)(bot, chatId, messageId, username);
        return;
    }
    if (cmd === "ref_leaderboard") {
        await (0, exports.renderLeaderboardScreen)(bot, chatId, messageId, "REFERRAL", 0);
        return;
    }
    if (cmd === "ref_withdraw_all") {
        const rewards = await referral_rewards_service_1.ReferralService.getAvailableRewards(username);
        const total = rewards.referralAvailable + rewards.cashbackAvailable;
        if (total < 0.001) {
            await bot.answerCallbackQuery({ callback_query_id: callbackQuery.id || "", text: "❌ Nothing to withdraw", show_alert: true }).catch(() => { });
            return;
        }
        await ui_state_service_1.UiStateService.set(username, {
            screen_id: "REFERRAL",
            chat_id: chatId,
            message_id: msg.message_id,
            context: { mode: "WITHDRAW_CONFIRM", amount: total },
        });
        const keyboard = (0, ui_helpers_1.buildKeyboard)([[(0, ui_helpers_1.actionButton)("✅ Confirm", "ref_withdraw_confirm"), (0, ui_helpers_1.actionButton)("❌ Cancel", "ref_back")]]);
        await editOrSend(bot, chatId, messageId, `💸 *Confirm Withdrawal*\\n\\nAmount: *${total.toFixed(4)}* SOL\\n\\n⏳ Processing...`, keyboard);
        return;
    }
    if (cmd === "ref_withdraw_custom") {
        await ui_state_service_1.UiStateService.set(username, {
            screen_id: "REFERRAL",
            chat_id: chatId,
            message_id: msg.message_id,
            context: { mode: "WITHDRAW_CUSTOM_AMOUNT" },
        });
        await bot.sendMessage(chatId, "💵 Enter amount in SOL (e.g., 0.5):");
        return;
    }
    if (cmd.startsWith("ref_lb_")) {
        const parts = cmd.split("_");
        const metric = parts[2] || "REFERRAL";
        const page = parseInt(parts[3] || "0");
        await (0, exports.renderLeaderboardScreen)(bot, chatId, messageId, metric, page);
        return;
    }
    if (cmd === "ref_back") {
        const user = await user_service_1.UserService.findOne({ username });
        await (0, exports.renderReferralScreen)(bot, chatId, messageId, username);
        return;
    }
};
exports.handleReferralCallback = handleReferralCallback;
const handleReferralText = async (bot, msg, username) => {
    const ui = await ui_state_service_1.UiStateService.get(username);
    if (!ui || ui.screen_id !== "REFERRAL")
        return false;
    const chatId = ui.chat_id;
    const mode = ui.context?.mode;
    const text = (msg.text || "").trim();
    if (mode === "WITHDRAW_CUSTOM_AMOUNT") {
        const amount = parseFloat(text);
        if (isNaN(amount) || amount <= 0) {
            await bot.sendMessage(chatId, "❌ Invalid amount");
            return true;
        }
        const rewards = await referral_rewards_service_1.ReferralService.getAvailableRewards(username);
        const total = rewards.referralAvailable + rewards.cashbackAvailable;
        if (amount > total) {
            await bot.sendMessage(chatId, `❌ Amount exceeds available: ${total.toFixed(4)} SOL`);
            return true;
        }
        await ui_state_service_1.UiStateService.set(username, {
            screen_id: "REFERRAL",
            chat_id: chatId,
            message_id: msg.message_id,
            context: { mode: "WITHDRAW_CONFIRM", amount },
        });
        const keyboard = (0, ui_helpers_1.buildKeyboard)([[(0, ui_helpers_1.actionButton)("✅ Confirm", "ref_withdraw_confirm"), (0, ui_helpers_1.actionButton)("❌ Cancel", "ref_back")]]);
        await bot.sendMessage(chatId, `💸 *Confirm Withdrawal*\n\nAmount: *${amount.toFixed(4)}* SOL`, {
            parse_mode: "Markdown",
            reply_markup: keyboard,
        });
        return true;
    }
    return false;
};
exports.handleReferralText = handleReferralText;
