import TelegramBot, { InlineKeyboardMarkup, CallbackQuery } from "node-telegram-bot-api";
import { ScreenId, screenRouteCb } from "./home.dashboard";
import { buildKeyboard, actionButton, separatorLine } from "./ui.helpers";
import { ReferralService } from "../services/referral.rewards.service";
import { UserService } from "../services/user.service";
import { UiStateService } from "../services/ui.state.service";

const editOrSend = async (
  bot: TelegramBot,
  chatId: number,
  messageId: number,
  text: string,
  keyboard: InlineKeyboardMarkup
) => {
  try {
    await bot.editMessageText(text, {
      chat_id: chatId,
      message_id: messageId,
      parse_mode: "Markdown",
      reply_markup: keyboard,
      disable_web_page_preview: true,
    });
  } catch (e) {
    // If message can't be edited (too old / not modified), send a new one.
    await bot.sendMessage(chatId, text, {
      parse_mode: "Markdown",
      reply_markup: keyboard,
      disable_web_page_preview: true,
    });
  }
};

export const renderReferralScreen = async (
  bot: TelegramBot,
  chatId: number,
  messageId: number,
  username: string
) => {
  try {
    // Import here to avoid circular deps
    const { GenerateReferralCode } = await import('./referral.link.handler');
    
    let link = await ReferralService.getReferralLink(username, process.env.BOT_USERNAME || "CoinHunterBot");
    
    // Generate referral code if user doesn't have one
    if (!link) {
      await GenerateReferralCode(username);
      link = await ReferralService.getReferralLink(username, process.env.BOT_USERNAME || "CoinHunterBot");
    }
    
    const stats = await ReferralService.getReferralStats(username);
    const linkText = link || "(No referral link yet)";

    const text =
      `👥 *Referral Program*\n\n` +
      `🔗 *Your Referral Link:*\n` +
      `\`${linkText}\`\n\n` +
      `📊 *Your Stats*\n` +
      `👤 Referred: *${stats.referredCount}* users\n` +
      `💰 Referral: *${stats.referralEarned.toFixed(4)}* SOL\n` +
      `🔥 Cashback: *${stats.cashbackEarned.toFixed(4)}* SOL\n` +
      `📈 Total: *${(stats.referralEarned + stats.cashbackEarned).toFixed(4)}* SOL\n\n` +
      `_No minimum for withdrawal_`;

    const keyboard = buildKeyboard([
      [actionButton("💸 Withdraw", "ref_withdraw"), actionButton("🏆 Leaderboard", "ref_leaderboard")],
      [actionButton("🔙 Back", screenRouteCb("HOME_DASHBOARD"))],
    ]);

    await editOrSend(bot, chatId, messageId, text, keyboard);
  } catch (e) {
    console.error("Error rendering referral screen:", e);
  }
};

