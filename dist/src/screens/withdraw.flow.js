"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleWithdrawCallbacks = exports.renderWithdrawScreen = void 0;
const home_dashboard_1 = require("./home.dashboard");
const ui_helpers_1 = require("./ui.helpers");
const withdraw_sol_service_1 = require("../services/withdraw.sol.service");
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
const renderWithdrawScreen = async (bot, chatId, messageId, step = "ENTER_ADDRESS", state = {}) => {
    const { address = "—", amount = "—" } = state;
    let body = "";
    if (step === "ENTER_ADDRESS")
        body = "Step 1: *Enter address*\n\nReply with the destination address.";
    if (step === "ENTER_AMOUNT")
        body = `Step 2: *Enter amount*\n\nDestination: \`${address}\`\nReply with the amount (SOL).`;
    if (step === "CONFIRM")
        body = `Step 3: *Confirm*\n\nTo: \`${address}\`\nAmount: *${amount} SOL*`;
    const text = ["💸 *Withdraw*", "", body].join("\n");
    const rows = [];
    if (step === "CONFIRM") {
        rows.push([(0, ui_helpers_1.actionButton)("✅ Confirm", (0, home_dashboard_1.screenRouteCb)("WITHDRAW", "CONFIRM", { address, amount })), (0, ui_helpers_1.actionButton)("❌ Cancel", (0, home_dashboard_1.screenRouteCb)("WITHDRAW", "CANCEL"))]);
    }
    rows.push([(0, ui_helpers_1.actionButton)("🔙 Back", (0, home_dashboard_1.screenRouteCb)(step === "ENTER_ADDRESS" ? "HOME_DASHBOARD" : "WITHDRAW", step === "ENTER_AMOUNT" ? "BACK_TO_ADDRESS" : "BACK_TO_AMOUNT", { address, amount })), (0, ui_helpers_1.actionButton)("🔄 Refresh", (0, home_dashboard_1.screenRouteCb)("WITHDRAW", "REFRESH", { step, address, amount }))]);
    await editOrSend(bot, chatId, messageId, text, (0, ui_helpers_1.buildKeyboard)(rows));
};
exports.renderWithdrawScreen = renderWithdrawScreen;
const handleWithdrawCallbacks = async (bot, callbackMessage, data) => {
    const chatId = callbackMessage.chat.id;
    const messageId = callbackMessage.message_id;
    const action = (data.action || "OPEN").toUpperCase();
    const address = data.address;
    const amount = data.amount;
    const step = data.step || "ENTER_ADDRESS";
    if (action === "OPEN") {
        await (0, exports.renderWithdrawScreen)(bot, chatId, messageId, "ENTER_ADDRESS", {});
        // wait for address input
        const username = callbackMessage.chat.username;
        if (username) {
            await ui_state_service_1.UiStateService.set(username, { screen_id: "WITHDRAW_INPUT", chat_id: chatId, message_id: messageId, context: { step: "ENTER_ADDRESS" } });
        }
        return;
    }
    if (action === "REFRESH") {
        await (0, exports.renderWithdrawScreen)(bot, chatId, messageId, step, { address, amount });
        return;
    }
    if (action === "BACK_TO_ADDRESS") {
        await (0, exports.renderWithdrawScreen)(bot, chatId, messageId, "ENTER_ADDRESS", { address, amount });
        const username = callbackMessage.chat.username;
        if (username) {
            await ui_state_service_1.UiStateService.set(username, { screen_id: "WITHDRAW_INPUT", chat_id: chatId, message_id: messageId, context: { step: "ENTER_ADDRESS" } });
        }
        return;
    }
    if (action === "BACK_TO_AMOUNT") {
        await (0, exports.renderWithdrawScreen)(bot, chatId, messageId, "ENTER_AMOUNT", { address, amount });
        const username = callbackMessage.chat.username;
        if (username) {
            await ui_state_service_1.UiStateService.set(username, { screen_id: "WITHDRAW_INPUT", chat_id: chatId, message_id: messageId, context: { step: "ENTER_AMOUNT", address } });
        }
        return;
    }
    if (action === "CANCEL") {
        await (0, exports.renderWithdrawScreen)(bot, chatId, messageId, "ENTER_ADDRESS", {});
        const username = callbackMessage.chat.username;
        if (username)
            await ui_state_service_1.UiStateService.clear(username);
        return;
    }
    if (action === "CONFIRM") {
        const username = callbackMessage.chat.username;
        if (!username)
            return;
        try {
            const amt = Number(amount || 0);
            const sig = await withdraw_sol_service_1.WithdrawSolService.send(username, String(address), amt);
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
            const keyboard = (0, ui_helpers_1.buildKeyboard)([[(0, ui_helpers_1.actionButton)("🏠 Home", (0, home_dashboard_1.screenRouteCb)("HOME_DASHBOARD"))]]);
            await editOrSend(bot, chatId, messageId, text, keyboard);
            await ui_state_service_1.UiStateService.clear(username);
            return;
        }
        catch (e) {
            const text = [
                "💸 *Withdraw*",
                "",
                "❌ *Failed*",
                "",
                `${String(e?.message || e)}`,
            ].join("\n");
            const keyboard = (0, ui_helpers_1.buildKeyboard)([[(0, ui_helpers_1.actionButton)("🔙 Back", (0, home_dashboard_1.screenRouteCb)("WITHDRAW", "OPEN"))]]);
            await editOrSend(bot, chatId, messageId, text, keyboard);
            return;
        }
    }
    // Unknown action -> open
    await (0, exports.renderWithdrawScreen)(bot, chatId, messageId, "ENTER_ADDRESS", {});
};
exports.handleWithdrawCallbacks = handleWithdrawCallbacks;
