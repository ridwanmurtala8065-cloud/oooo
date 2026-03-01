"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.showWelcomeReferralProgramMessage = void 0;
const bot_opts_1 = require("../bot.opts");
const utils_1 = require("../utils");
const referral_service_1 = require("../services/referral.service");
const ui_helpers_1 = require("./ui.helpers");
const showWelcomeReferralProgramMessage = async (bot, chat, uniquecode) => {
    try {
        const chatId = chat.id;
        const inlineKeyboards = [
            [(0, ui_helpers_1.actionButton)("Manage payout 📄", "payout_address")],
            [(0, ui_helpers_1.actionButton)("Set up Alert Bot 🤖", "alert_bot"), (0, ui_helpers_1.actionButton)("❌ Close", "dismiss_message")],
        ];
        if (!uniquecode || uniquecode === "") {
            const reply_markup = (0, ui_helpers_1.buildKeyboard)([[{ text: "Create a referral code 💰", callback_data: "create_referral_code" }], ...inlineKeyboards]);
            const caption = `<b>🎉 Welcome to the referral program</b>\n\n` +
                `Please create a unique referral code to get started👇.`;
            await bot.sendPhoto(chatId, bot_opts_1.WELCOME_REFERRAL, {
                caption: caption,
                reply_markup,
                parse_mode: "HTML",
            });
        }
        else {
            const reply_markup = (0, ui_helpers_1.buildKeyboard)(inlineKeyboards);
            let num = await (0, referral_service_1.get_referral_num)(uniquecode);
            let totalAmount = await (0, referral_service_1.get_referral_amount)(uniquecode);
            const referralLink = `https://t.me/${bot_opts_1.TradeBotID}?start=${uniquecode}`;
            const contents = "<b>🎉 Welcome to referral program</b>\n\n" +
                `<b>Refer your friends and earn 25% of their fees in the first 45 days, 20% in the next 45 days and 15% forever!</b>\n\n` +
                `<b>Referred Count: ${num.num}\nSol Earned: ${totalAmount.totalAmount}</b>\n\n` +
                `<b>Your referral code 🔖</b>\n${(0, utils_1.copytoclipboard)(uniquecode)}\n\n` +
                `<b>Your referral link 🔗</b>\n${(0, utils_1.copytoclipboard)(referralLink)}\n\n` +
                // `<i>Note: Don't forget set up payout address to get paid</i>\n\n` +
                `- Share your referral link with whoever you want and earn from their swaps 🔁\n` +
                `- Check profits, payouts and change the payout address 📄\n`;
            await bot.sendPhoto(chatId, bot_opts_1.WELCOME_REFERRAL, {
                caption: contents,
                reply_markup,
                parse_mode: "HTML",
            });
        }
    }
    catch (e) {
        console.log("~ showWelcomeReferralProgramMessage Error ~", e);
    }
};
exports.showWelcomeReferralProgramMessage = showWelcomeReferralProgramMessage;
