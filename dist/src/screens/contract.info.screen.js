"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.refreshHandler = exports.contractInfoScreenHandler = exports.inline_keyboards = void 0;
const token_metadata_1 = require("../services/token.metadata");
const dexscreener_service_1 = require("../services/dexscreener.service");
const utils_1 = require("../utils");
const user_service_1 = require("../services/user.service");
const common_screen_1 = require("./common.screen");
const user_trade_setting_service_1 = require("../services/user.trade.setting.service");
const msglog_service_1 = require("../services/msglog.service");
const trade_screen_1 = require("./trade.screen");
const jupiter_service_1 = require("../services/jupiter.service");
const spl_token_1 = require("@solana/spl-token");
const pnl_service_1 = require("../services/pnl.service");
const raydium_token_service_1 = require("../services/raydium.token.service");
const config_1 = require("../config");
const web3_js_1 = require("@solana/web3.js");
const raydium_1 = require("../raydium");
const raydium_service_1 = require("../raydium/raydium.service");
const api_1 = require("../pump/api");
const ui_helpers_1 = require("./ui.helpers");
exports.inline_keyboards = [
    [
        { text: "Buy 0.01", command: "buytoken_0.01" },
        { text: "Buy 1", command: "buytoken_1" },
        { text: "Buy 5", command: "buytoken_5" },
        { text: "Buy X", command: "buy_custom" },
    ],
    [
        { text: "🔄 Refresh", command: "refresh" },
        { text: "❌ Close", command: "dismiss_message" },
    ],
];
const contractInfoScreenHandler = async (bot, msg, mint, switchBtn, fromPosition) => {
    try {
        const { id: chat_id, username } = msg.chat;
        if (!username) {
            await (0, common_screen_1.sendUsernameRequiredNotification)(bot, msg);
            return;
        }
        const user = await user_service_1.UserService.findOne({ username });
        if (!user) {
            await (0, common_screen_1.sendNoneUserNotification)(bot, msg);
            return;
        }
        const pending = await bot.sendMessage(chat_id, "Loading...");
        let caption = "";
        let solbalance = 0;
        let splbalance = 0;
        // Here, we need to get info from raydium token list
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
            const captionForPump = await getPumpTokenInfoCaption(mint, user.wallet_address);
            if (!captionForPump) {
                bot.deleteMessage(chat_id, pending.message_id);
                await (0, common_screen_1.sendNoneExistTokenNotification)(bot, msg);
                return;
            }
            bot.deleteMessage(chat_id, pending.message_id);
            caption = captionForPump.caption;
            solbalance = captionForPump.solbalance;
            splbalance = captionForPump.splbalance;
        }
        else if (raydiumPoolInfo && !isJupiterTradable) {
            // 120minutes
            // if (duration < RAYDIUM_PASS_TIME) {
            const captionForRaydium = await getRaydiumTokenInfoCaption(raydiumPoolInfo, user.wallet_address);
            if (!captionForRaydium) {
                bot.deleteMessage(chat_id, pending.message_id);
                return;
            }
            bot.deleteMessage(chat_id, pending.message_id);
            caption = captionForRaydium.caption;
            solbalance = captionForRaydium.solbalance;
            splbalance = captionForRaydium.splbalance;
            // }
        }
        else {
            // Try DexScreener first, then fall back to token metadata
            let captionData = await getDexScreenerTokenInfoCaption(mint, user.wallet_address);
            if (!captionData) {
                // Fallback to TokenService metadata
                const tokeninfo = await token_metadata_1.TokenService.getMintInfo(mint);
                if (!tokeninfo) {
                    bot.deleteMessage(chat_id, pending.message_id);
                    await (0, common_screen_1.sendNoneExistTokenNotification)(bot, msg);
                    return;
                }
                captionData = await getJupiterTokenInfoCaption(tokeninfo, mint, user.wallet_address);
                if (!captionData) {
                    bot.deleteMessage(chat_id, pending.message_id);
                    return;
                }
            }
            bot.deleteMessage(chat_id, pending.message_id);
            caption = captionData.caption;
            solbalance = captionData.solbalance;
            splbalance = captionData.splbalance;
        }
        const preset_setting = user.preset_setting ?? [0.01, 1, 5, 10];
        if (switchBtn == "switch_buy") {
            exports.inline_keyboards[0] = [
                { text: "Sell 10%", command: `selltoken_10` },
                { text: "Sell 50%", command: `selltoken_50` },
                { text: "Sell 75%", command: `selltoken_75` },
                { text: "Sell X%", command: `sell_custom` },
            ];
        }
        else {
            exports.inline_keyboards[0] = [
                {
                    text: `Buy ${preset_setting[0]}`,
                    command: `buytoken_${preset_setting[0]}`,
                },
                {
                    text: `Buy ${preset_setting[1]}`,
                    command: `buytoken_${preset_setting[1]}`,
                },
                {
                    text: `Buy ${preset_setting[2]}`,
                    command: `buytoken_${preset_setting[2]}`,
                },
                {
                    text: `Buy X`,
                    command: `buy_custom`,
                },
            ];
        }
        const slippageSetting = await user_trade_setting_service_1.UserTradeSettingService.getSlippage(username); // , mint
        const gasSetting = await user_trade_setting_service_1.UserTradeSettingService.getGas(username);
        const { slippage } = slippageSetting;
        const gasvalue = user_trade_setting_service_1.UserTradeSettingService.getGasValue(gasSetting);
        if (switchBtn && !fromPosition) {
            const rows = [...exports.inline_keyboards].map((rowItem) => rowItem.map((item) => (0, ui_helpers_1.actionButton)(item.text, item.command ?? "dummy_button")));
            const sentMessage = bot.editMessageReplyMarkup((0, ui_helpers_1.buildKeyboard)(rows), { message_id: msg.message_id, chat_id });
            await msglog_service_1.MsgLogService.create({
                username,
                mint,
                wallet_address: user.wallet_address,
                chat_id,
                msg_id: msg.message_id,
                sol_amount: solbalance,
                spl_amount: splbalance,
                extra_key: switchBtn,
            });
        }
        else {
            // add visual separators for readability
            caption = `${(0, ui_helpers_1.separatorLine)()}\n${caption}\n${(0, ui_helpers_1.separatorLine)()}`;
            const rows = [...exports.inline_keyboards].map((rowItem) => rowItem.map((item) => (0, ui_helpers_1.actionButton)(item.text, item.command ?? "dummy_button")));
            const sentMessage = await bot.sendMessage(chat_id, caption, { parse_mode: "HTML", disable_web_page_preview: true, reply_markup: (0, ui_helpers_1.buildKeyboard)(rows) });
            await msglog_service_1.MsgLogService.create({
                username,
                mint,
                wallet_address: user.wallet_address,
                chat_id,
                msg_id: sentMessage.message_id,
                sol_amount: solbalance,
                spl_amount: splbalance,
                extra_key: switchBtn,
            });
        }
        if (!switchBtn || switchBtn.includes("sell")) {
            const autoBuyAmount = parseFloat(user.auto_buy_amount);
            console.log("🚀 ~ contractInfoScreenHandler ~ autoBuyAmount:", autoBuyAmount);
            if (user.auto_buy) {
                console.log("🚀 ~ contractInfoScreenHandler ~ user.auto_buy:", user.auto_buy);
                await (0, trade_screen_1.autoBuyHandler)(bot, msg, user, mint, autoBuyAmount, solbalance, gasvalue, slippage);
            }
        }
    }
    catch (e) {
        console.log("~ contractInfoScreenHandler ~", e);
    }
};
exports.contractInfoScreenHandler = contractInfoScreenHandler;
const getRaydiumTokenInfoCaption = async (raydiumPoolInfo, wallet_address) => {
    try {
        // Raydium Info
        const { name, symbol, mint, poolId, isAmm, ammKeys, clmmKeys } = raydiumPoolInfo;
        let tokenName = name;
        let tokenSymbol = symbol;
        if (tokenName === "" || tokenSymbol === "") {
            const { name, symbol } = await token_metadata_1.TokenService.fetchSimpleMetaData(new web3_js_1.PublicKey(mint));
            tokenName = name;
            tokenSymbol = symbol;
            raydium_token_service_1.RaydiumTokenService.findOneAndUpdate({
                filter: { poolId },
                data: { name, symbol },
            });
        }
        // Metadata
        const metadata = await token_metadata_1.TokenService.getMintMetadata(config_1.private_connection, new web3_js_1.PublicKey(mint));
        if (!metadata)
            return;
        const decimals = metadata.parsed.info.decimals;
        const isToken2022 = metadata.program === "spl-token-2022";
        // Balance
        const solprice = await token_metadata_1.TokenService.getSOLPrice();
        const splbalance = await token_metadata_1.TokenService.getSPLBalance(mint, wallet_address, isToken2022, true);
        const solbalance = await token_metadata_1.TokenService.getSOLBalance(wallet_address);
        // const splvalue = priceInUsd * splbalance;
        const quoteTemp = (await (0, raydium_service_1.calcAmountOut)(config_1.connection, new web3_js_1.PublicKey(mint), decimals, spl_token_1.NATIVE_MINT, 9, poolId, splbalance, isAmm, ammKeys, clmmKeys));
        const quote = splbalance > 0 ? quoteTemp : null;
        const priceInSOL = quoteTemp.priceInSol; //  await getPriceInSOL(mint);
        const priceInUsd = (priceInSOL ?? 0) * solprice;
        const priceImpact = quote ? quote.priceImpactPct : 0;
        const supply = Number(metadata.parsed.info.supply) / 10 ** Number(decimals);
        // const liquidity = baseBalance;
        const circulateSupply = supply; // - liquidity;
        const freezeAuthority = metadata.parsed.info.freezeAuthority;
        const mintAuthority = metadata.parsed.info.mintAuthority;
        const top10HolderPercent = await (0, raydium_1.getTop10HoldersPercent)(config_1.private_connection, mint, supply
        // poolState.baseVault
        );
        const price = priceInUsd;
        const mc = circulateSupply * price;
        console.log("Raydium Quote: ", quote);
        const caption = await buildCaption(tokenName, tokenSymbol, isToken2022, mint, quote, wallet_address, mintAuthority, freezeAuthority, top10HolderPercent, price, priceImpact, mc, solprice, solbalance, splbalance);
        if (isAmm && !ammKeys) {
            (0, raydium_service_1.syncAmmPoolKeys)(poolId);
        }
        if (!isAmm && !clmmKeys) {
            (0, raydium_service_1.syncClmmPoolKeys)(poolId);
        }
        return {
            caption,
            solbalance,
            splbalance,
        };
    }
    catch (e) {
        console.log("- Error while getting RaydiumTokenInfoCaption...", e);
        return null;
    }
};
const getJupiterTokenInfoCaption = async (tokeninfo, mint, wallet_address) => {
    try {
        const { overview, secureinfo } = tokeninfo;
        const { symbol, name, price, mc, decimals } = overview;
        const { isToken2022, ownerAddress, freezeAuthority, top10HolderPercent } = secureinfo;
        const solprice = await token_metadata_1.TokenService.getSOLPrice();
        const splbalance = await token_metadata_1.TokenService.getSPLBalance(mint, wallet_address, isToken2022, true);
        const solbalance = await token_metadata_1.TokenService.getSOLBalance(wallet_address);
        // SELL simulate
        const splvalue = splbalance * price;
        const jupiterService = new jupiter_service_1.JupiterService();
        const quote = splvalue > config_1.PNL_SHOW_THRESHOLD_USD
            ? await jupiterService.getQuote(mint, spl_token_1.NATIVE_MINT.toString(), splbalance, decimals, 9)
            : null;
        const priceImpact = quote ? quote.priceImpactPct : 0;
        console.log("Jupiter Quote", quote);
        const caption = await buildCaption(name, symbol, isToken2022, mint, quote, wallet_address, ownerAddress, freezeAuthority, top10HolderPercent, price, priceImpact, mc, solprice, solbalance, splbalance);
        return {
            caption,
            solbalance,
            splbalance,
        };
    }
    catch (e) {
        return null;
    }
};
const getPumpTokenInfoCaption = async (mintStr, wallet_address) => {
    try {
        // Raydium Info
        const coinData = await (0, api_1.getCoinData)(mintStr);
        if (!coinData) {
            console.error("Failed to retrieve coin data...");
            return;
        }
        let tokenName = coinData["name"];
        let tokenSymbol = coinData["symbol"];
        const mc = coinData["usd_market_cap"];
        const totalSupply = coinData["total_supply"];
        if (tokenName === "" || tokenSymbol === "") {
            const { name, symbol } = await token_metadata_1.TokenService.fetchSimpleMetaData(new web3_js_1.PublicKey(mintStr));
            tokenName = name;
            tokenSymbol = symbol;
        }
        // Metadata
        const metadata = await token_metadata_1.TokenService.getMintMetadata(config_1.private_connection, new web3_js_1.PublicKey(mintStr));
        if (!metadata)
            return;
        const isToken2022 = metadata.program === "spl-token-2022";
        // Balance
        const solprice = await token_metadata_1.TokenService.getSOLPrice();
        const splbalance = await token_metadata_1.TokenService.getSPLBalance(mintStr, wallet_address, isToken2022, true);
        const solbalance = await token_metadata_1.TokenService.getSOLBalance(wallet_address);
        const decimals = metadata.parsed.info.decimals;
        const priceInUsd = mc / (totalSupply / 10 ** decimals);
        const splvalue = priceInUsd * splbalance;
        const _slippage = 0.25;
        const minSolOutput = Math.floor((splbalance *
            10 ** decimals *
            (1 - _slippage) *
            coinData["virtual_sol_reserves"]) /
            coinData["virtual_token_reserves"]);
        // const quote = { inAmount: splbalance, outAmount: fromWeiToValue(minSolOutput, 9) } as QuoteRes
        const quote = splvalue > config_1.PNL_SHOW_THRESHOLD_USD
            ? {
                inAmount: splbalance,
                outAmount: (0, utils_1.fromWeiToValue)(minSolOutput, 9),
            }
            : null;
        const priceImpact = 0;
        console.log("Pump Quote", quote);
        const freezeAuthority = metadata.parsed.info.freezeAuthority;
        const mintAuthority = metadata.parsed.info.mintAuthority;
        const secuInf = (await token_metadata_1.TokenService.getTokenSecurity(mintStr));
        const top10HolderPercent = secuInf?.top10HolderPercent;
        const price = priceInUsd;
        const caption = await buildCaption(tokenName, tokenSymbol, isToken2022, mintStr, quote, wallet_address, mintAuthority, freezeAuthority, top10HolderPercent, price, priceImpact, mc, solprice, solbalance, splbalance);
        return {
            caption,
            solbalance,
            splbalance,
        };
    }
    catch (e) {
        console.log(e);
        return null;
    }
};
const buildCaption = async (name, symbol, isToken2022, mint, quote, wallet_address, mintAuthority, freezeAuthority, top10HolderPercent, price, priceImpact, mc, solprice, solbalance, splbalance) => {
    let caption = "";
    let boughtInSOL = 0;
    let profitInSOL = 0;
    let pnlPercent = 0;
    caption +=
        `🌳 Token: <b>${name ?? "undefined"} (${symbol ?? "undefined"})</b> ` +
            `${isToken2022 ? "<i>Token2022</i>" : ""}\n` +
            `<i>${(0, utils_1.copytoclipboard)(mint)}</i>\n\n`;
    const pnlService = new pnl_service_1.PNLService(wallet_address, mint, quote);
    await pnlService.initialize();
    const pnldata = await pnlService.getPNLInfo();
    boughtInSOL = (await pnlService.getBoughtAmount());
    if (pnldata) {
        const { profitInSOL: profitSol, percent } = pnldata;
        profitInSOL = profitSol;
        pnlPercent = percent;
    }
    const profitInUSD = profitInSOL * Number(solprice);
    caption += `<b>PNL:</b> ${pnlPercent.toFixed(3)}% [${profitInSOL.toFixed(3)} Sol | ${profitInUSD.toFixed(2)}$] ${pnlPercent > 0 ? "🟩" : "🟥"} \n\n`;
    caption +=
        `🌳 Mint Disabled: ${mintAuthority ? "🔴" : "🍏"}\n` +
            `🌳 Freeze Disabled: ${freezeAuthority ? "🔴" : "🍏"}\n` +
            `👥 Top 10 holders: ${top10HolderPercent && (top10HolderPercent > 0.15 ? "🔴" : "🍏")}  [ ${top10HolderPercent && (top10HolderPercent * 100)?.toFixed(2)}% ]\n\n` +
            `💲 Price: <b>$${(0, utils_1.formatPrice)(price)}</b>\n` +
            `💸 Price Impact: [${priceImpact.toFixed(4)} %]\n` +
            `📊 Market Cap: <b>$${(0, utils_1.formatKMB)(mc)}</b>\n\n` +
            `💳 <b>Balance: ${solbalance.toFixed(6)} SOL\n` +
            `💳 Token: ${splbalance} ${symbol ?? ""}</b>\n` +
            `${(0, utils_1.contractLink)(mint)} • ${(0, utils_1.birdeyeLink)(mint)} • ${(0, utils_1.dextoolLink)(mint)} • ${(0, utils_1.dexscreenerLink)(mint)}`;
    return caption;
};
const getDexScreenerTokenInfoCaption = async (mint, wallet_address) => {
    try {
        const dexData = await dexscreener_service_1.DexScreenerService.getTokenData(mint);
        if (!dexData) {
            return null;
        }
        const solbalance = await token_metadata_1.TokenService.getSOLBalance(wallet_address);
        const splbalance = 0; // Will be fetched separately if needed
        const caption = `<b>${dexData.symbol || "UNKNOWN"}</b> (${dexData.name})\n` +
            `${(0, ui_helpers_1.separatorLine)()}\n` +
            `💰 Price: <b>$${dexData.priceUsd}</b>\n` +
            `💧 Liquidity: <b>$${(0, utils_1.formatKMB)(parseFloat(dexData.liquidity.toString()))}</b>\n` +
            `📈 Volume 24h: <b>$${(0, utils_1.formatKMB)(dexData.volume24h)}</b>\n` +
            `📊 Volume 5m: <b>$${(0, utils_1.formatKMB)(dexData.volume5m)}</b>\n` +
            `⏱️ Age: <b>${Math.floor(dexData.age / 60)} minutes</b>\n` +
            `${(0, ui_helpers_1.separatorLine)()}\n` +
            `💳 Balance: <b>${solbalance.toFixed(6)} SOL</b>\n` +
            `🔗 <a href="${dexData.url}">View on DexScreener</a>`;
        return {
            caption,
            solbalance,
            splbalance: 0,
        };
    }
    catch (e) {
        console.error("DexScreener caption error:", e);
        return null;
    }
};
const refreshHandler = async (bot, msg) => {
    try {
        const chat_id = msg.chat.id;
        const username = msg.chat.username;
        const reply_markup = msg.reply_markup;
        if (!username || !reply_markup)
            return;
        // user
        const user = await user_service_1.UserService.findOne({ username });
        if (!user) {
            await (0, common_screen_1.sendNoneUserNotification)(bot, msg);
            return;
        }
        bot.deleteMessage(chat_id, msg.message_id);
        const msglog = await msglog_service_1.MsgLogService.findOne({
            username,
            msg_id: msg.message_id,
        });
        if (!msglog)
            return;
        const { mint } = msglog;
        await (0, exports.contractInfoScreenHandler)(bot, msg, mint);
    }
    catch (e) {
        console.log("~ refresh handler ~", e);
    }
};
exports.refreshHandler = refreshHandler;
