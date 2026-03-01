"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleRewardsWithdrawCallbacks = exports.renderRewardsWithdrawScreen = void 0;
const ui_helpers_1 = require("./ui.helpers");
const user_service_1 = require("../services/user.service");
const ui_state_service_1 = require("../services/ui.state.service");
const rewards_withdraw_service_1 = require("../services/rewards.withdraw.service");
const home_dashboard_1 = require("./home.dashboard");
const renderRewardsWithdrawScreen = async (bot, chatId, messageId, username) => {
    const user = await user_service_1.UserService.findOne({ username });
    const referral = Number(user?.referral_earnings_sol || 0);
    const cashback = Number(user?.cashback_earnings_sol || 0);
    const total = referral + cashback;
    const dest = (await ui_state_service_1.UiStateService.get(username))?.context?.rewards_withdraw_to || user?.wallet_address || '';
    const text = `💸 *Withdraw Rewards*\n\n` +
        `👥 Referral: *${referral.toFixed(4)} SOL*\n` +
        `🔥 Cashback: *${cashback.toFixed(4)} SOL*\n` +
        `━━━━━━━━━━━━\n` +
        `💰 Total: *${total.toFixed(4)} SOL*\n\n` +
        `Destination: *${dest ? `\`${dest}\`` : '—'}*\n\n` +
        `Proceed to withdraw all rewards?`;
    const keyboard = (0, ui_helpers_1.buildKeyboard)([
        [(0, ui_helpers_1.actionButton)("✅ Confirm", "rewards_withdraw_confirm"), (0, ui_helpers_1.actionButton)("✏️ Custom Address", "rewards_withdraw_custom")],
        [(0, ui_helpers_1.actionButton)("❌ Cancel", (0, home_dashboard_1.screenRouteCb)("REFERRAL"))],
        [(0, ui_helpers_1.actionButton)("🔙 Back", (0, home_dashboard_1.screenRouteCb)("REFERRAL")), (0, ui_helpers_1.actionButton)("🔄 Refresh", "rewards_withdraw_open")],
    ]);
    await bot.editMessageText(text, {
        chat_id: chatId,
        message_id: messageId,
        parse_mode: "Markdown",
        reply_markup: keyboard
    });
};
exports.renderRewardsWithdrawScreen = renderRewardsWithdrawScreen;
const handleRewardsWithdrawCallbacks = async (bot, chatId, messageId, username, command) => {
    if (command === "rewards_withdraw_open") {
        return (0, exports.renderRewardsWithdrawScreen)(bot, chatId, messageId, username);
    }
    if (command === "rewards_withdraw_confirm") {
        try {
            const res = await rewards_withdraw_service_1.RewardsWithdrawService.withdrawAllToUserWallet(username);
            const text = `✅ *Rewards Withdrawal Sent*\n\n` +
                `Amount: *${res.amountSol.toFixed(4)} SOL*\n` +
                `Tx: \`${res.signature}\``;
            await bot.editMessageText(text, {
                chat_id: chatId,
                message_id: messageId,
                parse_mode: "Markdown",
                reply_markup: (0, ui_helpers_1.buildKeyboard)([[(0, ui_helpers_1.actionButton)("🔙 Back", (0, home_dashboard_1.screenRouteCb)("REFERRAL"))]])
            });
        }
        catch (e) {
            await bot.editMessageText(`❌ *Withdraw failed*\n\n${String(e?.message || e)}`, {
                chat_id: chatId,
                message_id: messageId,
                parse_mode: "Markdown",
                reply_markup: (0, ui_helpers_1.buildKeyboard)([[(0, ui_helpers_1.actionButton)("🔙 Back", (0, home_dashboard_1.screenRouteCb)("REFERRAL")), (0, ui_helpers_1.actionButton)("🔄 Retry", "rewards_withdraw_open")]])
            });
        }
    }
};
exports.handleRewardsWithdrawCallbacks = handleRewardsWithdrawCallbacks;
