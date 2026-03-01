"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.renderBuySuccess = exports.handleBuyCallbacks = exports.renderBuyConfirm = exports.handleBuyTokenInput = exports.renderBuyTokenOverview = exports.renderBuyEnterToken = void 0;
const web3_js_1 = require("@solana/web3.js");
const home_dashboard_1 = require("./home.dashboard");
const ui_helpers_1 = require("./ui.helpers");
const ui_state_service_1 = require("../services/ui.state.service");
const user_service_1 = require("../services/user.service");
const config_1 = require("../config");
const utils_1 = require("../utils");
const token_metadata_1 = require("../services/token.metadata");
const user_trade_setting_service_1 = require("../services/user.trade.setting.service");
const msglog_service_1 = require("../services/msglog.service");
const trade_screen_1 = require("./trade.screen");
const position_pnl_service_1 = require("../services/position.pnl.service");
const BUY_AMOUNT_PRESETS = [0.5, 1, 3, 5, 10];
const SLIPPAGE_PRESETS = [10, 15, 20, 25, 35];
const gasToModeLabel = (gas) => {
    switch (gas) {
        case user_trade_setting_service_1.GasFeeEnum.LOW:
            return "Fast";
        case user_trade_setting_service_1.GasFeeEnum.MEDIUM:
            return "Turbo";
        case user_trade_setting_service_1.GasFeeEnum.HIGH:
            return "Ultra";
        case user_trade_setting_service_1.GasFeeEnum.CUSTOM:
            return "Custom";
        default:
            return "Fast";
    }
};
const renderBuyEnterToken = async (bot, chatId, messageId, username) => {
    const uid = username || String(chatId);
    await ui_state_service_1.UiStateService.set(uid, {
        screen_id: "BUY_ENTER_TOKEN",
        chat_id: chatId,
        message_id: messageId,
        context: { awaiting_token: true },
    });
    const text = [
        "*🟢 Buy*",
        (0, ui_helpers_1.separatorLine)(),
        "",
        "Paste token address (mint) or symbol:",
        "",
        "_Tip: paste a Solana mint like `So111...`_",
    ].join("\n");
    const keyboard = (0, ui_helpers_1.buildKeyboard)([[(0, ui_helpers_1.actionButton)("⬅️ Back", (0, home_dashboard_1.screenRouteCb)("HOME_DASHBOARD")), (0, ui_helpers_1.actionButton)("🔄 Refresh", (0, home_dashboard_1.screenRouteCb)("BUY_ENTER_TOKEN", "REFRESH"))]]);
    await bot.editMessageText(text, {
        chat_id: chatId,
        message_id: messageId,
        parse_mode: "Markdown",
        reply_markup: keyboard,
    });
};
exports.renderBuyEnterToken = renderBuyEnterToken;
const buildBuyOverviewKeyboard = async (username, mint, selectedAmount) => {
    const uid = username || "";
    const sl = await user_trade_setting_service_1.UserTradeSettingService.getSlippage(uid);
    const gas = await user_trade_setting_service_1.UserTradeSettingService.getGas(uid);
    const modeLabel = gasToModeLabel(gas.gas);
    const amountRows = [
        [
            (0, ui_helpers_1.actionButton)("0.1", (0, home_dashboard_1.screenRouteCb)("BUY_TOKEN_OVERVIEW", "SET_AMOUNT", { mint, amount: 0.1 })),
            (0, ui_helpers_1.actionButton)("0.2", (0, home_dashboard_1.screenRouteCb)("BUY_TOKEN_OVERVIEW", "SET_AMOUNT", { mint, amount: 0.2 })),
            (0, ui_helpers_1.actionButton)("0.5", (0, home_dashboard_1.screenRouteCb)("BUY_TOKEN_OVERVIEW", "SET_AMOUNT", { mint, amount: 0.5 }))
        ],
        [
            (0, ui_helpers_1.actionButton)("1", (0, home_dashboard_1.screenRouteCb)("BUY_TOKEN_OVERVIEW", "SET_AMOUNT", { mint, amount: 1 })),
            (0, ui_helpers_1.actionButton)("2", (0, home_dashboard_1.screenRouteCb)("BUY_TOKEN_OVERVIEW", "SET_AMOUNT", { mint, amount: 2 })),
            (0, ui_helpers_1.actionButton)("✏️ Custom", (0, home_dashboard_1.screenRouteCb)("BUY_TOKEN_OVERVIEW", "CUSTOM_AMOUNT", { mint }))
        ],
    ];
    const buyNowBtn = selectedAmount
        ? (0, ui_helpers_1.actionButton)("🟢 Buy Now", (0, home_dashboard_1.screenRouteCb)("BUY_CONFIRM", "OPEN", { mint, amount: selectedAmount }))
        : (0, ui_helpers_1.actionButton)("🟢 Buy Now", (0, home_dashboard_1.screenRouteCb)("BUY_ENTER_TOKEN", "OPEN", { mint }));
    const rows = [];
    rows.push(...amountRows);
    rows.push([(0, ui_helpers_1.actionButton)(`⚙ Slippage: ${sl.slippage}%`, (0, home_dashboard_1.screenRouteCb)("BUY_TOKEN_OVERVIEW", "TOGGLE_SLIPPAGE", { mint }))]);
    rows.push([(0, ui_helpers_1.actionButton)(`⚡ Mode: ${modeLabel}`, (0, home_dashboard_1.screenRouteCb)("BUY_TOKEN_OVERVIEW", "TOGGLE_MODE", { mint })), (0, ui_helpers_1.actionButton)("🛡 Shield", (0, home_dashboard_1.screenRouteCb)("BUY_TOKEN_OVERVIEW", "TOGGLE_SHIELD", { mint }))]);
    rows.push([buyNowBtn]);
    rows.push([(0, ui_helpers_1.actionButton)("⬅️ Back", (0, home_dashboard_1.screenRouteCb)("BUY_ENTER_TOKEN")), (0, ui_helpers_1.actionButton)("🔄 Refresh", (0, home_dashboard_1.screenRouteCb)("BUY_TOKEN_OVERVIEW", "REFRESH", { mint }))]);
    return (0, ui_helpers_1.buildKeyboard)(rows);
};
const renderBuyTokenOverview = async (bot, chatId, messageId, username, mint, selectedAmount) => {
    const uid = username || String(chatId);
    const user = await user_service_1.UserService.findOne({ username });
    const wallet = user?.wallet_address ?? "";
    // Basic token overview
    const overview = await token_metadata_1.TokenService.getTokenOverview(mint);
    if (!overview) {
        const text = ["*🟢 Buy*", (0, ui_helpers_1.separatorLine)(), "", "❌ Token not found or unsupported.", "", "Paste a valid Solana mint address."].join("\n");
        await bot.editMessageText(text, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: (0, ui_helpers_1.buildKeyboard)([[(0, ui_helpers_1.actionButton)("⬅️ Back", (0, home_dashboard_1.screenRouteCb)("BUY_ENTER_TOKEN")), (0, ui_helpers_1.actionButton)("🔄 Refresh", (0, home_dashboard_1.screenRouteCb)("BUY_ENTER_TOKEN", "REFRESH"))]]) });
        return;
    }
    // Save state
    await ui_state_service_1.UiStateService.set(uid, {
        screen_id: "BUY_TOKEN_OVERVIEW",
        chat_id: chatId,
        message_id: messageId,
        context: { mint, selectedAmount },
    });
    // Update msglog
    let solBal = 0;
    try {
        if (wallet) {
            const lamports = await config_1.connection.getBalance(new web3_js_1.PublicKey(wallet));
            solBal = (0, utils_1.fromWeiToValue)(lamports, 9);
        }
    }
    catch { }
    await msglog_service_1.MsgLogService.upsertByUsernameMsgId(uid, messageId, { mint, wallet_address: wallet, chat_id: chatId, sol_amount: solBal });
    const symbol = overview.symbol ?? overview.name ?? "TOKEN";
    const price = overview.price ?? 0;
    const liq = overview.liquidity ?? overview.liquidityUsd ?? 0;
    const mcap = overview.mc ?? overview.market_cap ?? overview.marketCap ?? 0;
    let pnlSummary = null;
    try {
        pnlSummary = await position_pnl_service_1.PositionPnlService.getPortfolioSummary(uid);
    }
    catch (e) { }
    let tokenPosition = null;
    try {
        tokenPosition = await position_pnl_service_1.PositionPnlService.getPosition(uid, mint);
    }
    catch (e) { }
    const baseText = [
        "*🟢 Buy*",
        "",
        `🪙 Token: *${symbol}*`,
        `💵 Price: *$${(0, utils_1.formatPrice)(Number(price))}*`,
        `💧 Liquidity: *$${(0, utils_1.formatKMB)(Number(liq))}*`,
        `📊 Market Cap: *$${(0, utils_1.formatKMB)(Number(mcap))}*`,
        "",
        `📄 Mint: \`${mint}\``,
        selectedAmount ? `✅ Selected: *${selectedAmount} SOL*` : "_Choose an amount first._",
    ].join("\n");
    let text = baseText;
    if (pnlSummary) {
        const pnlEmoji = pnlSummary.total_pnl_usd >= 0 ? '✅' : '❌';
        text += `\n\n📊 *Portfolio* ${pnlEmoji} *$${Number(pnlSummary.total_pnl_usd || 0).toFixed(2)}*`;
    }
    text += `\n👛 *Balance:* *${solBal.toFixed(4)} SOL*`;
    if (tokenPosition && tokenPosition.qty > 0) {
        const posEmoji = tokenPosition.unrealized_pnl_usd >= 0 ? '🟢' : '🔴';
        text += `\n💼 *${symbol}*: ${tokenPosition.qty.toFixed(4)} ${posEmoji} $${Number(tokenPosition.unrealized_pnl_usd || 0).toFixed(2)}`;
    }
    const keyboard = await buildBuyOverviewKeyboard(username, mint, selectedAmount);
    await bot.editMessageText(text, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", disable_web_page_preview: true, reply_markup: keyboard });
};
exports.renderBuyTokenOverview = renderBuyTokenOverview;
const handleBuyTokenInput = async (bot, msg) => {
    const username = msg.chat.username || String(msg.chat.id);
    const chatId = msg.chat.id;
    const state = await ui_state_service_1.UiStateService.get(username);
    if (!state || state.screen_id !== "BUY_ENTER_TOKEN" || !state.context?.awaiting_token)
        return false;
    const input = (msg.text || "").trim();
    const stateMessageId = state.message_id;
    if (!input)
        return true;
    // Check if it's a valid wallet address (mint) or try to search by symbol
    let mint = input;
    if (!(0, utils_1.isValidWalletAddress)(input)) {
        // Try to find token by symbol if not a valid address
        try {
            const tokenBySymbol = await token_metadata_1.TokenService.getTokenBySymbol(input.toUpperCase());
            if (tokenBySymbol && tokenBySymbol.address) {
                mint = tokenBySymbol.address;
            }
            else {
                // Invalid input - not an address and not found by symbol
                const text = [
                    "*🟢 Buy*",
                    "",
                    "❌ Invalid token. Try:",
                    "• Paste token mint (32-44 chars)",
                    "• Use ticker symbol (e.g., SOL, USDC)",
                ].join("\n");
                await bot.editMessageText(text, {
                    chat_id: chatId,
                    message_id: stateMessageId,
                    parse_mode: "Markdown",
                    reply_markup: (0, ui_helpers_1.buildKeyboard)([[(0, ui_helpers_1.actionButton)("⬅️ Back", (0, home_dashboard_1.screenRouteCb)("HOME_DASHBOARD")), (0, ui_helpers_1.actionButton)("🔄 Refresh", (0, home_dashboard_1.screenRouteCb)("BUY_ENTER_TOKEN", "REFRESH"))]]),
                });
                return true;
            }
        }
        catch {
            // If symbol lookup fails, show error
            const text = [
                "*🟢 Buy*",
                "",
                "❌ Invalid token. Try:",
                "• Paste token mint (32-44 chars)",
                "• Use ticker symbol (e.g., SOL, USDC)",
            ].join("\n");
            await bot.editMessageText(text, {
                chat_id: chatId,
                message_id: stateMessageId,
                parse_mode: "Markdown",
                reply_markup: (0, ui_helpers_1.buildKeyboard)([[(0, ui_helpers_1.actionButton)("⬅️ Back", (0, home_dashboard_1.screenRouteCb)("HOME_DASHBOARD")), (0, ui_helpers_1.actionButton)("🔄 Refresh", (0, home_dashboard_1.screenRouteCb)("BUY_ENTER_TOKEN", "REFRESH"))]]),
            });
            return true;
        }
    }
    await (0, exports.renderBuyTokenOverview)(bot, chatId, stateMessageId, username, mint);
    return true;
};
exports.handleBuyTokenInput = handleBuyTokenInput;
const renderBuyConfirm = async (bot, chatId, messageId, username, mint, amount) => {
    await ui_state_service_1.UiStateService.set(username, {
        screen_id: "BUY_CONFIRM",
        chat_id: chatId,
        message_id: messageId,
        context: { mint, amount },
    });
    const user = await user_service_1.UserService.findOne({ username });
    const wallet = user?.wallet_address ?? "";
    let solBal = 0;
    try {
        if (wallet) {
            const lamports = await config_1.connection.getBalance(new web3_js_1.PublicKey(wallet));
            solBal = (0, utils_1.fromWeiToValue)(lamports, 9);
        }
    }
    catch { }
    // Get buy settings
    const slippage = await user_trade_setting_service_1.UserTradeSettingService.getSlippage(username);
    const gas = await user_trade_setting_service_1.UserTradeSettingService.getGas(username);
    const modeLabel = gasToModeLabel(gas.gas);
    const gasFee = user_trade_setting_service_1.UserTradeSettingService.getGasValue(gas);
    // Get token info
    const overview = await token_metadata_1.TokenService.getTokenOverview(mint);
    const symbol = overview?.symbol ?? "TOKEN";
    const price = overview?.price ?? 0;
    // Estimate tokens to receive
    const solPrice = await token_metadata_1.TokenService.getSOLPrice();
    const tokenPrice = price;
    const estimatedTokens = tokenPrice > 0 ? amount / tokenPrice : 0;
    const totalCost = amount + gasFee;
    const insufficientBalance = totalCost > solBal;
    const text = [
        "*🟢 Buy — Confirm*",
        (0, ui_helpers_1.separatorLine)(),
        "",
        `🪙 *${symbol}*`,
        `💵 Token Price: $${(0, utils_1.formatPrice)(tokenPrice)}`,
        `📊 Est. Tokens: ${estimatedTokens.toFixed(4)}`,
        "",
        `💸 *Cost Breakdown*`,
        `• Swap: *${amount} SOL* (~$${(amount * solPrice).toFixed(2)})`,
        `• Fees: *${gasFee.toFixed(4)} SOL*`,
        `• Total: *${totalCost.toFixed(4)} SOL*`,
        "",
        `⚙️ Mode: *${modeLabel}* | 🔄 Slippage: *${slippage.slippage}%*`,
        `👛 Balance: *${solBal.toFixed(4)} SOL*`,
        insufficientBalance ? `\n❌ *Insufficient balance!*` : `✅ *Sufficient balance*`,
    ].join("\n");
    const rows = [
        insufficientBalance
            ? [(0, ui_helpers_1.actionButton)("❌ Insufficient", "dummy_button"), (0, ui_helpers_1.actionButton)("Cancel", (0, home_dashboard_1.screenRouteCb)("BUY_TOKEN_OVERVIEW", "OPEN", { mint }))]
            : [(0, ui_helpers_1.actionButton)("✅ Confirm", (0, home_dashboard_1.screenRouteCb)("BUY_CONFIRM", "CONFIRM", { mint, amount })), (0, ui_helpers_1.actionButton)("❌ Cancel", (0, home_dashboard_1.screenRouteCb)("BUY_TOKEN_OVERVIEW", "OPEN", { mint }))],
        [(0, ui_helpers_1.actionButton)("⬅️ Back", (0, home_dashboard_1.screenRouteCb)("BUY_TOKEN_OVERVIEW", "OPEN", { mint })), (0, ui_helpers_1.actionButton)("🔄 Refresh", (0, home_dashboard_1.screenRouteCb)("BUY_CONFIRM", "REFRESH", { mint, amount }))],
    ];
    await bot.editMessageText(text, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: (0, ui_helpers_1.buildKeyboard)(rows) });
    // Ensure msglog exists
    await msglog_service_1.MsgLogService.upsertByUsernameMsgId(username, messageId, { mint, wallet_address: wallet, chat_id: chatId, sol_amount: solBal });
};
exports.renderBuyConfirm = renderBuyConfirm;
const handleBuyCallbacks = async (bot, callbackMessage, data) => {
    const chatId = callbackMessage.chat.id;
    const messageId = callbackMessage.message_id;
    const username = callbackMessage.chat.username || String(chatId);
    const action = data.action || "OPEN";
    if (data.screen_id === "BUY_ENTER_TOKEN") {
        await (0, exports.renderBuyEnterToken)(bot, chatId, messageId, username);
        return;
    }
    if (data.screen_id === "BUY_TOKEN_OVERVIEW") {
        const mint = data.mint || (await ui_state_service_1.UiStateService.get(username))?.context?.mint;
        if (!mint) {
            await (0, exports.renderBuyEnterToken)(bot, chatId, messageId, username);
            return;
        }
        if (action === "SET_AMOUNT") {
            const amount = Number(data.amount);
            await (0, exports.renderBuyTokenOverview)(bot, chatId, messageId, username, mint, amount);
            return;
        }
        if (action === "CUSTOM_AMOUNT") {
            // Reuse existing flow (force-reply) to keep business logic intact.
            await (0, trade_screen_1.buyCustomAmountScreenHandler)(bot, callbackMessage);
            return;
        }
        if (action === "TOGGLE_SLIPPAGE") {
            const cur = await user_trade_setting_service_1.UserTradeSettingService.getSlippage(username);
            const next = SLIPPAGE_PRESETS[(SLIPPAGE_PRESETS.indexOf(cur.slippage) + 1) % SLIPPAGE_PRESETS.length] || 20;
            await user_trade_setting_service_1.UserTradeSettingService.setSlippage(username, { slippage: next, slippagebps: next * 100 });
            const st = await ui_state_service_1.UiStateService.get(username);
            const selectedAmount = st?.context?.selectedAmount;
            await (0, exports.renderBuyTokenOverview)(bot, chatId, messageId, username, mint, selectedAmount);
            return;
        }
        if (action === "TOGGLE_MODE") {
            const cur = await user_trade_setting_service_1.UserTradeSettingService.getGas(username);
            const next = user_trade_setting_service_1.UserTradeSettingService.getNextGasFeeOption(cur.gas);
            await user_trade_setting_service_1.UserTradeSettingService.setGas(username, { gas: next, value: cur.value });
            const st = await ui_state_service_1.UiStateService.get(username);
            const selectedAmount = st?.context?.selectedAmount;
            await (0, exports.renderBuyTokenOverview)(bot, chatId, messageId, username, mint, selectedAmount);
            return;
        }
        // Shield toggle is UI-only for now (real MEV routing can be wired later)
        if (action === "TOGGLE_SHIELD") {
            const st = await ui_state_service_1.UiStateService.get(username);
            const enabled = Boolean(st?.context?.shield);
            await ui_state_service_1.UiStateService.set(username, {
                screen_id: "BUY_TOKEN_OVERVIEW",
                chat_id: chatId,
                message_id: messageId,
                context: { ...(st?.context || {}), mint, shield: !enabled },
            });
            const selectedAmount = st?.context?.selectedAmount;
            await (0, exports.renderBuyTokenOverview)(bot, chatId, messageId, username, mint, selectedAmount);
            return;
        }
        // OPEN/REFRESH
        const st = await ui_state_service_1.UiStateService.get(username);
        const selectedAmount = st?.context?.selectedAmount;
        await (0, exports.renderBuyTokenOverview)(bot, chatId, messageId, username, mint, selectedAmount);
        return;
    }
    if (data.screen_id === "BUY_CONFIRM") {
        const mint = data.mint;
        const amount = Number(data.amount);
        if (!mint || !amount) {
            await (0, exports.renderBuyEnterToken)(bot, chatId, messageId, username);
            return;
        }
        if (action === "CONFIRM") {
            // Execute using existing buyHandler for correctness
            await (0, trade_screen_1.buyHandler)(bot, callbackMessage, amount);
            return;
        }
        await (0, exports.renderBuyConfirm)(bot, chatId, messageId, username, mint, amount);
        return;
    }
};
exports.handleBuyCallbacks = handleBuyCallbacks;
/**
 * Display buy success message with trade details
 * Called after a successful buy transaction is confirmed and recorded
 */
