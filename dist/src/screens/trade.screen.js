"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.feeHandler = exports.setSlippageHandler = exports.sellHandler = exports.autoBuyHandler = exports.buyHandler = exports.setSlippageScreenHandler = exports.sellCustomAmountScreenHandler = exports.buyCustomAmountScreenHandler = void 0;
const jupiter_service_1 = require("../services/jupiter.service");
const token_metadata_1 = require("../services/token.metadata");
const common_screen_1 = require("./common.screen");
const user_service_1 = require("../services/user.service");
const bot_opts_1 = require("../bot.opts");
const web3_js_1 = require("@solana/web3.js");
const spl_token_1 = require("@solana/spl-token");
const user_trade_setting_service_1 = require("../services/user.trade.setting.service");
const msglog_service_1 = require("../services/msglog.service");
// import { inline_keyboards } from "./contract.info.screen";
const utils_1 = require("../utils");
const bs58_1 = __importDefault(require("bs58"));
const config_1 = require("../config");
const referral_service_1 = require("../services/referral.service");
const pnl_service_1 = require("../services/pnl.service");
const raydium_service_1 = require("../raydium/raydium.service");
const raydium_token_service_1 = require("../services/raydium.token.service");
const api_1 = require("../pump/api");
const swap_1 = require("../pump/swap");
const redis_service_1 = require("../services/redis.service");
const settings_screen_1 = require("./settings.screen");
const referral_link_handler_1 = require("./referral.link.handler");
const jito_bundle_1 = require("../services/jito.bundle");
const wallet_service_1 = require("../services/wallet.service");
const buyCustomAmountScreenHandler = async (bot, msg) => {
    try {
        const chat_id = msg.chat.id;
        const username = msg.chat.username || String(chat_id);
        const user = await user_service_1.UserService.findOne({ $or: [{ username }, { chat_id: String(chat_id) }] });
        if (!user)
            return;
        const msglog = await msglog_service_1.MsgLogService.findOne({ username, msg_id: msg.message_id });
        if (!msglog)
            return;
        const { mint } = msglog;
        if (!mint)
            return;
        const sentMessage = await bot.sendMessage(chat_id, bot_opts_1.BUY_XSOL_TEXT, {
            parse_mode: "HTML",
            reply_markup: {
                force_reply: true,
            },
        });
        await msglog_service_1.MsgLogService.create({
            username,
            mint,
            wallet_address: (await wallet_service_1.WalletService.getActiveWallet(username)).address,
            chat_id,
            msg_id: sentMessage.message_id,
            parent_msgid: msg.message_id,
        });
    }
    catch (e) {
        console.log("~buyCustomAmountScreenHandler~", e);
    }
};
exports.buyCustomAmountScreenHandler = buyCustomAmountScreenHandler;
const sellCustomAmountScreenHandler = async (bot, msg) => {
    try {
        const chat_id = msg.chat.id;
        const caption = msg.text;
        const username = msg.chat.username || String(chat_id);
        const user = await user_service_1.UserService.findOne({ $or: [{ username }, { chat_id: String(chat_id) }] });
        if (!user)
            return;
        if (!caption)
            return;
        const mint = getTokenMintFromCallback(caption);
        if (!mint)
            return;
        const sentMessage = await bot.sendMessage(chat_id, bot_opts_1.SELL_XPRO_TEXT, {
            parse_mode: "HTML",
            reply_markup: {
                force_reply: true,
            },
        });
        await msglog_service_1.MsgLogService.create({
            username,
            mint,
            wallet_address: (await wallet_service_1.WalletService.getActiveWallet(username)).address,
            chat_id,
            msg_id: sentMessage.message_id,
            parent_msgid: msg.message_id,
        });
    }
    catch (e) {
        console.log("~sellCustomAmountScreenHandler~", e);
    }
};
exports.sellCustomAmountScreenHandler = sellCustomAmountScreenHandler;
const setSlippageScreenHandler = async (bot, msg) => {
    try {
        const chat_id = msg.chat.id;
        const username = msg.chat.username || String(chat_id);
        const user = await user_service_1.UserService.findOne({ $or: [{ username }, { chat_id: String(chat_id) }] });
        if (!user)
            return;
        const msglog = await msglog_service_1.MsgLogService.findOne({
            username,
            msg_id: msg.message_id,
        });
        if (!msglog)
            return;
        // const { mint } = msglog;
        // if (!mint) return;
        const sentMessage = await bot.sendMessage(chat_id, bot_opts_1.SET_SLIPPAGE_TEXT, {
            parse_mode: "HTML",
            reply_markup: {
                force_reply: true,
            },
        });
        await msglog_service_1.MsgLogService.create({
            username,
            mint: "slippage",
            wallet_address: (await wallet_service_1.WalletService.getActiveWallet(username)).address,
            chat_id,
            msg_id: sentMessage.message_id,
            parent_msgid: msg.message_id,
        });
    }
    catch (e) {
        console.log("~buyCustomAmountScreenHandler~", e);
    }
};
exports.setSlippageScreenHandler = setSlippageScreenHandler;
const buyHandler = async (bot, msg, amount, reply_message_id) => {
    const chat_id = msg.chat.id;
    const username = msg.chat.username || String(chat_id);
    // allow lookup by username or chat_id (some users might not have a telegram username)
    console.log("Buy1:", Date.now());
    const user = await user_service_1.UserService.findOne({ $or: [{ username }, { chat_id: String(chat_id) }] });
    if (!user)
        return;
    const { wallet_address } = user;
    const msglog = await msglog_service_1.MsgLogService.findOne({
        username,
        msg_id: reply_message_id ?? msg.message_id,
    });
    if (!msglog)
        return;
    const { mint, sol_amount } = msglog;
    const gassetting = await user_trade_setting_service_1.UserTradeSettingService.getGas(username);
    console.log("Buy2:", Date.now());
    const gasvalue = user_trade_setting_service_1.UserTradeSettingService.getGasValue(gassetting);
    if (!mint)
        return;
    // Insufficient check check if enough includes fee
    if (sol_amount && sol_amount <= amount + gasvalue) {
        bot
            .sendMessage(chat_id, "<b>⚠️ Insufficient SOL balance!</b>", common_screen_1.closeReplyMarkup)
            .then((sentMessage) => {
            setTimeout(() => {
                bot.deleteMessage(chat_id, sentMessage.message_id);
            }, 5000);
        });
        return;
    }
    let name = "";
    let symbol = "";
    let decimals = 9;
    let isToken2022 = false;
    let isRaydium = true;
    const raydiumPoolInfo = await raydium_token_service_1.RaydiumTokenService.findLastOne({ mint });
    let isJupiterTradable = false;
    let isPumpfunTradable = false;
    if (!raydiumPoolInfo) {
        const jupiterTradeable = await jupiter_service_1.jupiterService.checkTradableOnJupiter(mint);
        if (!jupiterTradeable) {
            isPumpfunTradable = true;
        }
        else {
            isJupiterTradable = jupiterTradeable;
        }
    }
    else {
        const { creation_ts } = raydiumPoolInfo;
        const duration = Date.now() - creation_ts;
        // 120minutes
        if (duration < config_1.RAYDIUM_PASS_TIME) {
            isJupiterTradable = false;
        }
        else {
            const jupiterTradeable = await jupiter_service_1.jupiterService.checkTradableOnJupiter(mint);
            isJupiterTradable = jupiterTradeable;
        }
    }
    console.log("IsJupiterTradeable", isJupiterTradable);
    if (isPumpfunTradable) {
        const coinData = await (0, api_1.getCoinData)(mint);
        if (!coinData) {
            console.error("Failed to retrieve coin data...");
            return;
        }
        name = coinData["name"];
        symbol = coinData["symbol"];
        const metadata = await token_metadata_1.TokenService.getMintMetadata(config_1.private_connection, new web3_js_1.PublicKey(mint));
        if (!metadata)
            return;
        decimals = metadata.parsed.info.decimals;
        isToken2022 = metadata.program === "spl-token-2022";
    }
    else if (raydiumPoolInfo && !isJupiterTradable) {
        // Metadata
        const metadata = await token_metadata_1.TokenService.getMintMetadata(config_1.private_connection, new web3_js_1.PublicKey(mint));
        if (!metadata)
            return;
        isToken2022 = metadata.program === "spl-token-2022";
        // const tokenDetails = await TokenService.getTokenOverview(mint)
        // name = tokenDetails.name;
        // symbol = tokenDetails.symbol;
        name = raydiumPoolInfo.name;
        symbol = raydiumPoolInfo.symbol;
        decimals = metadata.parsed.info.decimals;
        // }
    }
    else {
        const mintinfo = await token_metadata_1.TokenService.getMintInfo(mint);
        if (!mintinfo)
            return;
        isRaydium = false;
        name = mintinfo.overview.name || "";
        symbol = mintinfo.overview.symbol || "";
        decimals = mintinfo.overview.decimals || 9;
        isToken2022 = mintinfo.secureinfo.isToken2022;
    }
    const solprice = await token_metadata_1.TokenService.getSOLPrice();
    // send Notification
    const getcaption = (status, suffix = "") => {
        const securecaption = `🌳 Token: <b>${name ?? "undefined"} (${symbol ?? "undefined"})</b> ` +
            `${isToken2022 ? "<i>Token2022</i>" : ""}\n` +
            `<i>${(0, utils_1.copytoclipboard)(mint)}</i>\n` +
            status +
            `💲 <b>Value: ${amount} SOL ($ ${(amount * solprice).toFixed(3)})</b>\n` +
            suffix;
        return securecaption;
    };
    const buycaption = getcaption(`🕒 <b>Buy in progress</b>\n`);
    const pendingTxMsg = await bot.sendMessage(chat_id, buycaption, {
        parse_mode: "HTML",
    });
    const pendingTxMsgId = pendingTxMsg.message_id;
    console.log("Buy3:", Date.now());
    const { slippage } = await user_trade_setting_service_1.UserTradeSettingService.getSlippage(username
    // mint
    );
    console.log("Buy start:", Date.now());
    // buy token
    const raydiumService = new raydium_service_1.RaydiumSwapService();
    // const jupiterService = new JupiterService();
    console.log("Raydium Swap?", isRaydium, isJupiterTradable);
    const quoteResult = isPumpfunTradable
        ? await (0, swap_1.pumpFunSwap)(await wallet_service_1.WalletService.getActivePrivateKey(username), mint, decimals, true, amount, gasvalue, slippage, user.burn_fee ?? true, username, isToken2022)
        : isRaydium
            ? await raydiumService.swapToken(await wallet_service_1.WalletService.getActivePrivateKey(username), spl_token_1.NATIVE_MINT.toString(), mint, decimals, 
            // 9, // SOL decimal
            amount, slippage, gasvalue, user.burn_fee ?? true, username, isToken2022)
            : await jupiter_service_1.jupiterService.swapToken(await wallet_service_1.WalletService.getActivePrivateKey(username), spl_token_1.NATIVE_MINT.toString(), mint, 9, // SOL decimal
            amount, slippage, gasvalue, user.burn_fee ?? true, username, isToken2022, "BUY");
    if (quoteResult) {
        const { signature, total_fee_in_sol, quote, bundleId } = quoteResult;
        // Here, we need to set Flag because of PNL calucation
        // while waiting for bundle verification, "position" collection
        // might be overlapped
        await (0, redis_service_1.setFlagForBundleVerify)(wallet_address);
        // const status = await getSignatureStatus(signature);
        let resultCaption;
        const jitoBundleInstance = new jito_bundle_1.JitoBundleService();
        const status = await jitoBundleInstance.getBundleStatus(bundleId);
        const suffix = `📈 Txn: <a href="https://solscan.io/tx/${signature}">${signature}</a>\n`;
        if (status) {
            resultCaption = getcaption(`🟢 <b>Buy Success</b>\n`, suffix);
            // Buy with SOL.
            const { inAmount, outAmount } = quote;
            const inAmountNum = (0, utils_1.fromWeiToValue)(inAmount, 9);
            const outAmountNum = (0, utils_1.fromWeiToValue)(outAmount, decimals);
            console.log(inAmountNum, outAmountNum);
            const pnlservice = new pnl_service_1.PNLService((await wallet_service_1.WalletService.getActiveWallet(username)).address, mint);
            await pnlservice.afterBuy(inAmountNum, outAmountNum);
            // Update Referral System
            await (0, referral_service_1.checkReferralFeeSent)(total_fee_in_sol, username);
        }
        else {
            await bot.deleteMessage(chat_id, pendingTxMsgId);
            resultCaption = getcaption(`🔴 <b>Buy Failed</b>\n`, suffix);
        }
        await bot.editMessageText(resultCaption, {
            message_id: pendingTxMsgId,
            chat_id,
            parse_mode: "HTML",
            disable_web_page_preview: true,
            reply_markup: common_screen_1.closeReplyMarkup.reply_markup,
        });
    }
    else {
        const failedCaption = getcaption(`🔴 <b>Buy Failed</b>\n`);
        try {
            await bot.editMessageText(failedCaption, {
                message_id: pendingTxMsgId,
                chat_id,
                parse_mode: "HTML",
                disable_web_page_preview: true,
                reply_markup: common_screen_1.closeReplyMarkup.reply_markup,
            });
        }
        catch (e) { }
    }
};
exports.buyHandler = buyHandler;
const autoBuyHandler = async (bot, msg, user, mint, amount, sol_amount, gasvalue, slippage) => {
    const chat_id = msg.chat.id;
    const username = msg.chat.username;
    if (!username)
        return;
    // Insufficient check check if enough includes fee
    if (sol_amount && sol_amount <= amount + gasvalue) {
        bot
            .sendMessage(chat_id, "<b>⚠️ Insufficient SOL balance!</b>", common_screen_1.closeReplyMarkup)
            .then((sentMessage) => {
            setTimeout(() => {
                bot.deleteMessage(chat_id, sentMessage.message_id);
            }, 5000);
        });
        return;
    }
    let name = "";
    let symbol = "";
    let decimals = 9;
    let isToken2022 = false;
    let isRaydium = true;
    const raydiumPoolInfo = await raydium_token_service_1.RaydiumTokenService.findLastOne({ mint });
    let isJupiterTradable = false;
    let isPumpfunTradable = false;
    if (!raydiumPoolInfo) {
        const jupiterTradeable = await jupiter_service_1.jupiterService.checkTradableOnJupiter(mint);
        if (!jupiterTradeable) {
            isPumpfunTradable = true;
        }
        else {
            isJupiterTradable = jupiterTradeable;
        }
    }
    else {
        const { creation_ts } = raydiumPoolInfo;
        const duration = Date.now() - creation_ts;
        // 120minutes
        if (duration < config_1.RAYDIUM_PASS_TIME) {
            isJupiterTradable = false;
        }
        else {
            const jupiterTradeable = await jupiter_service_1.jupiterService.checkTradableOnJupiter(mint);
            isJupiterTradable = jupiterTradeable;
        }
    }
    console.log("IsJupiterTradeable", isJupiterTradable);
    if (isPumpfunTradable) {
        const coinData = await (0, api_1.getCoinData)(mint);
        if (!coinData) {
            console.error("Failed to retrieve coin data...");
            return;
        }
        name = coinData["name"];
        symbol = coinData["symbol"];
        const metadata = await token_metadata_1.TokenService.getMintMetadata(config_1.private_connection, new web3_js_1.PublicKey(mint));
        if (!metadata)
            return;
        decimals = metadata.parsed.info.decimals;
        isToken2022 = metadata.program === "spl-token-2022";
    }
    else if (raydiumPoolInfo && !isJupiterTradable) {
        const metadata = await token_metadata_1.TokenService.getMintMetadata(config_1.private_connection, new web3_js_1.PublicKey(mint));
        if (!metadata)
            return;
        isToken2022 = metadata.program === "spl-token-2022";
        name = raydiumPoolInfo.name;
        symbol = raydiumPoolInfo.symbol;
        decimals = metadata.parsed.info.decimals;
        // }
    }
    else {
        const mintinfo = await token_metadata_1.TokenService.getMintInfo(mint);
        if (!mintinfo)
            return;
        isRaydium = false;
        name = mintinfo.overview.name || "";
        symbol = mintinfo.overview.symbol || "";
        decimals = mintinfo.overview.decimals || 9;
        isToken2022 = mintinfo.secureinfo.isToken2022;
    }
    const solprice = await token_metadata_1.TokenService.getSOLPrice();
    console.log("AutoBuy1:", Date.now());
    // send Notification
    const getcaption = (status, suffix = "") => {
        const securecaption = `<b>AutoBuy</b>\n\n🌳 Token: <b>${name ?? "undefined"} (${symbol ?? "undefined"})</b> ` +
            `${isToken2022 ? "<i>Token2022</i>" : ""}\n` +
            `<i>${(0, utils_1.copytoclipboard)(mint)}</i>\n` +
            status +
            `💲 <b>Value: ${amount} SOL ($ ${(amount * solprice).toFixed(3)})</b>\n` +
            suffix;
        return securecaption;
    };
    const buycaption = getcaption(`🕒 <b>Buy in progress</b>\n`);
    const pendingTxMsg = await bot.sendMessage(chat_id, buycaption, {
        parse_mode: "HTML",
    });
    const pendingTxMsgId = pendingTxMsg.message_id;
    console.log("Buy start:", Date.now());
    // buy token
    const raydiumService = new raydium_service_1.RaydiumSwapService();
    // const jupiterService = new JupiterService();
    const quoteResult = isPumpfunTradable
        ? await (0, swap_1.pumpFunSwap)(await wallet_service_1.WalletService.getActivePrivateKey(username), mint, decimals, true, amount, gasvalue, slippage, user.burn_fee ?? true, username, isToken2022)
        : isRaydium
            ? await raydiumService.swapToken(await wallet_service_1.WalletService.getActivePrivateKey(username), spl_token_1.NATIVE_MINT.toString(), mint, decimals, // SOL decimal
            amount, slippage, gasvalue, user.burn_fee ?? true, username, isToken2022)
            : await jupiter_service_1.jupiterService.swapToken(await wallet_service_1.WalletService.getActivePrivateKey(username), spl_token_1.NATIVE_MINT.toString(), mint, 9, // SOL decimal
            amount, slippage, gasvalue, user.burn_fee ?? true, username, isToken2022, "BUY");
    if (quoteResult) {
        const { signature, total_fee_in_sol, quote, bundleId } = quoteResult;
        const suffix = `📈 Txn: <a href="https://solscan.io/tx/${signature}">${signature}</a>\n`;
        // Here, we need to set Flag because of PNL calucation
        // while waiting for bundle verification, "position" collection
        // might be overlapped
        await (0, redis_service_1.setFlagForBundleVerify)((await wallet_service_1.WalletService.getActiveWallet(username)).address);
        // const status = await getSignatureStatus(signature);
        const jitoBundleInstance = new jito_bundle_1.JitoBundleService();
        const status = await jitoBundleInstance.getBundleStatus(bundleId);
        let resultCaption;
        if (status) {
            resultCaption = getcaption(`🟢 <b>Buy Success</b>\n`, suffix);
            // Buy with SOL.
            const { inAmount, outAmount } = quote;
            const inAmountNum = (0, utils_1.fromWeiToValue)(inAmount, 9);
            const outAmountNum = (0, utils_1.fromWeiToValue)(outAmount, decimals);
            const pnlservice = new pnl_service_1.PNLService((await wallet_service_1.WalletService.getActiveWallet(username)).address, mint);
            await pnlservice.afterBuy(inAmountNum, outAmountNum);
            // Update Referral System
            await (0, referral_service_1.checkReferralFeeSent)(total_fee_in_sol, username);
        }
        else {
            resultCaption = getcaption(`🔴 <b>Buy Failed</b>\n`, suffix);
        }
        await bot.editMessageText(resultCaption, {
            message_id: pendingTxMsgId,
            chat_id,
            parse_mode: "HTML",
            disable_web_page_preview: true,
            reply_markup: common_screen_1.closeReplyMarkup.reply_markup,
        });
    }
    else {
        const failedCaption = getcaption(`🔴 <b>Buy Failed</b>\n`);
        await bot.editMessageText(failedCaption, {
            message_id: pendingTxMsgId,
            chat_id,
            parse_mode: "HTML",
            disable_web_page_preview: true,
            reply_markup: common_screen_1.closeReplyMarkup.reply_markup,
        });
    }
};
exports.autoBuyHandler = autoBuyHandler;
const sellHandler = async (bot, msg, percent, reply_message_id) => {
    const chat_id = msg.chat.id;
    const username = msg.chat.username;
    if (!username)
        return;
    const user = await user_service_1.UserService.findOne({ username });
    if (!user)
        return;
    const msglog = await msglog_service_1.MsgLogService.findOne({
        username,
        msg_id: reply_message_id ?? msg.message_id,
    });
    if (!msglog)
        return;
    const { mint, spl_amount, sol_amount } = msglog;
    if (!mint)
        return;
    // check if enough includes fee
    if (sol_amount && sol_amount <= 0.0005) {
        bot
            .sendMessage(chat_id, "<b>⚠️ Insufficient SOL balance for gas fee!</b>", common_screen_1.closeReplyMarkup)
            .then((sentMessage) => {
            setTimeout(() => {
                bot.deleteMessage(chat_id, sentMessage.message_id);
            }, 10000);
        });
        return;
    }
    let name = "";
    let symbol = "";
    let decimals = 9;
    let price = 0;
    let isToken2022 = false;
    let isRaydium = true;
    const raydiumPoolInfo = await raydium_token_service_1.RaydiumTokenService.findLastOne({ mint });
    let isJupiterTradable = false;
    let isPumpfunTradable = false;
    if (!raydiumPoolInfo) {
        const jupiterTradeable = await jupiter_service_1.jupiterService.checkTradableOnJupiter(mint);
        if (!jupiterTradeable) {
            isPumpfunTradable = true;
        }
        else {
            isJupiterTradable = jupiterTradeable;
        }
    }
    else {
        const { creation_ts } = raydiumPoolInfo;
        const duration = Date.now() - creation_ts;
        // 120minutes
        if (duration < config_1.RAYDIUM_PASS_TIME) {
            isJupiterTradable = false;
        }
        else {
            const jupiterTradeable = await jupiter_service_1.jupiterService.checkTradableOnJupiter(mint);
            isJupiterTradable = jupiterTradeable;
        }
    }
    console.log("IsJupiterTradeable", isJupiterTradable);
    if (isPumpfunTradable) {
        const coinData = await (0, api_1.getCoinData)(mint);
        if (!coinData) {
            console.error("Failed to retrieve coin data...");
            return;
        }
        name = coinData["name"];
        symbol = coinData["symbol"];
        const metadata = await token_metadata_1.TokenService.getMintMetadata(config_1.private_connection, new web3_js_1.PublicKey(mint));
        if (!metadata)
            return;
        decimals = metadata.parsed.info.decimals;
        isToken2022 = metadata.program === "spl-token-2022";
    }
    else if (raydiumPoolInfo && !isJupiterTradable) {
        const metadata = await token_metadata_1.TokenService.getMintMetadata(config_1.private_connection, new web3_js_1.PublicKey(mint));
        if (!metadata)
            return;
        isToken2022 = metadata.program === "spl-token-2022";
        name = raydiumPoolInfo.name;
        symbol = raydiumPoolInfo.symbol;
        decimals = metadata.parsed.info.decimals;
        const priceInSOL = await (0, raydium_service_1.getPriceInSOL)(mint);
        const solprice = await token_metadata_1.TokenService.getSOLPrice();
        price = priceInSOL * solprice;
        // }
    }
    else {
        const mintinfo = await token_metadata_1.TokenService.getMintInfo(mint);
        if (!mintinfo)
            return;
        isRaydium = false;
        name = mintinfo.overview.name || "";
        symbol = mintinfo.overview.symbol || "";
        decimals = mintinfo.overview.decimals || 9;
        isToken2022 = mintinfo.secureinfo.isToken2022;
        price = mintinfo.overview.price || 0;
    }
    const splbalance = await token_metadata_1.TokenService.getSPLBalance(mint, (await wallet_service_1.WalletService.getActiveWallet(username)).address, isToken2022);
    const sellAmount = (splbalance * percent) / 100;
    // send Notification
    const getcaption = (status, suffix = "") => {
        const securecaption = `🌳 Token: <b>${name ?? "undefined"} (${symbol ?? "undefined"})</b> ` +
            `${isToken2022 ? "<i>Token2022</i>" : ""}\n` +
            `<i>${(0, utils_1.copytoclipboard)(mint)}</i>\n` +
            status +
            `💲 <b>Value: ${sellAmount} ${symbol} ($ ${(sellAmount * price).toFixed(3)})</b>\n` +
            suffix;
        return securecaption;
    };
    const buycaption = getcaption(`🕒 <b>Sell in progress</b>\n`);
    const pendingMessage = await bot.sendMessage(chat_id, buycaption, {
        parse_mode: "HTML",
    });
    // sell token
    const { slippage } = await user_trade_setting_service_1.UserTradeSettingService.getSlippage(username
    // mint
    );
    const gassetting = await user_trade_setting_service_1.UserTradeSettingService.getGas(username);
    const gasvalue = user_trade_setting_service_1.UserTradeSettingService.getGasValue(gassetting);
    const raydiumService = new raydium_service_1.RaydiumSwapService();
    // const jupiterService = new JupiterService();
    const quoteResult = isPumpfunTradable
        ? await (0, swap_1.pumpFunSwap)(await wallet_service_1.WalletService.getActivePrivateKey(username), mint, decimals, false, sellAmount, gasvalue, slippage, user.burn_fee ?? true, username, isToken2022)
        : isRaydium
            ? await raydiumService.swapToken(await wallet_service_1.WalletService.getActivePrivateKey(username), mint, spl_token_1.NATIVE_MINT.toString(), decimals, sellAmount, slippage, gasvalue, user.burn_fee ?? true, username, isToken2022)
            : await jupiter_service_1.jupiterService.swapToken(await wallet_service_1.WalletService.getActivePrivateKey(username), mint, spl_token_1.NATIVE_MINT.toString(), decimals, sellAmount, slippage, gasvalue, user.burn_fee ?? true, username, isToken2022, "SELL");
    if (quoteResult) {
        const { signature, total_fee_in_sol, quote, bundleId } = quoteResult;
        const suffix = `📈 Txn: <a href="https://solscan.io/tx/${signature}">${signature}</a>\n`;
        // Here, we need to set Flag because of PNL calucation
        // while waiting for bundle verification, "position" collection
        // might be overlapped
        await (0, redis_service_1.setFlagForBundleVerify)((await wallet_service_1.WalletService.getActiveWallet(username)).address);
        // const status = await getSignatureStatus(signature);
        const jitoBundleInstance = new jito_bundle_1.JitoBundleService();
        const status = await jitoBundleInstance.getBundleStatus(bundleId);
        let resultCaption;
        if (status) {
            resultCaption = getcaption(`🟢 <b>Sell Success</b>\n`, suffix);
            // Sell token for SOL.
            const { inAmount, outAmount } = quote;
            const inAmountNum = (0, utils_1.fromWeiToValue)(inAmount, decimals);
            const outAmountNum = (0, utils_1.fromWeiToValue)(outAmount, 9);
            const quoteValue = {
                inAmount: inAmountNum,
                outAmount: outAmountNum,
            };
            const pnlService = new pnl_service_1.PNLService((await wallet_service_1.WalletService.getActiveWallet(username)).address, mint, quoteValue);
            await pnlService.initialize();
            const pnldata = await pnlService.getPNLInfo();
            //send pnl Card
            let profitInSOL = 0;
            let pnlPercent = 0;
            const boughtInSOL = (await pnlService.getBoughtAmount());
            const boughtAmount = Number((boughtInSOL * percent) / 100).toFixed(2);
            if (pnldata) {
                const { profitInSOL: profitSol, percent } = pnldata;
                profitInSOL = profitSol;
                pnlPercent = percent;
            }
            const solPrice = await token_metadata_1.TokenService.getSOLPrice();
            const profitInUSD = profitInSOL * Number(solPrice);
            const referrerCode = await (0, referral_link_handler_1.GenerateReferralCode)(user.username);
            const pnlData = {
                chatId: chat_id,
                pairTitle: `${symbol}/SOL`,
                boughtAmount,
                pnlValue: profitInSOL.toFixed(2),
                worth: Math.abs(profitInUSD).toFixed(2),
                profitPercent: pnlPercent.toFixed(2),
                burnAmount: Number(0).toFixed(2),
                isBuy: false,
                referralLink: `https://t.me/${bot_opts_1.TradeBotID}?start=${referrerCode}`,
            };
            const { pnlUrl } = await pnlService.getPNLCard(pnlData);
            await bot.sendPhoto(msg.chat.id, pnlUrl, {
                parse_mode: "HTML",
            });
            await pnlService.afterSell(outAmountNum, percent);
            // Update Referral System
            await (0, referral_service_1.checkReferralFeeSent)(total_fee_in_sol, username);
        }
        else {
            resultCaption = getcaption(`🔴 <b>Sell Failed</b>\n`, suffix);
        }
        await bot.editMessageText(resultCaption, {
            message_id: pendingMessage.message_id,
            chat_id,
            parse_mode: "HTML",
            disable_web_page_preview: true,
            reply_markup: common_screen_1.closeReplyMarkup.reply_markup,
        });
    }
    else {
        const failedCaption = getcaption(`🔴 <b>Sell Failed</b>\n`);
        try {
            await bot.editMessageText(failedCaption, {
                message_id: pendingMessage.message_id,
                chat_id,
                parse_mode: "HTML",
                disable_web_page_preview: true,
                reply_markup: common_screen_1.closeReplyMarkup.reply_markup,
            });
        }
        catch (e) { }
    }
};
exports.sellHandler = sellHandler;
const setSlippageHandler = async (bot, msg, percent, reply_message_id) => {
    const chat_id = msg.chat.id;
    const username = msg.chat.username;
    if (!username)
        return;
    const msglog = await msglog_service_1.MsgLogService.findOne({
        username,
        msg_id: reply_message_id,
    });
    if (!msglog)
        return;
    const { mint, parent_msgid, msg_id } = msglog;
    if (!mint)
        return;
    // mint,
    await user_trade_setting_service_1.UserTradeSettingService.setSlippage(username, {
        slippage: percent,
        slippagebps: percent * 100,
    });
    const user = await user_service_1.UserService.findOne({ username });
    if (!user)
        return;
    const { auto_buy, auto_buy_amount } = user;
    const reply_markup = await (0, settings_screen_1.getReplyOptionsForSettings)(username, auto_buy, auto_buy_amount);
    await bot.editMessageReplyMarkup(reply_markup, {
        message_id: parent_msgid,
        chat_id,
    });
    bot.deleteMessage(chat_id, msg_id);
    bot.deleteMessage(chat_id, msg.message_id);
};
exports.setSlippageHandler = setSlippageHandler;
const getTokenMintFromCallback = (caption) => {
    if (caption === undefined || caption === "")
        return null;
    const data = caption.split("\n")[1];
    if (data === undefined)
        return null;
    return data;
};
// Deprecated: Don't use this
const feeHandler = async (total_fee_in_sol, total_fee_in_token, username, pk, mint, isToken2022) => {
    if (username)
        return;
    try {
        const wallet = web3_js_1.Keypair.fromSecretKey(bs58_1.default.decode(pk));
        let ref_info = await (0, referral_service_1.get_referral_info)(username);
        console.log("🚀 ~ ref_info:", ref_info);
        let referralWallet;
        if (ref_info?.referral_address) {
            console.log("🚀 ~ ref_info?.referral_address:", ref_info?.referral_address);
            referralWallet = new web3_js_1.PublicKey(ref_info?.referral_address);
        }
        else {
            referralWallet = config_1.RESERVE_WALLET;
        }
        console.log("🚀 ~ referralWallet:", referralWallet.toString());
        const referralFeePercent = ref_info?.referral_option ?? 0; // 25%
        const referralFee = Number(((total_fee_in_sol * referralFeePercent) / 100).toFixed(0));
        const reserverStakingFee = total_fee_in_sol - referralFee;
        const instructions = [
            web3_js_1.ComputeBudgetProgram.setComputeUnitPrice({
                microLamports: 10000,
            }),
            web3_js_1.ComputeBudgetProgram.setComputeUnitLimit({
                units: 50000,
            }),
        ];
        if (reserverStakingFee > 0) {
            instructions.push(web3_js_1.SystemProgram.transfer({
                fromPubkey: wallet.publicKey,
                toPubkey: config_1.RESERVE_WALLET,
                lamports: reserverStakingFee,
            }));
        }
        if (referralFee > 0) {
            instructions.push(web3_js_1.SystemProgram.transfer({
                fromPubkey: wallet.publicKey,
                toPubkey: referralWallet,
                lamports: referralFee,
            }));
        }
        if (total_fee_in_token) {
            // Burn
            const ata = (0, spl_token_1.getAssociatedTokenAddressSync)(new web3_js_1.PublicKey(mint), wallet.publicKey, true, isToken2022 ? spl_token_1.TOKEN_2022_PROGRAM_ID : spl_token_1.TOKEN_PROGRAM_ID);
            instructions.push((0, spl_token_1.createBurnInstruction)(ata, new web3_js_1.PublicKey(mint), wallet.publicKey, BigInt(total_fee_in_token), [], isToken2022 ? spl_token_1.TOKEN_2022_PROGRAM_ID : spl_token_1.TOKEN_PROGRAM_ID));
        }
    }
    catch (e) {
        console.log("- Fee handler has issue", e);
    }
};
exports.feeHandler = feeHandler;
