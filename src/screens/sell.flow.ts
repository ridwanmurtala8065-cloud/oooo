import TelegramBot, { InlineKeyboardMarkup } from "node-telegram-bot-api";

import { ScreenId, screenRouteCb } from "./home.dashboard";
import { buildKeyboard, actionButton, separatorLine } from "./ui.helpers";
import { UiStateService } from "../services/ui.state.service";
import { UserService } from "../services/user.service";
import { TokenService } from "../services/token.metadata";
import { UserTradeSettingService } from "../services/user.trade.setting.service";
import { MsgLogService } from "../services/msglog.service";
import { connection } from "../config";
import { PublicKey } from "@solana/web3.js";
import { fromWeiToValue, formatPrice } from "../utils";
import { PositionService } from "../services/position.service";
import { sellHandler } from "./trade.screen";

const SELL_PERCENT_PRESETS = [25, 50, 75, 100];
const SLIPPAGE_PRESETS = [10, 15, 20, 25, 35];

const pnlEmoji = (pnlUsd: number) => {
  if (!Number.isFinite(pnlUsd)) return "⚪";
  if (pnlUsd > 0) return "🟢";
  if (pnlUsd < 0) return "🔴";
  return "⚪";
};

const safePct = (n: number) => Math.max(1, Math.min(100, Math.floor(n)));

const renderSellSelectTokenKeyboard = (tokens: Array<{ mint: string; symbol: string; amount: number }>) => {
  const rows: any[] = [];
  for (const t of tokens.slice(0, 25)) {
    rows.push([actionButton(`🪙 ${t.symbol} | ${t.amount.toFixed(4)}`, screenRouteCb("SELL_TOKEN_OVERVIEW", "OPEN", { mint: t.mint }))]);
  }
  rows.push([actionButton("⬅️ Back", screenRouteCb("HOME_DASHBOARD")), actionButton("🔄 Refresh", screenRouteCb("SELL_SELECT_TOKEN", "REFRESH"))]);
  return buildKeyboard(rows) as InlineKeyboardMarkup;
};

