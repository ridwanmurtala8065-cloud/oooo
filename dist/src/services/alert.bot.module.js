"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendAlertForOurChannel = exports.removeReferralChannelHandler = exports.newReferralChannelHandler = exports.alertbotModule = void 0;
const redis_1 = __importDefault(require("./redis"));
const bot_opts_1 = require("../bot.opts");
// import { ReferralChannelController } from "../controllers/referral.channel";
const referral_service_1 = require("./referral.service");
const ui_helpers_1 = require("../screens/ui.helpers");
const referral_channel_service_1 = require("./referral.channel.service");
const alertbotModule = async (bot) => {
    try {
        const referrals = await (0, referral_service_1.getReferralList)();
        if (!referrals)
            return;
        for (const referral of referrals) {
            processReferral(referral, bot);
        }
    }
    catch (e) {
        console.log("alertbotModule", e);
    }
};
exports.alertbotModule = alertbotModule;
const processReferral = async (referral, bot) => {
    try {
        const { creator, referral_code, channels, platform, schedule } = referral;
        const scheduleInseconds = parseInt(schedule) * 60;
        const isValid = await validateSchedule(referral_code, scheduleInseconds);
        if (!isValid)
            return;
        const isTradeBot = Number(platform) === referral_channel_service_1.ReferralPlatform.TradeBot;
        for (let idx = 0; idx < channels.length; idx++) {
            const { chat_id } = channels[idx];
            sendAlert(bot, chat_id, referral_code, creator, idx, isTradeBot);
        }
    }
    catch (e) {
        console.log("processReferral", e);
    }
};
const sendAlert = async (bot, channelChatId, referral_code, creator, idx, isTradeBot) => {
    try {
        if (!channelChatId || channelChatId === "")
            return;
        await bot.getChat(channelChatId);
        const botId = isTradeBot ? bot_opts_1.TradeBotID : bot_opts_1.BridgeBotID;
        const botImg = isTradeBot ? bot_opts_1.ALERT_GT_IMAGE : bot_opts_1.ALERT_GB_IMAGE;
        const txt = isTradeBot ? "Try GrowTrade Now" : "Try GrowBridge Now";
        const referralLink = `https://t.me/${botId}?start=${referral_code}`;
        const rows = [];
        rows.push([{ text: txt, url: referralLink }]);
        if (isTradeBot) {
            rows.push([{ text: "Trade with us 📈", url: "https://t.me/GrowTradeOfficial" }]);
        }
        bot.sendPhoto(channelChatId, botImg, {
            caption: "",
            reply_markup: (0, ui_helpers_1.buildKeyboard)(rows),
            parse_mode: "HTML",
        });
    }
    catch (error) {
        console.log("sendAlert Error:", channelChatId, referral_code);
        await handleError(error, creator, idx, channelChatId);
    }
};
const handleError = async (error, creator, idx, channelChatId) => {
    try {
        const errMsg = error.response.body.description;
        if (errMsg.includes("chat not found")) {
            const lastNum = await redis_1.default.get(channelChatId);
            if (!lastNum) {
                await redis_1.default.set(channelChatId, "0");
                return;
            }
            const retryCounter = parseInt(lastNum) + 1;
            if (retryCounter <= 3) {
                await redis_1.default.set(channelChatId, retryCounter.toFixed(0));
                return;
            }
            await redis_1.default.del(channelChatId);
            const res = await (0, referral_service_1.update_channel_id)(creator, idx, "delete");
            if (!res) {
                console.log("ServerError: cannot remove channel", creator, idx);
            }
        }
    }
    catch (e) {
        return;
    }
};
const validateSchedule = async (referral_code, schedule) => {
    try {
        const last_ts = await redis_1.default.get(referral_code);
        const timestamp = Date.now() / 1000;
        if (!last_ts) {
            await redis_1.default.set(referral_code, timestamp.toFixed(0));
            return true;
        }
        const last_timestamp = Number(last_ts);
        if (timestamp - last_timestamp > schedule) {
            await redis_1.default.set(referral_code, timestamp.toFixed(0));
            return true;
        }
        return false;
    }
    catch (e) {
        console.log("validateSchedule", e);
        return false;
    }
};
const newReferralChannelHandler = async (msg) => {
    try {
        const { chat, from, new_chat_members } = msg;
        if (from && new_chat_members && from.username) {
            // if bot added me, return
            if (from.is_bot)
                return;
            // if me is bot??,
            const alertbotInfo = new_chat_members.find((member) => member.username === bot_opts_1.AlertBotID);
            if (!alertbotInfo)
                return;
            const creator = from.username;
            // const refdata = await get_referrer_info(creator);
            // if (!refdata) return;
            // const referral_code = refdata.referral_code;
            const chat_id = chat.id;
            const channel_name = chat.title ?? "";
            return {
                chatId: chat_id.toString(),
                referrer: creator,
                channelName: channel_name,
                messageId: msg.message_id.toString(),
            };
            // await ReferralChannelController.create(
            //   creator,
            //   channel_name,
            //   chat_id.toString(),
            //   referral_code
            // )
        }
        return null;
    }
    catch (e) {
        console.log("newReferralChannelHandler", e);
        return null;
    }
};
exports.newReferralChannelHandler = newReferralChannelHandler;
const removeReferralChannelHandler = async (msg) => {
    try {
        const { chat, from, left_chat_member } = msg;
        if (from && left_chat_member && from.username) {
            // if bot added me, return
            if (from.is_bot)
                return;
            // if me is bot??,
            const alertbotInfo = left_chat_member.username === bot_opts_1.AlertBotID;
            if (!alertbotInfo)
                return;
            const creator = from.username;
            // const refdata = await get_referrer_info(creator);
            // if (!refdata) return;
            // const referral_code = refdata;
            const chat_id = chat.id;
            const referralChannelService = new referral_channel_service_1.ReferralChannelService();
            await referralChannelService.deleteReferralChannel({
                creator,
                // platform: ReferralPlatform.TradeBot,
                chat_id: chat_id.toString(),
                channel_name: chat.title,
            });
            // await ReferralChannelController.deleteOne({
            //   chat_id,
            //   referral_code
            // })
        }
    }
    catch (e) {
        console.log("newReferralChannelHandler", e);
    }
};
exports.removeReferralChannelHandler = removeReferralChannelHandler;
const sendAlertForOurChannel = async (alertBot) => {
    try {
        const chat_id = "-1002138253167";
        await alertBot.getChat(chat_id);
        await alertBot.sendPhoto(chat_id, bot_opts_1.ALERT_GT_IMAGE, {
            caption: "",
            reply_markup: (0, ui_helpers_1.buildKeyboard)([[{ text: "Try GrowBridge now!", url: `https://t.me/${bot_opts_1.TradeBotID}` }]]),
            parse_mode: "HTML",
        });
    }
    catch (e) {
        console.log("Channel Error", e);
    }
};
exports.sendAlertForOurChannel = sendAlertForOurChannel;
