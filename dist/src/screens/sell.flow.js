"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.renderSellSuccess = exports.handleSellPercentInput = exports.handleSellCallbacks = exports.renderSellConfirm = exports.renderSellTokenOverview = exports.renderSellSelectToken = void 0;
const home_dashboard_1 = require("./home.dashboard");
const ui_helpers_1 = require("./ui.helpers");
const ui_state_service_1 = require("../services/ui.state.service");
const user_service_1 = require("../services/user.service");
const token_metadata_1 = require("../services/token.metadata");
const user_trade_setting_service_1 = require("../services/user.trade.setting.service");
const msglog_service_1 = require("../services/msglog.service");
const config_1 = require("../config");
const web3_js_1 = require("@solana/web3.js");
const utils_1 = require("../utils");
const position_service_1 = require("../services/position.service");
const trade_screen_1 = require("./trade.screen");
const SELL_PERCENT_PRESETS = [25, 50, 75, 100];
const SLIPPAGE_PRESETS = [10, 15, 20, 25, 35];
const pnlEmoji = (pnlUsd) => {
    if (!Number.isFinite(pnlUsd))
        return "⚪";
    if (pnlUsd > 0)
        return "🟢";
    if (pnlUsd < 0)
        return "🔴";
    return "⚪";
};
const safePct = (n) => Math.max(1, Math.min(100, Math.floor(n)));
const renderSellSelectTokenKeyboard = (tokens) => {
    const rows = [];
    for (const t of tokens.slice(0, 25)) {
        rows.push([(0, ui_helpers_1.actionButton)(`🪙 ${t.symbol} | ${t.amount.toFixed(4)}`, (0, home_dashboard_1.screenRouteCb)("SELL_TOKEN_OVERVIEW", "OPEN", { mint: t.mint }))]);
    }
    rows.push([(0, ui_helpers_1.actionButton)("⬅️ Back", (0, home_dashboard_1.screenRouteCb)("HOME_DASHBOARD")), (0, ui_helpers_1.actionButton)("🔄 Refresh", (0, home_dashboard_1.screenRouteCb)("SELL_SELECT_TOKEN", "REFRESH"))]);
    return (0, ui_helpers_1.buildKeyboard)(rows);
};
const renderSellSelectToken = async (bot, chatId, messageId, username) => {
    const user = await user_service_1.UserService.findOne({ username });
    const wallet = user?.wallet_address ?? "";
    if (!wallet) {
        await bot.editMessageText("👛 *No wallet selected.*\n\nGo to *Wallets* and select a wallet first.", {
            chat_id: chatId,
            message_id: messageId,
            parse_mode: "Markdown",
            reply_markup: (0, ui_helpers_1.buildKeyboard)([[(0, ui_helpers_1.actionButton)("⬅️ Back", (0, home_dashboard_1.screenRouteCb)("HOME_DASHBOARD"))]]),
        });
        return;
    }
    const accounts = await token_metadata_1.TokenService.getTokenAccounts(wallet);
    const tokens = accounts
        .filter((a) => a.symbol && a.symbol !== "SOL" && Number(a.amount) > 0.000005)
        .map((a) => ({ mint: a.mint, symbol: a.symbol, amount: Number(a.amount) }))
        .sort((a, b) => b.amount - a.amount);
    const textLines = ["*🔴 Sell*", "", "Select a token to sell:"];
    const keyboard = renderSellSelectTokenKeyboard(tokens);
    await ui_state_service_1.UiStateService.set(username, {
        screen_id: "SELL_SELECT_TOKEN",
        chat_id: chatId,
        message_id: messageId,
        context: {},
    });
    await bot.editMessageText(textLines.join("\n"), {
        chat_id: chatId,
        message_id: messageId,
        parse_mode: "Markdown",
        reply_markup: keyboard,
        disable_web_page_preview: true,
    });
};
exports.renderSellSelectToken = renderSellSelectToken;
const renderSellTokenOverviewKeyboard = async (username, mint, selectedPercent) => {
    const slippage = await user_trade_setting_service_1.UserTradeSettingService.getSlippage(username);
    const st = await ui_state_service_1.UiStateService.get(username);
    const shield = Boolean(st?.context?.shield);
    const percent = selectedPercent ?? (Number(st?.context?.selectedPercent) || 50);
    const rows = [];
    rows.push([
        (0, ui_helpers_1.actionButton)("25%", (0, home_dashboard_1.screenRouteCb)("SELL_TOKEN_OVERVIEW", "SET_PERCENT", { mint, percent: 25 })),
        (0, ui_helpers_1.actionButton)("50%", (0, home_dashboard_1.screenRouteCb)("SELL_TOKEN_OVERVIEW", "SET_PERCENT", { mint, percent: 50 })),
        (0, ui_helpers_1.actionButton)("75%", (0, home_dashboard_1.screenRouteCb)("SELL_TOKEN_OVERVIEW", "SET_PERCENT", { mint, percent: 75 })),
        (0, ui_helpers_1.actionButton)("100%", (0, home_dashboard_1.screenRouteCb)("SELL_TOKEN_OVERVIEW", "SET_PERCENT", { mint, percent: 100 })),
    ]);
    rows.push([(0, ui_helpers_1.actionButton)("✏️ Custom %", (0, home_dashboard_1.screenRouteCb)("SELL_TOKEN_OVERVIEW", "CUSTOM_PERCENT", { mint }))]);
    rows.push([(0, ui_helpers_1.actionButton)(`⚙ Slippage: ${slippage.slippage}%`, (0, home_dashboard_1.screenRouteCb)("SELL_TOKEN_OVERVIEW", "TOGGLE_SLIPPAGE", { mint })), (0, ui_helpers_1.actionButton)(`${shield ? "🛡 Shield: ON" : "🛡 Shield: OFF"}`, (0, home_dashboard_1.screenRouteCb)("SELL_TOKEN_OVERVIEW", "TOGGLE_SHIELD", { mint }))]);
    rows.push([(0, ui_helpers_1.actionButton)(`🔴 Sell Now (${percent}%)`, (0, home_dashboard_1.screenRouteCb)("SELL_CONFIRM", "OPEN", { mint }))]);
    rows.push([(0, ui_helpers_1.actionButton)("⬅️ Back", (0, home_dashboard_1.screenRouteCb)("SELL_SELECT_TOKEN")), (0, ui_helpers_1.actionButton)("🔄 Refresh", (0, home_dashboard_1.screenRouteCb)("SELL_TOKEN_OVERVIEW", "REFRESH", { mint }))]);
    return (0, ui_helpers_1.buildKeyboard)(rows);
};
const renderSellTokenOverview = async (bot, chatId, messageId, username, mint) => {
    const user = await user_service_1.UserService.findOne({ username });
    const wallet = user?.wallet_address ?? "";
    // fetch balances + prices
    const overview = await token_metadata_1.TokenService.getTokenOverview(mint);
    const symbol = overview.symbol ?? overview.name ?? "TOKEN";
    const price = Number(overview.price ?? 0);
    let tokenBal = 0;
    try {
        tokenBal = await token_metadata_1.TokenService.getSPLBalance(mint, wallet, false, false);
    }
    catch {
        tokenBal = 0;
    }
    const usdValue = tokenBal * price;
    // best-effort PnL using position record (initial sol_amount)
    let pnlUsd = null;
    let roiPct = null;
    try {
        const pos = await position_service_1.PositionService.findLastOne({ wallet_address: wallet, mint });
        if (pos && Number(pos.sol_amount) > 0) {
            const solPrice = await token_metadata_1.TokenService.getSOLPrice();
            const initialUsd = Number(pos.sol_amount) * Number(solPrice);
            pnlUsd = usdValue - initialUsd;
            roiPct = initialUsd > 0 ? (pnlUsd / initialUsd) * 100 : null;
        }
    }
    catch {
        pnlUsd = null;
        roiPct = null;
    }
    // store msglog for sellHandler (mint + balances)
    let solBal = 0;
    try {
        if (wallet) {
            const lamports = await config_1.connection.getBalance(new web3_js_1.PublicKey(wallet));
            solBal = (0, utils_1.fromWeiToValue)(lamports, 9);
        }
    }
    catch {
        solBal = 0;
    }
    await msglog_service_1.MsgLogService.upsertByUsernameMsgId(username, messageId, {
        mint,
        wallet_address: wallet,
        chat_id: chatId,
        spl_amount: tokenBal,
        sol_amount: solBal,
    });
    const st = await ui_state_service_1.UiStateService.get(username);
    const selectedPercent = Number(st?.context?.selectedPercent) || 50;
    await ui_state_service_1.UiStateService.set(username, {
        screen_id: "SELL_TOKEN_OVERVIEW",
        chat_id: chatId,
        message_id: messageId,
        context: { ...(st?.context || {}), mint, selectedPercent },
    });
    const emoji = pnlUsd === null ? "⚪" : pnlEmoji(pnlUsd);
    const pnlText = pnlUsd === null ? "—" : `${emoji} $${(0, utils_1.formatPrice)(pnlUsd)}`;
    const roiText = roiPct === null ? "—" : `${roiPct.toFixed(2)}%`;
    const text = [
        "*🔴 Sell*",
        "",
        `🪙 Token: *${symbol}*`,
        `📦 Balance: *${tokenBal.toFixed(6)}*`,
        `💰 Value: *$${(0, utils_1.formatPrice)(usdValue)}*`,
        `📈 PnL: *${pnlText}* (*${roiText}*)`,
    ].join("\n");
    const keyboard = await renderSellTokenOverviewKeyboard(username, mint, selectedPercent);
    await bot.editMessageText(text, {
        chat_id: chatId,
        message_id: messageId,
        parse_mode: "Markdown",
        reply_markup: keyboard,
        disable_web_page_preview: true,
    });
};
exports.renderSellTokenOverview = renderSellTokenOverview;
const renderSellConfirm = async (bot, chatId, messageId, username, mint) => {
    const st = await ui_state_service_1.UiStateService.get(username);
    const percent = Number(st?.context?.selectedPercent) || 50;
    const user = await user_service_1.UserService.findOne({ username });
    const wallet = user?.wallet_address ?? "";
    // Get token position for PnL
    let position = null;
    let tokenBal = 0;
    try {
        position = await position_service_1.PositionService.findLastOne({ wallet_address: wallet, mint });
        tokenBal = await token_metadata_1.TokenService.getSPLBalance(mint, wallet, false, false);
    }
    catch { }
    const overview = await token_metadata_1.TokenService.getTokenOverview(mint);
    const symbol = overview?.symbol ?? "TOKEN";
    const price = Number(overview?.price ?? 0);
    const sellAmount = tokenBal * (percent / 100);
    const sellValue = sellAmount * price;
    // Calculate fees
    const slippage = await user_trade_setting_service_1.UserTradeSettingService.getSlippage(username);
    const gas = await user_trade_setting_service_1.UserTradeSettingService.getGas(username);
    const gasFee = user_trade_setting_service_1.UserTradeSettingService.getGasValue(gas);
    // Calculate realized PnL
    let realizedPnL = 0;
    try {
        if (position && Number(position.sol_amount) > 0) {
            const initCostUSD = Number(position.sol_amount) * (await token_metadata_1.TokenService.getSOLPrice());
            const avgEntry = initCostUSD > 0 && Number(position.amount) > 0 ? initCostUSD / Number(position.amount) : 0;
            realizedPnL = (price - avgEntry) * sellAmount;
        }
    }
    catch { }
    const solReceived = sellValue - gasFee;
    const solPrice = await token_metadata_1.TokenService.getSOLPrice();
    const pnlEmoji = realizedPnL >= 0 ? '✅' : '❌';
    const text = [
        "*🔴 Sell — Confirm*",
        (0, ui_helpers_1.separatorLine)(),
        "",
        `🪙 *${symbol}*`,
        `📊 Selling: *${sellAmount.toFixed(4)}* (${percent}% of ${tokenBal.toFixed(4)})`,
        `💵 Price: $${(0, utils_1.formatPrice)(price)}`,
        "",
        `💸 *Receipt Breakdown*`,
        `• Gross: *${(sellValue / solPrice).toFixed(4)} SOL* (~$${sellValue.toFixed(2)})`,
        `• Fees: *${gasFee.toFixed(4)} SOL*`,
        `• Net: *${solReceived.toFixed(4)} SOL*`,
        "",
        `${pnlEmoji} *Realized PnL: $${realizedPnL.toFixed(2)}*`,
        `🔄 Slippage: ${slippage.slippage}%`,
    ].join("\n");
    const rows = [
        [(0, ui_helpers_1.actionButton)("✅ Confirm Sell", (0, home_dashboard_1.screenRouteCb)("SELL_CONFIRM", "CONFIRM", { mint })), (0, ui_helpers_1.actionButton)("❌ Cancel", (0, home_dashboard_1.screenRouteCb)("SELL_TOKEN_OVERVIEW", "OPEN", { mint }))],
        [(0, ui_helpers_1.actionButton)("⬅️ Back", (0, home_dashboard_1.screenRouteCb)("SELL_TOKEN_OVERVIEW", "OPEN", { mint })), (0, ui_helpers_1.actionButton)("🔄 Refresh", (0, home_dashboard_1.screenRouteCb)("SELL_CONFIRM", "REFRESH", { mint }))],
    ];
    await bot.editMessageText(text, {
        chat_id: chatId,
        message_id: messageId,
        parse_mode: "Markdown",
        reply_markup: (0, ui_helpers_1.buildKeyboard)(rows),
    });
};
exports.renderSellConfirm = renderSellConfirm;
const handleSellCallbacks = async (bot, callbackMessage, data) => {
    const chatId = callbackMessage.chat.id;
    const messageId = callbackMessage.message_id;
    const username = callbackMessage.chat.username;
    if (!username)
        return;
    const action = data.action ?? "OPEN";
    const mint = data.mint;
    if (data.screen_id === "SELL_SELECT_TOKEN") {
        await (0, exports.renderSellSelectToken)(bot, chatId, messageId, username);
        return;
    }
    if (data.screen_id === "SELL_TOKEN_OVERVIEW") {
        if (!mint) {
            await (0, exports.renderSellSelectToken)(bot, chatId, messageId, username);
            return;
        }
        if (action === "SET_PERCENT") {
            const pct = safePct(Number(data.percent));
            const st = await ui_state_service_1.UiStateService.get(username);
            await ui_state_service_1.UiStateService.set(username, {
                screen_id: "SELL_TOKEN_OVERVIEW",
                chat_id: chatId,
                message_id: messageId,
                context: { ...(st?.context || {}), mint, selectedPercent: pct },
            });
            await (0, exports.renderSellTokenOverview)(bot, chatId, messageId, username, mint);
            return;
        }
        if (action === "CUSTOM_PERCENT") {
            const st = await ui_state_service_1.UiStateService.get(username);
            await ui_state_service_1.UiStateService.set(username, {
                screen_id: "SELL_TOKEN_OVERVIEW",
                chat_id: chatId,
                message_id: messageId,
                context: { ...(st?.context || {}), mint, awaiting_custom_percent: true },
            });
            await bot.editMessageText("*✏️ Custom Sell %*\n\nSend a number between *1* and *100* in chat.", {
                chat_id: chatId,
                message_id: messageId,
                parse_mode: "Markdown",
                reply_markup: (0, ui_helpers_1.buildKeyboard)([[(0, ui_helpers_1.actionButton)("⬅️ Back", (0, home_dashboard_1.screenRouteCb)("SELL_TOKEN_OVERVIEW", "OPEN", { mint })), (0, ui_helpers_1.actionButton)("🔄 Refresh", (0, home_dashboard_1.screenRouteCb)("SELL_TOKEN_OVERVIEW", "REFRESH", { mint }))]]),
            });
            return;
        }
        if (action === "TOGGLE_SLIPPAGE") {
            const cur = await user_trade_setting_service_1.UserTradeSettingService.getSlippage(username);
            const next = SLIPPAGE_PRESETS[(SLIPPAGE_PRESETS.indexOf(cur.slippage) + 1) % SLIPPAGE_PRESETS.length] || 15;
            await user_trade_setting_service_1.UserTradeSettingService.setSlippage(username, { slippage: next, slippagebps: next * 100 });
            await (0, exports.renderSellTokenOverview)(bot, chatId, messageId, username, mint);
            return;
        }
        if (action === "TOGGLE_SHIELD") {
            const st = await ui_state_service_1.UiStateService.get(username);
            const enabled = Boolean(st?.context?.shield);
            await ui_state_service_1.UiStateService.set(username, {
                screen_id: "SELL_TOKEN_OVERVIEW",
                chat_id: chatId,
                message_id: messageId,
                context: { ...(st?.context || {}), mint, shield: !enabled },
            });
            await (0, exports.renderSellTokenOverview)(bot, chatId, messageId, username, mint);
            return;
        }
        // OPEN / REFRESH
        await (0, exports.renderSellTokenOverview)(bot, chatId, messageId, username, mint);
        return;
    }
    if (data.screen_id === "SELL_CONFIRM") {
        if (!mint) {
            await (0, exports.renderSellSelectToken)(bot, chatId, messageId, username);
            return;
        }
        if (action === "CONFIRM") {
            const st = await ui_state_service_1.UiStateService.get(username);
            const percent = Number(st?.context?.selectedPercent) || 50;
            // Use existing sellHandler; msglog is keyed by messageId
            await (0, trade_screen_1.sellHandler)(bot, callbackMessage, percent, messageId);
            return;
        }
        // OPEN
        await (0, exports.renderSellConfirm)(bot, chatId, messageId, username, mint);
        return;
    }
};
exports.handleSellCallbacks = handleSellCallbacks;
const handleSellPercentInput = async (bot, msg) => {
    const username = msg.chat.username;
    if (!username)
        return false;
    const st = await ui_state_service_1.UiStateService.get(username);
    if (!st)
        return false;
    // Only handle when we're waiting for custom percent in SELL flow
    if (st.screen_id !== "SELL_TOKEN_OVERVIEW" || !st.context?.awaiting_custom_percent)
        return false;
    const chatId = st.chat_id;
    const messageId = st.message_id;
    const mint = st.context.mint;
    if (!mint)
        return false;
    const text = msg.text?.trim() ?? "";
    const num = Number(text);
    if (!Number.isFinite(num) || num <= 0 || num > 100) {
        await bot.sendMessage(msg.chat.id, "❌ Please send a number between 1 and 100.", { parse_mode: "Markdown" });
        return true;
    }
    const pct = safePct(num);
    await ui_state_service_1.UiStateService.set(username, {
        screen_id: "SELL_TOKEN_OVERVIEW",
        chat_id: chatId,
        message_id: messageId,
        context: { ...(st.context || {}), awaiting_custom_percent: false, selectedPercent: pct },
    });
    // Re-render overview with chosen percent
    await (0, exports.renderSellTokenOverview)(bot, chatId, messageId, username, mint);
    return true;
};
exports.handleSellPercentInput = handleSellPercentInput;
/**
 * Display sell success message with realized PnL
 * Called after a successful sell transaction is confirmed and recorded
 */