export const renderSellSelectToken = async (
  bot: TelegramBot,
  chatId: number,
  messageId: number,
  username: string
) => {
  const user = await UserService.findOne({ username });
  const wallet = user?.wallet_address ?? "";
    if (!wallet) {
    await bot.editMessageText("👛 *No wallet selected.*\n\nGo to *Wallets* and select a wallet first.", {
      chat_id: chatId,
      message_id: messageId,
      parse_mode: "Markdown",
      reply_markup: buildKeyboard([[actionButton("⬅️ Back", screenRouteCb("HOME_DASHBOARD"))]]),
    });
    return;
  }

  const accounts = await TokenService.getTokenAccounts(wallet);
  const tokens = accounts
    .filter((a: any) => a.symbol && a.symbol !== "SOL" && Number(a.amount) > 0.000005)
    .map((a: any) => ({ mint: a.mint, symbol: a.symbol, amount: Number(a.amount) }))
    .sort((a: any, b: any) => b.amount - a.amount);

  const textLines = ["*🔴 Sell*", "", "Select a token to sell:"];
  const keyboard = renderSellSelectTokenKeyboard(tokens);

  await UiStateService.set(username, {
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

const renderSellTokenOverviewKeyboard = async (
  username: string,
  mint: string,
  selectedPercent?: number
) => {
  const slippage = await UserTradeSettingService.getSlippage(username);
  const st = await UiStateService.get(username);
  const shield = Boolean(st?.context?.shield);

  const percent = selectedPercent ?? (Number(st?.context?.selectedPercent) || 50);

  const rows: any[] = [];
  rows.push([
    actionButton("25%", screenRouteCb("SELL_TOKEN_OVERVIEW", "SET_PERCENT", { mint, percent: 25 })),
    actionButton("50%", screenRouteCb("SELL_TOKEN_OVERVIEW", "SET_PERCENT", { mint, percent: 50 })),
    actionButton("75%", screenRouteCb("SELL_TOKEN_OVERVIEW", "SET_PERCENT", { mint, percent: 75 })),
    actionButton("100%", screenRouteCb("SELL_TOKEN_OVERVIEW", "SET_PERCENT", { mint, percent: 100 })),
  ]);
  rows.push([actionButton("✏️ Custom %", screenRouteCb("SELL_TOKEN_OVERVIEW", "CUSTOM_PERCENT", { mint }))]);
  rows.push([actionButton(`⚙ Slippage: ${slippage.slippage}%`, screenRouteCb("SELL_TOKEN_OVERVIEW", "TOGGLE_SLIPPAGE", { mint })), actionButton(`${shield ? "🛡 Shield: ON" : "🛡 Shield: OFF"}`, screenRouteCb("SELL_TOKEN_OVERVIEW", "TOGGLE_SHIELD", { mint }))]);
  rows.push([actionButton(`🔴 Sell Now (${percent}%)`, screenRouteCb("SELL_CONFIRM", "OPEN", { mint }))]);
  rows.push([actionButton("⬅️ Back", screenRouteCb("SELL_SELECT_TOKEN")), actionButton("🔄 Refresh", screenRouteCb("SELL_TOKEN_OVERVIEW", "REFRESH", { mint }))]);

  return buildKeyboard(rows) as InlineKeyboardMarkup;
};

export const renderSellTokenOverview = async (
  bot: TelegramBot,
  chatId: number,
  messageId: number,
  username: string,
  mint: string
) => {
  const user = await UserService.findOne({ username });
  const wallet = user?.wallet_address ?? "";

  // fetch balances + prices
  const overview = await TokenService.getTokenOverview(mint);
  const symbol = overview.symbol ?? overview.name ?? "TOKEN";
  const price = Number(overview.price ?? 0);

  let tokenBal = 0;
  try {
    tokenBal = await TokenService.getSPLBalance(mint, wallet, false, false);
  } catch {
    tokenBal = 0;
  }
  const usdValue = tokenBal * price;

  // best-effort PnL using position record (initial sol_amount)
  let pnlUsd: number | null = null;
  let roiPct: number | null = null;
  try {
    const pos = await PositionService.findLastOne({ wallet_address: wallet, mint });
    if (pos && Number(pos.sol_amount) > 0) {
      const solPrice = await TokenService.getSOLPrice();
      const initialUsd = Number(pos.sol_amount) * Number(solPrice);
      pnlUsd = usdValue - initialUsd;
      roiPct = initialUsd > 0 ? (pnlUsd / initialUsd) * 100 : null;
    }
  } catch {
    pnlUsd = null;
    roiPct = null;
  }

  // store msglog for sellHandler (mint + balances)
  let solBal = 0;
  try {
    if (wallet) {
      const lamports = await connection.getBalance(new PublicKey(wallet));
      solBal = fromWeiToValue(lamports, 9);
    }
  } catch {
    solBal = 0;
  }

  await MsgLogService.upsertByUsernameMsgId(username, messageId, {
    mint,
    wallet_address: wallet,
    chat_id: chatId,
    spl_amount: tokenBal,
    sol_amount: solBal,
  });

  const st = await UiStateService.get(username);
  const selectedPercent = Number(st?.context?.selectedPercent) || 50;

  await UiStateService.set(username, {
    screen_id: "SELL_TOKEN_OVERVIEW",
    chat_id: chatId,
    message_id: messageId,
    context: { ...(st?.context || {}), mint, selectedPercent },
  });

  const emoji = pnlUsd === null ? "⚪" : pnlEmoji(pnlUsd);
  const pnlText = pnlUsd === null ? "—" : `${emoji} $${formatPrice(pnlUsd)}`;
  const roiText = roiPct === null ? "—" : `${roiPct.toFixed(2)}%`;

  const text = [
    "*🔴 Sell*",
    "",
    `🪙 Token: *${symbol}*`,
    `📦 Balance: *${tokenBal.toFixed(6)}*`,
    `💰 Value: *$${formatPrice(usdValue)}*`,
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

export const renderSellConfirm = async (
  bot: TelegramBot,
  chatId: number,
  messageId: number,
  username: string,
  mint: string
) => {
  const st = await UiStateService.get(username);
  const percent = Number(st?.context?.selectedPercent) || 50;
  
  const user = await UserService.findOne({ username });
  const wallet = user?.wallet_address ?? "";

  // Get token position for PnL
  let position: any = null;
  let tokenBal = 0;
  try {
    position = await PositionService.findLastOne({ wallet_address: wallet, mint });
    tokenBal = await TokenService.getSPLBalance(mint, wallet, false, false);
  } catch {}

  const overview = await TokenService.getTokenOverview(mint);
  const symbol = overview?.symbol ?? "TOKEN";
  const price = Number(overview?.price ?? 0);
  const sellAmount = tokenBal * (percent / 100);
  const sellValue = sellAmount * price;

  // Calculate fees
  const slippage = await UserTradeSettingService.getSlippage(username);
  const gas = await UserTradeSettingService.getGas(username);
  const gasFee = UserTradeSettingService.getGasValue(gas);

  // Calculate realized PnL
  let realizedPnL = 0;
  try {
    if (position && Number(position.sol_amount) > 0) {
      const initCostUSD = Number(position.sol_amount) * (await TokenService.getSOLPrice());
      const avgEntry = initCostUSD > 0 && Number(position.amount) > 0 ? initCostUSD / Number(position.amount) : 0;
      realizedPnL = (price - avgEntry) * sellAmount;
    }
  } catch {}

  const solReceived = sellValue - gasFee;
  const solPrice = await TokenService.getSOLPrice();
  const pnlEmoji = realizedPnL >= 0 ? '✅' : '❌';

  const text = [
    "*🔴 Sell — Confirm*",
    separatorLine(),
    "",
    `🪙 *${symbol}*`,
    `📊 Selling: *${sellAmount.toFixed(4)}* (${percent}% of ${tokenBal.toFixed(4)})`,
    `💵 Price: $${formatPrice(price)}`,
    "",
    `💸 *Receipt Breakdown*`,
    `• Gross: *${(sellValue/solPrice).toFixed(4)} SOL* (~$${sellValue.toFixed(2)})`,
    `• Fees: *${gasFee.toFixed(4)} SOL*`,
    `• Net: *${solReceived.toFixed(4)} SOL*`,
    "",
    `${pnlEmoji} *Realized PnL: $${realizedPnL.toFixed(2)}*`,
    `🔄 Slippage: ${slippage.slippage}%`,
  ].join("\n");

  const rows = [
    [actionButton("✅ Confirm Sell", screenRouteCb("SELL_CONFIRM", "CONFIRM", { mint })), actionButton("❌ Cancel", screenRouteCb("SELL_TOKEN_OVERVIEW", "OPEN", { mint }))],
    [actionButton("⬅️ Back", screenRouteCb("SELL_TOKEN_OVERVIEW", "OPEN", { mint })), actionButton("🔄 Refresh", screenRouteCb("SELL_CONFIRM", "REFRESH", { mint }))],
  ];

  await bot.editMessageText(text, {
    chat_id: chatId,
    message_id: messageId,
    parse_mode: "Markdown",
    reply_markup: buildKeyboard(rows),
  });
};

export const handleSellCallbacks = async (
  bot: TelegramBot,
  callbackMessage: TelegramBot.Message,
  data: { screen_id: ScreenId; action?: string; [k: string]: any }
) => {
  const chatId = callbackMessage.chat.id;
  const messageId = callbackMessage.message_id;
  const username = callbackMessage.chat.username;
  if (!username) return;

  const action = data.action ?? "OPEN";
  const mint = data.mint as string | undefined;

  if (data.screen_id === "SELL_SELECT_TOKEN") {
    await renderSellSelectToken(bot, chatId, messageId, username);
    return;
  }

  if (data.screen_id === "SELL_TOKEN_OVERVIEW") {
    if (!mint) {
      await renderSellSelectToken(bot, chatId, messageId, username);
      return;
    }

    if (action === "SET_PERCENT") {
      const pct = safePct(Number(data.percent));
      const st = await UiStateService.get(username);
      await UiStateService.set(username, {
        screen_id: "SELL_TOKEN_OVERVIEW",
        chat_id: chatId,
        message_id: messageId,
        context: { ...(st?.context || {}), mint, selectedPercent: pct },
      });
      await renderSellTokenOverview(bot, chatId, messageId, username, mint);
      return;
    }

    if (action === "CUSTOM_PERCENT") {
      const st = await UiStateService.get(username);
      await UiStateService.set(username, {
        screen_id: "SELL_TOKEN_OVERVIEW",
        chat_id: chatId,
        message_id: messageId,
        context: { ...(st?.context || {}), mint, awaiting_custom_percent: true },
      });

      await bot.editMessageText(
        "*✏️ Custom Sell %*\n\nSend a number between *1* and *100* in chat.",
        {
          chat_id: chatId,
          message_id: messageId,
          parse_mode: "Markdown",
          reply_markup: buildKeyboard([[actionButton("⬅️ Back", screenRouteCb("SELL_TOKEN_OVERVIEW", "OPEN", { mint })), actionButton("🔄 Refresh", screenRouteCb("SELL_TOKEN_OVERVIEW", "REFRESH", { mint }))]]),
        }
      );
      return;
    }

    if (action === "TOGGLE_SLIPPAGE") {
      const cur = await UserTradeSettingService.getSlippage(username);
      const next = SLIPPAGE_PRESETS[(SLIPPAGE_PRESETS.indexOf(cur.slippage) + 1) % SLIPPAGE_PRESETS.length] || 15;
      await UserTradeSettingService.setSlippage(username, { slippage: next, slippagebps: next * 100 });
      await renderSellTokenOverview(bot, chatId, messageId, username, mint);
      return;
    }

    if (action === "TOGGLE_SHIELD") {
      const st = await UiStateService.get(username);
      const enabled = Boolean(st?.context?.shield);
      await UiStateService.set(username, {
        screen_id: "SELL_TOKEN_OVERVIEW",
        chat_id: chatId,
        message_id: messageId,
        context: { ...(st?.context || {}), mint, shield: !enabled },
      });
      await renderSellTokenOverview(bot, chatId, messageId, username, mint);
      return;
    }

    // OPEN / REFRESH
    await renderSellTokenOverview(bot, chatId, messageId, username, mint);
    return;
  }

  if (data.screen_id === "SELL_CONFIRM") {
    if (!mint) {
      await renderSellSelectToken(bot, chatId, messageId, username);
      return;
    }
    if (action === "CONFIRM") {
      const st = await UiStateService.get(username);
      const percent = Number(st?.context?.selectedPercent) || 50;
      // Use existing sellHandler; msglog is keyed by messageId
      await sellHandler(bot, callbackMessage, percent, messageId);
      return;
    }
    // OPEN
    await renderSellConfirm(bot, chatId, messageId, username, mint);
    return;
  }
};

export const handleSellPercentInput = async (bot: TelegramBot, msg: TelegramBot.Message): Promise<boolean> => {
  const username = msg.chat.username;
  if (!username) return false;

  const st = await UiStateService.get(username);
  if (!st) return false;

  // Only handle when we're waiting for custom percent in SELL flow
  if (st.screen_id !== "SELL_TOKEN_OVERVIEW" || !st.context?.awaiting_custom_percent) return false;

  const chatId = st.chat_id;
  const messageId = st.message_id;
  const mint = st.context.mint as string | undefined;
  if (!mint) return false;

  const text = msg.text?.trim() ?? "";
  const num = Number(text);
  if (!Number.isFinite(num) || num <= 0 || num > 100) {
    await bot.sendMessage(msg.chat.id, "❌ Please send a number between 1 and 100.", { parse_mode: "Markdown" });
    return true;
  }

  const pct = safePct(num);
  await UiStateService.set(username, {
    screen_id: "SELL_TOKEN_OVERVIEW",
    chat_id: chatId,
    message_id: messageId,
    context: { ...(st.context || {}), awaiting_custom_percent: false, selectedPercent: pct },
  });

  // Re-render overview with chosen percent
  await renderSellTokenOverview(bot, chatId, messageId, username, mint);
  return true;
};

/**
 * Display sell success message with realized PnL
 * Called after a successful sell transaction is confirmed and recorded
 */
export const renderSellSuccess = async (
  bot: TelegramBot,
  chatId: number,
  username: string,
  tradeData: any
) => {
  const mint = tradeData.mint;
  const spl_amount = Number(tradeData.spl_amount || 0);
  const sol_amount = Number(tradeData.sol_amount || 0);
  const signature = tradeData.signature || "";

  const overview = await TokenService.getTokenOverview(mint);
  const symbol = overview?.symbol ?? "TOKEN";

  // Get realized PnL from position history
  let realizedPnL = 0;
  try {
    const trades: any[] = await (await import("../models/trade.model")).default
      .find({ username, mint, trade_type: 2 })
      .sort({ creation_time: -1 })
      .limit(1)
      .lean();
    if (trades.length > 0) {
      const lastSell = trades[0];
      // Calculate from position after sell
      const allTrades: any[] = await (await import("../models/trade.model")).default
        .find({ username, mint })
        .sort({ creation_time: 1 })
        .lean();
      let costBasis = 0;
      for (const t of allTrades) {
        if (t.trade_type === 1 && Number(t.spl_amount) > 0) {
          costBasis += Number(t.sol_amount || 0) * Number(t.sol_price || 1);
        } else if (t.trade_type === 2 && Number(t.spl_amount) > 0) {
          const avgCost = costBasis > 0 ? costBasis / Number(t.spl_amount) : 0;
          realizedPnL += Number(t.sol_amount || 0) * Number(t.sol_price || 1) - avgCost * Number(t.spl_amount);
          costBasis -= avgCost * Number(t.spl_amount);
          break;
        }
      }
    }
  } catch (e) {}

  const pnlEmoji = realizedPnL >= 0 ? '✅' : '❌';

  const text = [
    "✅ *Sell Successful!*",
    separatorLine(),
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
    [actionButton("📊 Positions", screenRouteCb("POSITIONS")), actionButton("📜 History", screenRouteCb("HOME_DASHBOARD"))],
    [actionButton("🟢 Buy", screenRouteCb("BUY_ENTER_TOKEN")), actionButton("🏠 Home", screenRouteCb("HOME_DASHBOARD"))],
  ];

  const sentMsg = await bot.sendMessage(chatId, text, {
    parse_mode: "Markdown",
    reply_markup: buildKeyboard(rows),
  });

  return sentMsg;
};