const renderBuySuccess = async (bot, chatId, username, tradeData) => {
    const mint = tradeData.mint;
    const spl_amount = Number(tradeData.spl_amount || 0);
    const sol_amount = Number(tradeData.sol_amount || 0);
    const signature = tradeData.signature || "";
    const overview = await token_metadata_1.TokenService.getTokenOverview(mint);
    const symbol = overview?.symbol ?? "TOKEN";
    // Get updated position to show new avg entry
    let position = null;
    try {
        position = await position_pnl_service_1.PositionPnlService.getPosition(username, mint);
    }
    catch (e) { }
    const text = [
        "✅ *Buy Successful!*",
        (0, ui_helpers_1.separatorLine)(),
        "",
        `🪙 *${symbol}*`,
        `📊 Received: *${spl_amount.toFixed(4)}*`,
        `💵 Paid: *${sol_amount.toFixed(4)} SOL*`,
        position ? `📈 Avg Entry: *$${position.avg_entry_usd.toFixed(4)}*` : "",
        "",
        `txHash: \`${signature.slice(0, 20)}...\``,
    ].filter((l) => l !== "").join("\n");
    const rows = [
        [(0, ui_helpers_1.actionButton)("📊 Positions", (0, home_dashboard_1.screenRouteCb)("POSITIONS")), (0, ui_helpers_1.actionButton)("📜 History", (0, home_dashboard_1.screenRouteCb)("HOME_DASHBOARD"))],
        [(0, ui_helpers_1.actionButton)("🔴 Sell", (0, home_dashboard_1.screenRouteCb)("SELL_SELECT_TOKEN")), (0, ui_helpers_1.actionButton)("🏠 Home", (0, home_dashboard_1.screenRouteCb)("HOME_DASHBOARD"))],
    ];
    const sentMsg = await bot.sendMessage(chatId, text, {
        parse_mode: "Markdown",
        reply_markup: (0, ui_helpers_1.buildKeyboard)(rows),
    });
    return sentMsg;
};
exports.renderBuySuccess = renderBuySuccess;
