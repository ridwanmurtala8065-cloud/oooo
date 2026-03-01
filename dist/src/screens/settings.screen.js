"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.pnlCardHandler = exports.getReplyOptionsForSettings = exports.switchAutoBuyOptsHandler = exports.switchBurnOptsHandler = exports.setCustomAutoBuyAmountHandler = exports.setCustomJitoFeeHandler = exports.setCustomJitoFeeScreenHandler = exports.changeJitoTipFeeHandler = exports.setCustomFeeHandler = exports.setCustomFeeScreenHandler = exports.changeGasFeeHandler = exports.setCustomBuyPresetHandler = exports.switchWalletHandler = exports.revealWalletPrivatekyHandler = exports.generateNewWalletHandler = exports.walletViewHandler = exports.presetBuyAmountScreenHandler = exports.autoBuyAmountScreenHandler = exports.presetBuyBtnHandler = exports.settingScreenHandler = void 0;
const wallet_service_1 = require("../services/wallet.service");
const web3_js_1 = require("@solana/web3.js");
const bs58_1 = __importDefault(require("bs58"));
const common_screen_1 = require("./common.screen");
const user_service_1 = require("../services/user.service");
const utils_1 = require("../utils");
const config_1 = require("../config");
const msglog_service_1 = require("../services/msglog.service");
const redis_1 = __importDefault(require("../services/redis"));
const bot_opts_1 = require("../bot.opts");
const user_trade_setting_service_1 = require("../services/user.trade.setting.service");
const welcome_screen_1 = require("./welcome.screen");
const referral_link_handler_1 = require("./referral.link.handler");
const token_metadata_1 = require("../services/token.metadata");
const pnl_service_1 = require("../services/pnl.service");
const raydium_token_service_1 = require("../services/raydium.token.service");
const jupiter_service_1 = require("../services/jupiter.service");
const spl_token_1 = require("@solana/spl-token");
const raydium_service_1 = require("../raydium/raydium.service");
const api_1 = require("../pump/api");
const ui_helpers_1 = require("./ui.helpers");
const settingScreenHandler = async (bot, msg, replaceId) => {
    try {
        const { chat } = msg;
        const { id: chat_id, username } = chat;
        if (!username) {
            await (0, common_screen_1.sendUsernameRequiredNotification)(bot, msg);
            return;
        }
        const user = await user_service_1.UserService.findOne({ username });
        if (!user) {
            await (0, common_screen_1.sendUsernameRequiredNotification)(bot, msg);
            return;
        }
        const { wallet_address, auto_buy, auto_buy_amount } = user;
        const caption = [`<b>GrowTrade ${config_1.GrowTradeVersion}</b>`, (0, ui_helpers_1.separatorLine)(), ``, `<b>AutoBuy</b>`, `Automatically execute buys upon pasting token address. Customize the Sol amount and press the button to activate/deactivate.`, ``, `<b>Withdraw</b>`, `Withdraw any token or Solana you have in the currently active wallet.`, ``, `<b>Your active wallet:</b>`, `${(0, utils_1.copytoclipboard)(wallet_address)}`].join("\n");
        const reply_markup = await (0, exports.getReplyOptionsForSettings)(username, auto_buy, auto_buy_amount);
        let sentMessageId = 0;
        if (replaceId) {
            bot.editMessageText(caption, {
                message_id: replaceId,
                chat_id,
                parse_mode: "HTML",
                disable_web_page_preview: true,
                reply_markup,
            });
            sentMessageId = replaceId;
        }
        else {
            const sentMessage = await bot.sendMessage(chat_id, caption, {
                parse_mode: "HTML",
                disable_web_page_preview: true,
                reply_markup,
            });
            sentMessageId = sentMessage.message_id;
        }
        await msglog_service_1.MsgLogService.create({
            username,
            mint: "slippage",
            wallet_address: wallet_address,
            chat_id,
            msg_id: sentMessageId,
            sol_amount: 0,
            spl_amount: 0,
            extra_key: 0,
        });
    }
    catch (e) {
        console.log("~ settingScreenHandler ~", e);
    }
};
exports.settingScreenHandler = settingScreenHandler;
const presetBuyBtnHandler = async (bot, msg) => {
    const { chat } = msg;
    const { id: chat_id, username, first_name, last_name } = chat;
    if (!username) {
        await (0, common_screen_1.sendUsernameRequiredNotification)(bot, msg);
        return;
    }
    const user = await user_service_1.UserService.findOne({ username });
    if (!user) {
        await (0, common_screen_1.sendNoneUserNotification)(bot, msg);
        return;
    }
    let preset_setting = user.preset_setting ?? [0.01, 1, 5, 10];
    // caption for preset buy buttons
    const caption = `⚙ Manual Buy Amount Presets\n\n` +
        `💡 <i>Click on the button that you would like to change the value of</i>`;
    const sentMessage = await bot.sendMessage(chat_id, caption, {
        parse_mode: "HTML",
        disable_web_page_preview: true,
        reply_markup: (0, ui_helpers_1.buildKeyboard)([
            [(0, ui_helpers_1.actionButton)(`Buy ${preset_setting[0]} SOL`, "preset_buy_0"), (0, ui_helpers_1.actionButton)(`Buy ${preset_setting[1]} SOL`, "preset_buy_1")],
            [(0, ui_helpers_1.actionButton)(`Buy ${preset_setting[2]} SOL`, "preset_buy_2"), (0, ui_helpers_1.actionButton)(`Buy ${preset_setting[3]} SOL`, "preset_buy_3")],
            [(0, ui_helpers_1.actionButton)(`❌ Dismiss message`, "dismiss_message")],
        ]),
    });
};
exports.presetBuyBtnHandler = presetBuyBtnHandler;
const autoBuyAmountScreenHandler = async (bot, msg, replaceId) => {
    try {
        const chat_id = msg.chat.id;
        const username = msg.chat.username;
        if (!username)
            return;
        const user = await user_service_1.UserService.findOne({ username });
        if (!user)
            return;
        const key = "autobuy_amount" + username;
        await redis_1.default.set(key, replaceId);
        const sentMessage = await bot.sendMessage(chat_id, bot_opts_1.AUTO_BUY_TEXT, {
            parse_mode: "HTML",
            reply_markup: {
                force_reply: true,
            },
        });
    }
    catch (e) {
        console.log("~buyCustomAmountScreenHandler~", e);
    }
};
exports.autoBuyAmountScreenHandler = autoBuyAmountScreenHandler;
const presetBuyAmountScreenHandler = async (bot, msg, preset_index) => {
    try {
        const chat_id = msg.chat.id;
        const username = msg.chat.username;
        if (!username)
            return;
        const user = await user_service_1.UserService.findOne({ username });
        if (!user)
            return;
        let key = "preset_index" + username;
        await redis_1.default.set(key, preset_index);
        const sentMessage = await bot.sendMessage(chat_id, bot_opts_1.PRESET_BUY_TEXT, {
            parse_mode: "HTML",
            reply_markup: {
                force_reply: true,
            },
        });
    }
    catch (e) {
        console.log("~buyCustomAmountScreenHandler~", e);
    }
};
exports.presetBuyAmountScreenHandler = presetBuyAmountScreenHandler;
const walletViewHandler = async (bot, msg) => {
    try {
        const { chat, message_id } = msg;
        const { id: chat_id, username } = chat;
        if (!username) {
            await (0, common_screen_1.sendUsernameRequiredNotification)(bot, msg);
            return;
        }
        const users = await user_service_1.UserService.findAndSort({ username });
        const activeuser = users.filter((user) => user.retired === false)[0];
        const { wallet_address } = activeuser;
        const caption = `<b>GrowTrade ${config_1.GrowTradeVersion}</b>\n\n<b>Your active wallet:</b>\n` +
            `${(0, utils_1.copytoclipboard)(wallet_address)}`;
        // const sentMessage = await bot.sendMessage(
        // chat_id,
        // caption,
        // {
        await bot.editMessageText(caption, {
            chat_id,
            message_id,
            parse_mode: "HTML",
            disable_web_page_preview: true,
            reply_markup: (0, ui_helpers_1.buildKeyboard)([
                ...users.map((user) => {
                    const { nonce, wallet_address, retired } = user;
                    return [
                        (0, ui_helpers_1.actionButton)(`${retired ? "🔴" : "🟢"} ${wallet_address}`, `wallet_${nonce}`),
                        (0, ui_helpers_1.actionButton)(`${retired ? "📌 Use this" : "🪄 In use"}`, `usewallet_${nonce}`),
                        (0, ui_helpers_1.actionButton)(`🗝 Private key`, `revealpk_${nonce}`),
                    ];
                }),
                [(0, ui_helpers_1.actionButton)("💳 Generate new wallet", "generate_wallet")],
                [(0, ui_helpers_1.actionButton)("↩️ Back", "settings"), (0, ui_helpers_1.actionButton)("❌ Close", "dismiss_message")],
            ]),
        });
    }
    catch (e) {
        console.log("~walletViewHandler~", e);
    }
};
exports.walletViewHandler = walletViewHandler;
const generateNewWalletHandler = async (bot, msg) => {
    try {
        const { chat } = msg;
        const { id: chat_id, username, first_name, last_name } = chat;
        if (!username) {
            await (0, common_screen_1.sendUsernameRequiredNotification)(bot, msg);
            return;
        }
        const users = await user_service_1.UserService.find({ username });
        if (users.length >= config_1.MAX_WALLET) {
            const limitcaption = `<b>You have generated too many wallets. Max limit: ${config_1.MAX_WALLET}.</b>\n` +
                `<i>If you need any help, please contact support team.</i>`;
            const sentmsg = await bot.sendMessage(chat_id, limitcaption, {
                parse_mode: "HTML",
            });
            (0, common_screen_1.deleteDelayMessage)(bot, chat_id, sentmsg.message_id, 10000);
            return;
        }
        // find unique private_key
        let retries = 0;
        let userdata = null;
        let private_key = "";
        let wallet_address = "";
        do {
            const keypair = web3_js_1.Keypair.generate();
            private_key = bs58_1.default.encode(keypair.secretKey);
            wallet_address = keypair.publicKey.toString();
            const wallet = await user_service_1.UserService.findOne({ wallet_address });
            if (!wallet) {
                // add
                const nonce = users.length;
                if (users.length > 0) {
                    const olduser = users[0];
                    const newUser = {
                        chat_id,
                        first_name,
                        last_name,
                        username,
                        wallet_address,
                        private_key,
                        nonce,
                        retired: true,
                        preset_setting: olduser.preset_setting,
                        referrer_code: olduser.referrer_code,
                        referrer_wallet: olduser.referrer_wallet,
                        referral_code: olduser.referral_code,
                        referral_date: olduser.referral_date,
                        schedule: olduser.schedule,
                        auto_buy: olduser.auto_buy,
                        auto_buy_amount: olduser.auto_buy_amount,
                        auto_sell_amount: olduser.auto_sell_amount,
                        burn_fee: olduser.burn_fee,
                    };
                    userdata = await user_service_1.UserService.create(newUser);
                    await wallet_service_1.WalletService.ensureMigrated(username); // true; //
                }
                else {
                    const newUser = {
                        chat_id,
                        username,
                        first_name,
                        last_name,
                        wallet_address,
                        private_key,
                        nonce,
                        retired: true,
                    };
                    userdata = await user_service_1.UserService.create(newUser);
                    await wallet_service_1.WalletService.ensureMigrated(username); // true; //
                }
            }
            else {
                retries++;
            }
        } while (retries < 5 && !userdata);
        // impossible to create
        if (!userdata) {
            await bot.sendMessage(chat_id, "Sorry, we cannot create your account. Please contact support team");
            return;
        }
        // send private key & wallet address
        const caption = `👍 Congrates! 👋\n\n` +
            `A new wallet has been generated for you. This is your wallet address\n\n` +
            `${wallet_address}\n\n` +
            `<b>Save this private key below</b>❗\n\n` +
            `<tg-spoiler>${private_key}</tg-spoiler>\n\n`;
        await bot.sendMessage(chat_id, caption, { parse_mode: "HTML", disable_web_page_preview: true, reply_markup: (0, ui_helpers_1.buildKeyboard)([[(0, ui_helpers_1.actionButton)("❌ Dismiss message", "dismiss_message")]]) });
        (0, exports.settingScreenHandler)(bot, msg, msg.message_id);
    }
    catch (e) {
        console.log("~generateNewWalletHandler~", e);
    }
};
exports.generateNewWalletHandler = generateNewWalletHandler;
const revealWalletPrivatekyHandler = async (bot, msg, nonce) => {
    try {
        const { chat } = msg;
        const { id: chat_id, username, first_name, last_name } = chat;
        if (!username) {
            await (0, common_screen_1.sendUsernameRequiredNotification)(bot, msg);
            return;
        }
        console.log(username, nonce);
        const user = await user_service_1.UserService.findLastOne({ username, nonce });
        console.log(user);
        if (!user)
            return;
        // send private key & wallet address
        const caption = `🗝 <b>Your private key</b>\n` +
            `<tg-spoiler>${await wallet_service_1.WalletService.getActivePrivateKey(username)}</tg-spoiler>\n\n`;
        await bot.sendMessage(chat_id, caption, { parse_mode: "HTML", disable_web_page_preview: true, reply_markup: (0, ui_helpers_1.buildKeyboard)([[(0, ui_helpers_1.actionButton)("❌ Dismiss message", "dismiss_message")]]) });
        // settingScreenHandler(bot, msg, msg.message_id);
    }
    catch (e) {
        console.log("~revealWalletPrivatekyHandler~", e);
    }
};
exports.revealWalletPrivatekyHandler = revealWalletPrivatekyHandler;
const switchWalletHandler = async (bot, msg, nonce) => {
    try {
        const { chat } = msg;
        const { username } = chat;
        if (!username) {
            await (0, common_screen_1.sendUsernameRequiredNotification)(bot, msg);
            return;
        }
        await user_service_1.UserService.findAndUpdateOne({ username, retired: false }, { retired: true });
        await user_service_1.UserService.findAndUpdateOne({ username, nonce }, { retired: false });
        const sentmsg = await bot.sendMessage(chat.id, "Successfully updated");
        (0, common_screen_1.deleteDelayMessage)(bot, chat.id, sentmsg.message_id, 5000);
        (0, exports.settingScreenHandler)(bot, msg, msg.message_id);
    }
    catch (e) {
        console.log("~switchWalletHandler~", e);
    }
};
exports.switchWalletHandler = switchWalletHandler;
const setCustomBuyPresetHandler = async (bot, msg, amount, reply_message_id) => {
    try {
        const { id: chat_id, username } = msg.chat;
        if (!username) {
            await (0, common_screen_1.sendUsernameRequiredNotification)(bot, msg);
            return;
        }
        let key = "preset_index" + username;
        let preset_index = (await redis_1.default.get(key)) ?? "0";
        const user = await user_service_1.UserService.findOne({ username });
        let presetSetting = user?.preset_setting ?? [0.1, 1, 5, 10];
        presetSetting.splice(parseInt(preset_index), 1, amount);
        await user_service_1.UserService.updateMany({ username }, { preset_setting: presetSetting });
        const sentSuccessMsg = await bot.sendMessage(chat_id, "Preset value changed successfully!");
        setTimeout(() => {
            bot.deleteMessage(chat_id, sentSuccessMsg.message_id);
        }, 3000);
        setTimeout(() => {
            bot.deleteMessage(chat_id, reply_message_id - 1);
            bot.deleteMessage(chat_id, reply_message_id);
            bot.deleteMessage(chat_id, msg.message_id);
        }, 2000);
    }
    catch (e) {
        console.log("~ setCustomBuyPresetHandler ~", e);
    }
};
exports.setCustomBuyPresetHandler = setCustomBuyPresetHandler;
const changeGasFeeHandler = async (bot, msg, _defaultGas) => {
    const chat_id = msg.chat.id;
    const username = msg.chat.username;
    if (!username)
        return;
    const gasSetting = await user_trade_setting_service_1.UserTradeSettingService.getGas(username);
    const nextGasOption = user_trade_setting_service_1.UserTradeSettingService.getNextGasFeeOption(gasSetting.gas);
    await user_trade_setting_service_1.UserTradeSettingService.setGas(username, {
        gas: nextGasOption,
        value: gasSetting.value,
    });
    bot.sendMessage(chat_id, `Priority Fee set to ${nextGasOption}.`);
    // Refresh settings screen
    await (0, exports.settingScreenHandler)(bot, msg, msg.message_id);
};
exports.changeGasFeeHandler = changeGasFeeHandler;
const setCustomFeeScreenHandler = async (bot, msg) => {
    try {
        const chat_id = msg.chat.id;
        const username = msg.chat.username;
        if (!username)
            return;
        const sentMessage = await bot.sendMessage(chat_id, bot_opts_1.SET_GAS_FEE, {
            parse_mode: "HTML",
            reply_markup: {
                force_reply: true,
            },
        });
        await msglog_service_1.MsgLogService.create({
            username,
            wallet_address: (await wallet_service_1.WalletService.getActiveWallet(username)).address || "",
            chat_id,
            msg_id: sentMessage.message_id,
            parent_msgid: msg.message_id,
        });
    }
    catch (e) {
        console.log("~ setCustomFeeScreenHandler ~", e);
    }
};
exports.setCustomFeeScreenHandler = setCustomFeeScreenHandler;
const setCustomFeeHandler = async (bot, msg, amount, reply_message_id) => {
    try {
        const { id: chat_id, username } = msg.chat;
        if (!username)
            return;
        await user_trade_setting_service_1.UserTradeSettingService.setGas(username, {
            gas: user_trade_setting_service_1.GasFeeEnum.CUSTOM,
            value: amount,
        });
        bot.deleteMessage(chat_id, msg.message_id);
        bot.deleteMessage(chat_id, reply_message_id);
        bot.sendMessage(chat_id, `Priority Fee set to ${amount} SOL.`);
        const msgLog = await msglog_service_1.MsgLogService.findOne({ username, msg_id: reply_message_id });
        if (msgLog?.parent_msgid) {
            (0, exports.settingScreenHandler)(bot, msg, msgLog.parent_msgid);
        }
    }
    catch (e) {
        console.log("~ setCustomFeeHandler ~", e);
    }
};
exports.setCustomFeeHandler = setCustomFeeHandler;
const changeJitoTipFeeHandler = async (bot, msg) => {
    const chat_id = msg.chat.id;
    const username = msg.chat.username;
    const reply_markup = msg.reply_markup;
    if (!username || !reply_markup)
        return;
    const jitoSetting = await user_trade_setting_service_1.UserTradeSettingService.getJitoFee(username);
    const nextJitoOption = user_trade_setting_service_1.UserTradeSettingService.getNextJitoFeeOption(jitoSetting.jitoOption);
    await user_trade_setting_service_1.UserTradeSettingService.setJitoFee(username, {
        jitoOption: nextJitoOption,
        value: jitoSetting.value,
    });
    bot.sendMessage(chat_id, `Jito Bundle set to ${nextJitoOption}.`);
    // Refresh settings screen
    const user = await user_service_1.UserService.findOne({ username });
    if (user) {
        await (0, exports.settingScreenHandler)(bot, msg, msg.message_id);
    }
};
exports.changeJitoTipFeeHandler = changeJitoTipFeeHandler;
const setCustomJitoFeeScreenHandler = async (bot, msg) => {
    try {
        const chat_id = msg.chat.id;
        const username = msg.chat.username;
        if (!username)
            return;
        const sentMessage = await bot.sendMessage(chat_id, bot_opts_1.SET_JITO_FEE, {
            parse_mode: "HTML",
            reply_markup: {
                force_reply: true,
            },
        });
        await msglog_service_1.MsgLogService.create({
            username,
            wallet_address: (await wallet_service_1.WalletService.getActiveWallet(username)).address || "",
            chat_id,
            msg_id: sentMessage.message_id,
            parent_msgid: msg.message_id,
        });
    }
    catch (e) {
        console.log("~ setCustomJitoFeeScreenHandler ~", e);
    }
};
exports.setCustomJitoFeeScreenHandler = setCustomJitoFeeScreenHandler;
const setCustomJitoFeeHandler = async (bot, msg, amount, reply_message_id) => {
    try {
        const { id: chat_id, username } = msg.chat;
        if (!username)
            return;
        const jitoSetting = await user_trade_setting_service_1.UserTradeSettingService.getJitoFee(username);
        await user_trade_setting_service_1.UserTradeSettingService.setJitoFee(username, {
            jitoOption: user_trade_setting_service_1.JitoFeeEnum.CUSTOM,
            value: amount,
        });
        bot.deleteMessage(chat_id, msg.message_id);
        bot.deleteMessage(chat_id, reply_message_id);
        bot.sendMessage(chat_id, `Jito Bundle fee set to ${amount} SOL.`);
        const msgLog = await msglog_service_1.MsgLogService.findOne({ username, msg_id: reply_message_id });
        if (msgLog?.parent_msgid) {
            (0, exports.settingScreenHandler)(bot, msg, msgLog.parent_msgid);
        }
    }
    catch (e) {
        console.log("~ setCustomJitoFeeHandler ~", e);
    }
};
exports.setCustomJitoFeeHandler = setCustomJitoFeeHandler;
const setCustomAutoBuyAmountHandler = async (bot, msg, amount, reply_message_id) => {
    try {
        const { id: chat_id, username } = msg.chat;
        const message_id = msg.message_id;
        if (!username) {
            await (0, common_screen_1.sendUsernameRequiredNotification)(bot, msg);
            return;
        }
        const user = await user_service_1.UserService.findOne({ username });
        if (!user) {
            await (0, common_screen_1.sendUsernameRequiredNotification)(bot, msg);
            return;
        }
        await user_service_1.UserService.updateMany({ username }, { auto_buy_amount: amount });
        const sentSuccessMsg = await bot.sendMessage(chat_id, "AutoBuy amount changed successfully!");
        const key = "autobuy_amount" + username;
        const replaceId = (await redis_1.default.get(key)) ?? "0";
        (0, exports.settingScreenHandler)(bot, msg, parseInt(replaceId));
        setTimeout(() => {
            bot.deleteMessage(chat_id, sentSuccessMsg.message_id);
        }, 3000);
        setTimeout(() => {
            // bot.deleteMessage(chat_id, reply_message_id - 1);
            bot.deleteMessage(chat_id, reply_message_id);
            bot.deleteMessage(chat_id, msg.message_id);
        }, 2000);
    }
    catch (e) {
        console.log("~ setCustomAutoBuyHandler ~", e);
    }
};
exports.setCustomAutoBuyAmountHandler = setCustomAutoBuyAmountHandler;
const switchBurnOptsHandler = async (bot, msg) => {
    try {
        const message_id = msg.message_id;
        const sentMessage = await bot.sendMessage(msg.chat.id, "Updating...");
        const username = msg.chat.username;
        if (!username) {
            await bot.deleteMessage(msg.chat.id, message_id);
            await (0, common_screen_1.sendUsernameRequiredNotification)(bot, msg);
            return;
        }
        const user = await user_service_1.UserService.findOne({ username });
        if (!user) {
            await (0, common_screen_1.sendUsernameRequiredNotification)(bot, msg);
            await bot.deleteMessage(msg.chat.id, sentMessage.message_id);
            return;
        }
        await user_service_1.UserService.updateMany({ username }, { burn_fee: !user.burn_fee });
        // console.log("🚀 ~ switchBurnOptsHandler ~ user.burn_fee:", user.burn_fee)
        if (!user.burn_fee) {
            const caption = `Burn: On 🔥\n\n` +
                `GrowTrade's burn functionality operates seamlessly through its fee system, where a portion of tokens bought and sold is systematically burned. This process does not affect users' own tokens but only those acquired through the fee mechanism, ensuring the safety of your trades.`;
            bot.sendMessage(msg.chat.id, caption, common_screen_1.closeReplyMarkup);
        }
        const rows = welcome_screen_1.welcomeKeyboardList.map((rowItem) => rowItem.map((item) => {
            if (item.command.includes("bridge"))
                return { text: item.text, url: "https://t.me/growbridge_bot" };
            if (item.text.includes("Burn")) {
                const burnText = `${!user.burn_fee ? "Burn: On 🔥" : "Burn: Off ♨️"}`;
                return (0, ui_helpers_1.actionButton)(burnText, item.command);
            }
            return (0, ui_helpers_1.actionButton)(item.text, item.command);
        }));
        await bot.editMessageReplyMarkup((0, ui_helpers_1.buildKeyboard)(rows), { message_id, chat_id: msg.chat.id });
        await bot.deleteMessage(msg.chat.id, sentMessage.message_id);
    }
    catch (error) {
        console.log("🚀 ~ switchBurnOptsHandler ~ error:", error);
    }
};
exports.switchBurnOptsHandler = switchBurnOptsHandler;
const switchAutoBuyOptsHandler = async (bot, msg) => {
    try {
        const message_id = msg.message_id;
        const sentMessage = await bot.sendMessage(msg.chat.id, "Updating...");
        const username = msg.chat.username;
        if (!username) {
            await bot.deleteMessage(msg.chat.id, sentMessage.message_id);
            await (0, common_screen_1.sendUsernameRequiredNotification)(bot, msg);
            return;
        }
        const user = await user_service_1.UserService.findOne({ username });
        if (!user) {
            await bot.deleteMessage(msg.chat.id, sentMessage.message_id);
            await (0, common_screen_1.sendNoneUserNotification)(bot, msg);
            return;
        }
        const isAutoBuy = !user.auto_buy;
        await user_service_1.UserService.updateMany({ username }, { auto_buy: isAutoBuy });
        const reply_markup = await (0, exports.getReplyOptionsForSettings)(username, isAutoBuy, user.auto_buy_amount);
        await bot.editMessageReplyMarkup(reply_markup, {
            message_id,
            chat_id: msg.chat.id,
        });
        await bot.deleteMessage(msg.chat.id, sentMessage.message_id);
    }
    catch (error) {
        console.log("🚀 ~ switchAutoBuyOptsHandler ~ error:", error);
    }
};
exports.switchAutoBuyOptsHandler = switchAutoBuyOptsHandler;
const getReplyOptionsForSettings = async (username, auto_buy, auto_buy_amount) => {
    // Slippage
    const slippageSetting = await user_trade_setting_service_1.UserTradeSettingService.getSlippage(username);
    const gasSetting = await user_trade_setting_service_1.UserTradeSettingService.getGas(username);
    const gasvalue = user_trade_setting_service_1.UserTradeSettingService.getGasValue(gasSetting);
    // JitoFee
    const jitoFeeSetting = await user_trade_setting_service_1.UserTradeSettingService.getJitoFee(username);
    const jitoFeeValue = user_trade_setting_service_1.UserTradeSettingService.getJitoFeeValue(jitoFeeSetting);
    const { slippage } = slippageSetting;
    const rows = [];
    rows.push([(0, ui_helpers_1.actionButton)("💳 Wallet", "wallet_view"), (0, ui_helpers_1.actionButton)("🗒  Preset Settings", "preset_setting")]);
    // Priority Fee (Gas) row
    const gasLabel = gasSetting.gas === user_trade_setting_service_1.GasFeeEnum.OFF ? "OFF" :
        gasSetting.gas === user_trade_setting_service_1.GasFeeEnum.CUSTOM ? "Custom" :
            gasSetting.gas.charAt(0).toUpperCase() + gasSetting.gas.slice(1);
    rows.push([
        (0, ui_helpers_1.actionButton)(`Priority Fee: ${gasLabel}`, "switch_gas"),
        (0, ui_helpers_1.actionButton)(`${gasvalue} SOL`, "custom_gas")
    ]);
    // Jito Fee (MEV) row
    const jitoLabel = jitoFeeSetting.jitoOption === user_trade_setting_service_1.JitoFeeEnum.OFF ? "OFF" :
        jitoFeeSetting.jitoOption === user_trade_setting_service_1.JitoFeeEnum.CUSTOM ? "Custom" :
            jitoFeeSetting.jitoOption;
    rows.push([
        (0, ui_helpers_1.actionButton)(`Jito Bundle: ${jitoLabel}`, "switch_jito"),
        (0, ui_helpers_1.actionButton)(`${jitoFeeValue} SOL`, "custom_jito")
    ]);
    rows.push([(0, ui_helpers_1.actionButton)("♻️ Withdraw", "transfer_funds"), (0, ui_helpers_1.actionButton)(`〰️ Slippage: ${slippage} %`, "set_slippage")]);
    rows.push([(0, ui_helpers_1.actionButton)(`${!auto_buy ? "Autobuy ☑️" : "Autobuy ✅"}`, "autobuy_switch"), (0, ui_helpers_1.actionButton)(`${auto_buy_amount} SOL`, "autobuy_amount")]);
    rows.push([(0, ui_helpers_1.actionButton)("--- SETTINGS ---", "dump")]);
    rows.push([(0, ui_helpers_1.actionButton)("↩️ Back", "back_home"), (0, ui_helpers_1.actionButton)("❌ Close", "dismiss_message")]);
    return (0, ui_helpers_1.buildKeyboard)(rows);
};
exports.getReplyOptionsForSettings = getReplyOptionsForSettings;
const pnlCardHandler = async (bot, msg) => {
    try {
        const chat_id = msg.chat.id;
        const username = msg.chat.username;
        if (!username)
            return;
        const pendingTxMsg = await bot.sendMessage(chat_id, `🕒 <b>Generating PNL Card...</b>\n`, {
            parse_mode: "HTML",
        });
        const user = await user_service_1.UserService.findOne({ username });
        if (!user) {
            await (0, common_screen_1.sendNoneUserNotification)(bot, msg);
            return;
        }
        const msglog = await msglog_service_1.MsgLogService.findOne({
            username,
            msg_id: msg.message_id,
        });
        if (!msglog)
            return;
        const { mint } = msglog;
        let tokenSymbol;
        const referrerCode = await (0, referral_link_handler_1.GenerateReferralCode)(username);
        const { symbol } = await token_metadata_1.TokenService.fetchSimpleMetaData(new web3_js_1.PublicKey(mint));
        tokenSymbol = symbol;
        if (tokenSymbol === "") {
            const tokeninfo = await token_metadata_1.TokenService.getMintInfo(mint);
            tokenSymbol = tokeninfo?.overview.symbol;
        }
        const solPrice = await token_metadata_1.TokenService.getSOLPrice();
        const metadata = await token_metadata_1.TokenService.getMintMetadata(config_1.private_connection, new web3_js_1.PublicKey(mint));
        const decimals = metadata?.parsed.info.decimals;
        const isToken2022 = metadata?.program === "spl-token-2022";
        const splbalance = await token_metadata_1.TokenService.getSPLBalance(mint, (await wallet_service_1.WalletService.getActiveWallet(username)).address, isToken2022, true);
        let quote;
        const jupiterService = new jupiter_service_1.JupiterService();
        const jupiterTradeable = await jupiterService.checkTradableOnJupiter(mint);
        if (jupiterTradeable) {
            quote = await jupiterService.getQuote(mint, spl_token_1.NATIVE_MINT.toString(), splbalance, Number(decimals), 9);
        }
        else {
            const raydiumPoolInfo = await raydium_token_service_1.RaydiumTokenService.findLastOne({ mint });
            if (raydiumPoolInfo) {
                const { name, symbol, mint, poolId, isAmm, ammKeys, clmmKeys } = raydiumPoolInfo;
                quote = (await (0, raydium_service_1.calcAmountOut)(config_1.private_connection, new web3_js_1.PublicKey(mint), Number(decimals), spl_token_1.NATIVE_MINT, 9, poolId, splbalance, isAmm, ammKeys, clmmKeys));
            }
            else {
                const coinData = await (0, api_1.getCoinData)(mint);
                if (!coinData) {
                    console.error("Failed to retrieve coin data...");
                    return;
                }
                const _slippage = 0.25;
                const minSolOutput = Math.floor((splbalance *
                    10 ** Number(decimals) *
                    (1 - _slippage) *
                    coinData["virtual_sol_reserves"]) /
                    coinData["virtual_token_reserves"]);
                quote = {
                    inAmount: splbalance,
                    outAmount: (0, utils_1.fromWeiToValue)(minSolOutput, 9),
                };
            }
        }
        const pnlService = new pnl_service_1.PNLService((await wallet_service_1.WalletService.getActiveWallet(username)).address, mint, quote);
        await pnlService.initialize();
        const pnldata = (await pnlService.getPNLInfo());
        const boughtInSOL = await pnlService.getBoughtAmount();
        const { profitInSOL, percent } = pnldata
            ? pnldata
            : { profitInSOL: Number(0), percent: Number(0) };
        const profitInUSD = profitInSOL * Number(solPrice);
        console.log("PNL data ->", profitInSOL, profitInUSD, solPrice, splbalance, boughtInSOL, pnldata);
        const req = {
            chatId: chat_id,
            pairTitle: `${tokenSymbol}/SOL`,
            boughtAmount: Number(boughtInSOL).toFixed(2),
            pnlValue: Number(profitInSOL).toFixed(2),
            worth: Math.abs(Number(profitInUSD)).toFixed(2),
            profitPercent: Number(percent).toFixed(2),
            burnAmount: Number(0).toFixed(2),
            isBuy: splbalance > 0,
            referralLink: `https://t.me/${bot_opts_1.TradeBotID}?start=${referrerCode}`,
        };
        const { pnlUrl } = await pnlService.getPNLCard(req);
        console.log(req);
        await bot.deleteMessage(msg.chat.id, pendingTxMsg.message_id);
        await bot.sendPhoto(msg.chat.id, pnlUrl, {
            parse_mode: "HTML",
        });
    }
    catch (e) {
        console.log("~ refresh handler ~", e);
    }
};
exports.pnlCardHandler = pnlCardHandler;
