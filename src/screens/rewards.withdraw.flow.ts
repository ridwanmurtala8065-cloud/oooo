import TelegramBot from "node-telegram-bot-api";
import { buildKeyboard, actionButton } from "./ui.helpers";
import { UserService } from "../services/user.service";
import { UiStateService } from "../services/ui.state.service";
import { RewardsWithdrawService } from "../services/rewards.withdraw.service";
import { screenRouteCb } from "./home.dashboard";

export const renderRewardsWithdrawScreen = async (bot: TelegramBot, chatId: number, messageId: number, username: string) => {
  const user = await UserService.findOne({ username });
  const referral = Number(user?.referral_earnings_sol || 0);
  const cashback = Number(user?.cashback_earnings_sol || 0);
  const total = referral + cashback;

    const dest = (await UiStateService.get(username))?.context?.rewards_withdraw_to || user?.wallet_address || '';

  const text =
    `💸 *Withdraw Rewards*\n\n` +
    `👥 Referral: *${referral.toFixed(4)} SOL*\n` +
    `🔥 Cashback: *${cashback.toFixed(4)} SOL*\n` +
    `━━━━━━━━━━━━\n` +
    `💰 Total: *${total.toFixed(4)} SOL*\n\n` +
    `Destination: *${dest ? `\`${dest}\`` : '—'}*\n\n` +
    `Proceed to withdraw all rewards?`;

  const keyboard = buildKeyboard([
    [actionButton("✅ Confirm", "rewards_withdraw_confirm"), actionButton("✏️ Custom Address", "rewards_withdraw_custom")],
    [actionButton("❌ Cancel", screenRouteCb("REFERRAL"))],
    [actionButton("🔙 Back", screenRouteCb("REFERRAL")), actionButton("🔄 Refresh", "rewards_withdraw_open")],
  ]);

  await bot.editMessageText(text, {
    chat_id: chatId,
    message_id: messageId,
    parse_mode: "Markdown",
    reply_markup: keyboard
  });
};

export const handleRewardsWithdrawCallbacks = async (bot: TelegramBot, chatId: number, messageId: number, username: string, command: string) => {
  if (command === "rewards_withdraw_open") {
    return renderRewardsWithdrawScreen(bot, chatId, messageId, username);
  }
  if (command === "rewards_withdraw_confirm") {
    try {
      const res = await RewardsWithdrawService.withdrawAllToUserWallet(username);
      const text =
        `✅ *Rewards Withdrawal Sent*\n\n` +
        `Amount: *${res.amountSol.toFixed(4)} SOL*\n` +
        `Tx: \`${res.signature}\``;

      await bot.editMessageText(text, {
        chat_id: chatId,
        message_id: messageId,
        parse_mode: "Markdown",
        reply_markup: buildKeyboard([[actionButton("🔙 Back", screenRouteCb("REFERRAL"))]])
      });
    } catch (e: any) {
      await bot.editMessageText(`❌ *Withdraw failed*\n\n${String(e?.message || e)}`, {
        chat_id: chatId,
        message_id: messageId,
        parse_mode: "Markdown",
        reply_markup: buildKeyboard([[actionButton("🔙 Back", screenRouteCb("REFERRAL")), actionButton("🔄 Retry", "rewards_withdraw_open")]])
      });
    }
  }
};