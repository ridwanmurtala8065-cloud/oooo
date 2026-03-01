import TelegramBot, { InlineKeyboardMarkup } from "node-telegram-bot-api";
import { ScreenId, screenRouteCb } from "./home.dashboard";
import { buildKeyboard, actionButton, separatorLine } from "./ui.helpers";
import { WithdrawSolService } from "../services/withdraw.sol.service";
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

type WithdrawStep = "ENTER_ADDRESS" | "ENTER_AMOUNT" | "CONFIRM";

export const renderWithdrawScreen = async (
  bot: TelegramBot,
  chatId: number,
  messageId: number,
  step: WithdrawStep = "ENTER_ADDRESS",
  state: { address?: string; amount?: string } = {}
) => {
  const { address = "—", amount = "—" } = state;

  let body = "";
  if (step === "ENTER_ADDRESS") body = "Step 1: *Enter address*\n\nReply with the destination address.";
  if (step === "ENTER_AMOUNT") body = `Step 2: *Enter amount*\n\nDestination: \`${address}\`\nReply with the amount (SOL).`;
  if (step === "CONFIRM") body = `Step 3: *Confirm*\n\nTo: \`${address}\`\nAmount: *${amount} SOL*`;

  const text = ["💸 *Withdraw*", "", body].join("\n");

  const rows: any[] = [];
  if (step === "CONFIRM") {
    rows.push([actionButton("✅ Confirm", screenRouteCb("WITHDRAW", "CONFIRM", { address, amount })), actionButton("❌ Cancel", screenRouteCb("WITHDRAW", "CANCEL"))]);
  }
  rows.push([actionButton("🔙 Back", screenRouteCb(step === "ENTER_ADDRESS" ? "HOME_DASHBOARD" : "WITHDRAW", step === "ENTER_AMOUNT" ? "BACK_TO_ADDRESS" : "BACK_TO_AMOUNT", { address, amount })), actionButton("🔄 Refresh", screenRouteCb("WITHDRAW", "REFRESH", { step, address, amount }))]);

  await editOrSend(bot, chatId, messageId, text, buildKeyboard(rows));
};

export const handleWithdrawCallbacks = async (
  bot: TelegramBot,
  callbackMessage: TelegramBot.Message,
  data: { screen_id: ScreenId; action?: string; [k: string]: any }
) => {
  const chatId = callbackMessage.chat.id;
  const messageId = callbackMessage.message_id;
  const action = (data.action || "OPEN").toUpperCase();

  const address = data.address as string | undefined;
  const amount = data.amount as string | undefined;
  const step = (data.step as WithdrawStep | undefined) || "ENTER_ADDRESS";

  if (action === "OPEN") {
    await renderWithdrawScreen(bot, chatId, messageId, "ENTER_ADDRESS", {});
    // wait for address input
    const username = callbackMessage.chat.username;
    if (username) {
      await UiStateService.set(username, { screen_id: "WITHDRAW_INPUT", chat_id: chatId, message_id: messageId, context: { step: "ENTER_ADDRESS" } });
    }
    return;
  }

  if (action === "REFRESH") {
    await renderWithdrawScreen(bot, chatId, messageId, step, { address, amount });
    return;
  }

  if (action === "BACK_TO_ADDRESS") {
    await renderWithdrawScreen(bot, chatId, messageId, "ENTER_ADDRESS", { address, amount });
    const username = callbackMessage.chat.username;
    if (username) {
      await UiStateService.set(username, { screen_id: "WITHDRAW_INPUT", chat_id: chatId, message_id: messageId, context: { step: "ENTER_ADDRESS" } });
    }
    return;
  }

  if (action === "BACK_TO_AMOUNT") {
    await renderWithdrawScreen(bot, chatId, messageId, "ENTER_AMOUNT", { address, amount });
    const username = callbackMessage.chat.username;
    if (username) {
      await UiStateService.set(username, { screen_id: "WITHDRAW_INPUT", chat_id: chatId, message_id: messageId, context: { step: "ENTER_AMOUNT", address } });
    }
    return;
  }

  if (action === "CANCEL") {
    await renderWithdrawScreen(bot, chatId, messageId, "ENTER_ADDRESS", {});
    const username = callbackMessage.chat.username;
    if (username) await UiStateService.clear(username);
    return;
  }

  if (action === "CONFIRM") {
    const username = callbackMessage.chat.username;
    if (!username) return;

    try {
      const amt = Number(amount || 0);
      const sig = await WithdrawSolService.send(username, String(address), amt);

      const text = [
        "💸 *Withdraw*",
        "",
        "✅ *Sent!*",
        "",
        `To: \`${address || "—"}\``,
        `Amount: *${amount || "—"} SOL*`,
        "",
        `Tx: \`${sig}\``,
      ].join("\n");

      const keyboard = buildKeyboard([[actionButton("🏠 Home", screenRouteCb("HOME_DASHBOARD"))]]);

      await editOrSend(bot, chatId, messageId, text, keyboard);
      await UiStateService.clear(username);
      return;
    } catch (e: any) {
      const text = [
        "💸 *Withdraw*",
        "",
        "❌ *Failed*",
        "",
        `${String(e?.message || e)}`,
      ].join("\n");
      const keyboard = buildKeyboard([[actionButton("🔙 Back", screenRouteCb("WITHDRAW", "OPEN"))]]);
      await editOrSend(bot, chatId, messageId, text, keyboard);
      return;
    }
  }

  // Unknown action -> open
  await renderWithdrawScreen(bot, chatId, messageId, "ENTER_ADDRESS", {});
};
