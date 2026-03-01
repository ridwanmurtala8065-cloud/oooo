"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateSchedule = exports.sendMsgForAlertScheduleHandler = exports.openAlertBotDashboard = void 0;
const bot_opts_1 = require("../bot.opts");
const referral_service_1 = require("../services/referral.service");
const referral_channel_1 = require("../controllers/referral.channel");
const user_service_1 = require("../services/user.service");
const ui_helpers_1 = require("./ui.helpers");
const referral_channel_service_1 = require("../services/referral.channel.service");
const openAlertBotDashboard = async (bot, chat) => {
    try {
        const chatId = chat.id;
        const username = chat.username;
        if (!username)
            return;
        const refdata = await (0, referral_service_1.get_referrer_info)(username);
        if (!refdata) {
            bot.sendMessage(chat.id, "You have no referral code. Please create a referral code first.");
            return;
        }
        const { schedule, uniquecode } = refdata;
        const channels = await referral_channel_1.ReferralChannelController.find({
            referral_code: uniquecode,
        });
        const reply_markup = (0, ui_helpers_1.buildKeyboard)([
            [(0, ui_helpers_1.actionButton)("Alert Schedule 🕓", "alert_schedule"), { text: "Invite AlertBot 🤖", url: `https://t.me/${bot_opts_1.AlertBotID}?startgroup=tradebot` }],
            [(0, ui_helpers_1.actionButton)("Refresh bot info", "refresh_alert_bot"), (0, ui_helpers_1.actionButton)("Back", "back_from_ref")],
        ]);
        let channelList = ``;
        for (const channel of channels) {
            const { channel_name } = channel;
            channelList += `🟢 ${channel_name}\n`;
        }
        if (channels.length <= 0) {
            channelList +=
                "You have not invited our alert bot into any channel yet.\n";
        }
        const contents = `<b>AlertBot Configuration</b>\n\n` +
            `<b>Channels</b>\n` +
            `${channelList}\n` +
            "<b>Alert schedule</b>\n" +
            `Bot will send alerts every <b>${schedule ?? 30}</b> minutes.\n\n` +
            `Once you setup at least one group, you can then invite @${bot_opts_1.AlertBotID} into your group-chat.\n\n` +
            `If you want to update the settings, you can do it through the menu down below 👇🏼`;
        await bot.sendPhoto(chatId, bot_opts_1.WELCOME_REFERRAL, {
            caption: contents,
            reply_markup,
            parse_mode: "HTML",
        });
    }
    catch (e) {
        console.log("~ openAlertBotDashboard Error ~", e);
    }
};
exports.openAlertBotDashboard = openAlertBotDashboard;
const sendMsgForAlertScheduleHandler = async (bot, chat) => {
    try {
        if (!chat.username)
            return;
        const msgText = `Please, set a time alert frequency 👇🏼.`;
        const reply_markup = (0, ui_helpers_1.buildKeyboard)([
            [(0, ui_helpers_1.actionButton)("10mins", "schedule_time_10"), (0, ui_helpers_1.actionButton)("30mins", "schedule_time_30")],
            [(0, ui_helpers_1.actionButton)("1h", "schedule_time_60"), (0, ui_helpers_1.actionButton)("3h", "schedule_time_180"), (0, ui_helpers_1.actionButton)("4h", "schedule_time_240"), (0, ui_helpers_1.actionButton)("6h", "schedule_time_360")],
        ]);
        await bot.sendMessage(chat.id, msgText, {
            reply_markup,
            parse_mode: "HTML",
        });
    }
    catch (e) {
        console.log("sendMsgForChannelIDHandler", e);
    }
};
exports.sendMsgForAlertScheduleHandler = sendMsgForAlertScheduleHandler;
const updateSchedule = async (bot, chat, scheduleTime) => {
    try {
        const chatId = chat.id;
        const username = chat.username;
        if (!username)
            return;
        // update channel DB as well
        const referralChannelService = new referral_channel_service_1.ReferralChannelService();
        const result = await referralChannelService.updateReferralChannel({
            creator: username,
            platform: referral_channel_service_1.ReferralPlatform.TradeBot,
            schedule: scheduleTime,
        });
        console.log(result);
        if (!result)
            return;
        // post
        const res = await user_service_1.UserService.updateMany({ username: username }, { schedule: scheduleTime });
        if (res) {
            bot.sendMessage(chatId, "Successfully updated!");
        }
        else {
            bot.sendMessage(chatId, "Update schedule failed! Try it again");
        }
    }
    catch (e) {
        console.log("updateSchedule", e);
    }
};
exports.updateSchedule = updateSchedule;