const renderSellSuccess = async (bot, chatId, username, tradeData) => {
    const mint = tradeData.mint;
    const spl_amount = Number(tradeData.spl_amount || 0);
    const sol_amount = Number(tradeData.sol_amount || 0);
    const signature = tradeData.signature || "";
    const overview = await token_metadata_1.TokenService.getTokenOverview(mint);
    const symbol = overview?.symbol ?? "TOKEN";
    // Get realized PnL from position history
    let realizedPnL = 0;
    try {
        const trades = await (await Promise.resolve().then(() => __importStar(require("../models/trade.model")))).default
            .find({ username, mint, trade_type: 2 })
            .sort({ creation_time: -1 })
            .limit(1)
            .lean();
        if (trades.length > 0) {
            const lastSell = trades[0];
            // Calculate from position after sell
            const allTrades = await (await Promise.resolve().then(() => __importStar(require("../models/trade.model")))).default
                .find({ username, mint })
                .sort({ creation_time: 1 })
                .lean();
            let costBasis = 0;
            for (const t of allTrades) {
                if (t.trade_type === 1 && Number(t.spl_amount) > 0) {
                    costBasis += Number(t.sol_amount || 0) * Number(t.sol_price || 1);
                }
                else if (t.trade_type === 2 && Number(t.spl_amount) > 0) {
                    const avgCost = costBasis > 0 ? costBasis / Number(t.spl_amount) : 0;
                    realizedPnL += Number(t.sol_amount || 0) * Number(t.sol_price || 1) - avgCost * Number(t.spl_amount);
                    costBasis -= avgCost * Number(t.spl_amount);
                    break;
                }
            }
        }
    }
    catch (e) { }
    const pnlEmoji = realizedPnL >= 0 ? '✅' : '❌';
    const text = [
        "✅ *Sell Successful!*",
        (0, ui_helpers_1.separatorLine)(),
        "",
        `🪙 *${symbol}*`,
        `📊 Sold: *${spl_amount.toFixed(4)}*`,
        `💵 Received: *${sol_amount.toFixed(4)} SOL*`,
        ``,
        `${pnlEmoji} *Realized PnL: $${realizedPnL.toFixed(2)}*`,
        "",
        `txHash: \`${signature.slice(0, 20)}...\``,
    ].filter((l) => l !== "").join("\n");
    const rows = [
        [(0, ui_helpers_1.actionButton)("📊 Positions", (0, home_dashboard_1.screenRouteCb)("POSITIONS")), (0, ui_helpers_1.actionButton)("📜 History", (0, home_dashboard_1.screenRouteCb)("HOME_DASHBOARD"))],
        [(0, ui_helpers_1.actionButton)("🟢 Buy", (0, home_dashboard_1.screenRouteCb)("BUY_ENTER_TOKEN")), (0, ui_helpers_1.actionButton)("🏠 Home", (0, home_dashboard_1.screenRouteCb)("HOME_DASHBOARD"))],
    ];
    const sentMsg = await bot.sendMessage(chatId, text, {
        parse_mode: "Markdown",
        reply_markup: (0, ui_helpers_1.buildKeyboard)(rows),
    });
    return sentMsg;
};
exports.renderSellSuccess = renderSellSuccess;
