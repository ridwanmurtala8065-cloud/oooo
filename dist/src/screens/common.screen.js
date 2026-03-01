"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteDelayMessage = exports.sendUsernameRequiredNotification = exports.sendInsufficientNotification = exports.sendNoneExistTokenNotification = exports.sendNoneUserNotification = exports.closeInlinekeyboardOpts = exports.closeReplyMarkup = void 0;
const ui_helpers_1 = require("./ui.helpers");
exports.closeReplyMarkup = {
    parse_mode: "HTML",
    disable_web_page_preview: true,
    reply_markup: (0, ui_helpers_1.buildKeyboard)([[(0, ui_helpers_1.actionButton)("❌ Close", "dismiss_message")]]),
};
exports.closeInlinekeyboardOpts = {
    text: "❌ Close",
    callback_data: "dismiss_message",
};
const sendNoneUserNotification = async (bot, msg) => {
    const { id: chat_id } = msg.chat;
    const sentMsg = await bot.sendMessage(chat_id, "⚠︎ Error\n<b>This account does not exist. Please contact support team.</b>", exports.closeReplyMarkup);
    (0, exports.deleteDelayMessage)(bot, chat_id, sentMsg.message_id, 5000);
};
exports.sendNoneUserNotification = sendNoneUserNotification;
const sendNoneExistTokenNotification = async (bot, msg) => {
    const { id: chat_id } = msg.chat;
    const sentMsg = await bot.sendMessage(chat_id, "⚠︎ Error\n<b>This token does not exist. Please verify the mint address again or try later.</b>", {
        parse_mode: "HTML",
    });
    (0, exports.deleteDelayMessage)(bot, chat_id, sentMsg.message_id, 5000);
};
exports.sendNoneExistTokenNotification = sendNoneExistTokenNotification;
const sendInsufficientNotification = async (bot, msg) => {
    const { id: chat_id } = msg.chat;
    const sentMsg = await bot.sendMessage(chat_id, "⚠︎ Error\n<b>Insufficient amount.</b>", {
        parse_mode: "HTML",
    });
    (0, exports.deleteDelayMessage)(bot, chat_id, sentMsg.message_id, 5000);
};
exports.sendInsufficientNotification = sendInsufficientNotification;
const sendUsernameRequiredNotification = async (bot, msg) => {
    const { id: chat_id } = msg.chat;
    const sentMsg = await bot.sendMessage(chat_id, "⚠︎ Error\n<b>You have no telegram username yourself. Please edit your profile and try it again.</b>", exports.closeReplyMarkup);
};
exports.sendUsernameRequiredNotification = sendUsernameRequiredNotification;
// delay: ms
const deleteDelayMessage = (bot, chat_id, message_id, delay) => {
    try {
        setTimeout(() => {
            bot.deleteMessage(chat_id, message_id);
        }, delay);
    }
    catch (e) { }
};
exports.deleteDelayMessage = deleteDelayMessage;