export const renderWithdrawScreen = async (
  bot: TelegramBot,
  chatId: number,
  messageId: number,
  username: string
) => {
  try {
    const rewards = await ReferralService.getAvailableRewards(username);

    const text =
      `💸 *Withdraw Rewards*\n\n` +
      `💰 *Available to Withdraw:*\n` +
      `Referral: *${rewards.referralAvailable.toFixed(4)}* SOL\n` +
      `Cashback: *${rewards.cashbackAvailable.toFixed(4)}* SOL\n` +
      `Total: *${(rewards.referralAvailable + rewards.cashbackAvailable).toFixed(4)}* SOL\n\n` +
      `_Choose amount to withdraw_`;

    const keyboard = buildKeyboard([
      [actionButton("📊 All Rewards", "ref_withdraw_all"), actionButton("💵 Custom Amount", "ref_withdraw_custom")],
      [actionButton("🔙 Back", "ref_back")],
    ]);

    await editOrSend(bot, chatId, messageId, text, keyboard);
  } catch (e) {
    console.error("Error rendering withdraw screen:", e);
  }
};
export const renderLeaderboardScreen = async (
  bot: TelegramBot,
  chatId: number,
  messageId: number,
  metric: "VOLUME" | "REFERRAL" = "REFERRAL",
  page: number = 0
) => {
  try {
    const leaderboard = await ReferralService.getLeaderboard(metric, 5, page * 5);

    let text = `🏆 *Leaderboard - ${metric === "REFERRAL" ? "Top Referrers" : "Top Volume"}*\n\n`;

    if (!leaderboard.length) {
      text += "No data yet.";
    } else {
      for (let i = 0; i < leaderboard.length; i++) {
        const entry = leaderboard[i];
        const medal = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : "  ";
        text += `${medal} #${entry.rank} *${entry.username}* — ${entry.description}\n`;
      }
    }

    const keyboard = buildKeyboard([
      [
        actionButton(metric === "REFERRAL" ? "📈 Volume" : "👥 Referral", `ref_lb_${metric === "REFERRAL" ? "VOLUME" : "REFERRAL"}_0`),
        page > 0 ? actionButton("⬅ Prev", `ref_lb_${metric}_${page - 1}`) : actionButton("⬅ Prev", "ref_lb_noop"),
        actionButton("➡ Next", `ref_lb_${metric}_${page + 1}`),
      ],
      [actionButton("🔙 Back", "ref_back")],
    ]);

    await editOrSend(bot, chatId, messageId, text, keyboard);
  } catch (e) {
    console.error("Error rendering leaderboard:", e);
  }
};
export const handleReferralCallback = async (
  bot: TelegramBot,
  callbackQuery: CallbackQuery,
  data: any
) => {
  const msg = callbackQuery.message as any;
  const chatId = msg.chat.id;
  const messageId = msg.message_id;
  const username = callbackQuery.from?.username;
  if (!username) return;

  const cmd = data.command || "";

  if (cmd === "ref_withdraw") {
    await renderWithdrawScreen(bot, chatId, messageId, username);
    return;
  }

  if (cmd === "ref_leaderboard") {
    await renderLeaderboardScreen(bot, chatId, messageId, "REFERRAL", 0);
    return;
  }

  if (cmd === "ref_withdraw_all") {
    const rewards = await ReferralService.getAvailableRewards(username);
    const total = rewards.referralAvailable + rewards.cashbackAvailable;

    if (total < 0.001) {
      await bot.answerCallbackQuery({ callback_query_id: callbackQuery.id || "", text: "❌ Nothing to withdraw", show_alert: true }).catch(() => {});
      return;
    }

    await UiStateService.set(username, {
      screen_id: "REFERRAL",
      chat_id: chatId,
      message_id: msg.message_id,
      context: { mode: "WITHDRAW_CONFIRM", amount: total },
    });

    const keyboard = buildKeyboard([[actionButton("✅ Confirm", "ref_withdraw_confirm"), actionButton("❌ Cancel", "ref_back")]]);
    await editOrSend(bot, chatId, messageId, `💸 *Confirm Withdrawal*\\n\\nAmount: *${total.toFixed(4)}* SOL\\n\\n⏳ Processing...`, keyboard);
    return;
  }

  if (cmd === "ref_withdraw_custom") {
    await UiStateService.set(username, {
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
    const metric = (parts[2] as "VOLUME" | "REFERRAL") || "REFERRAL";
    const page = parseInt(parts[3] || "0");
    await renderLeaderboardScreen(bot, chatId, messageId, metric, page);
    return;
  }

  if (cmd === "ref_back") {
    const user: any = await UserService.findOne({ username });
    await renderReferralScreen(bot, chatId, messageId, username);
    return;
  }
};
export const handleReferralText = async (
  bot: TelegramBot,
  msg: any,
  username: string
) => {
  const ui = await UiStateService.get(username);
  if (!ui || ui.screen_id !== "REFERRAL") return false;

  const chatId = ui.chat_id;
  const mode = ui.context?.mode;
  const text = (msg.text || "").trim();

  if (mode === "WITHDRAW_CUSTOM_AMOUNT") {
    const amount = parseFloat(text);
    if (isNaN(amount) || amount <= 0) {
      await bot.sendMessage(chatId, "❌ Invalid amount");
      return true;
    }

    const rewards = await ReferralService.getAvailableRewards(username);
    const total = rewards.referralAvailable + rewards.cashbackAvailable;

    if (amount > total) {
      await bot.sendMessage(chatId, `❌ Amount exceeds available: ${total.toFixed(4)} SOL`);
      return true;
    }

    await UiStateService.set(username, {
      screen_id: "REFERRAL",
      chat_id: chatId,
      message_id: msg.message_id,
      context: { mode: "WITHDRAW_CONFIRM", amount },
    });

    const keyboard = buildKeyboard([[actionButton("✅ Confirm", "ref_withdraw_confirm"), actionButton("❌ Cancel", "ref_back")]]);
    await bot.sendMessage(chatId, `💸 *Confirm Withdrawal*\n\nAmount: *${amount.toFixed(4)}* SOL`, {
      parse_mode: "Markdown",
      reply_markup: keyboard,
    });
    return true;
  }

  return false;
};
