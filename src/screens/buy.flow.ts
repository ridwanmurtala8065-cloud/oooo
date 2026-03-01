import TelegramBot, { InlineKeyboardMarkup } from "node-telegram-bot-api";
import { PublicKey } from "@solana/web3.js";

import { ScreenId, screenRouteCb } from "./home.dashboard";
import { buildKeyboard, actionButton, separatorLine } from "./ui.helpers";
import { UiStateService } from "../services/ui.state.service";
import { UserService } from "../services/user.service";
import { connection } from "../config";
import { fromWeiToValue, formatKMB, formatPrice, isValidWalletAddress } from "../utils";
import { TokenService } from "../services/token.metadata";
import { GasFeeEnum, UserTradeSettingService } from "../services/user.trade.setting.service";
import { MsgLogService } from "../services/msglog.service";
import { buyCustomAmountScreenHandler, buyHandler } from "./trade.screen";
import { PositionPnlService } from "../services/position.pnl.service";
import { UserUiPrefService } from "../services/user.ui.pref.service";

const BUY_AMOUNT_PRESETS = [0.5, 1, 3, 5, 10];
const SLIPPAGE_PRESETS = [10, 15, 20, 25, 35];

const gasToModeLabel = (gas: GasFeeEnum) => {
  switch (gas) {
    case GasFeeEnum.LOW:
      return "Fast";
    case GasFeeEnum.MEDIUM:
      return "Turbo";
    case GasFeeEnum.HIGH:
      return "Ultra";
    case GasFeeEnum.CUSTOM:
      return "Custom";
    default:
      return "Fast";
  }
};

export const renderBuyEnterToken = async (
  bot: TelegramBot,
  chatId: number,
  messageId: number,
  username: string | undefined
) => {
  const uid = username || String(chatId);
  await UiStateService.set(uid, {
    screen_id: "BUY_ENTER_TOKEN",
    chat_id: chatId,
    message_id: messageId,
    context: { awaiting_token: true },
  });

  const text = [
    "*🟢 Buy*",
    separatorLine(),
    "",
    "Paste token address (mint) or symbol:",
    "",
    "_Tip: paste a Solana mint like `So111...`_",
  ].join("\n");

  const keyboard = buildKeyboard([[actionButton("⬅️ Back", screenRouteCb("HOME_DASHBOARD")), actionButton("🔄 Refresh", screenRouteCb("BUY_ENTER_TOKEN", "REFRESH"))]]);

  await bot.editMessageText(text, {
    chat_id: chatId,
    message_id: messageId,
    parse_mode: "Markdown",
    reply_markup: keyboard,
  });
};

const buildBuyOverviewKeyboard = async (username: string | undefined, mint: string, selectedAmount?: number) => {
  const uid = username || "";
  const sl = await UserTradeSettingService.getSlippage(uid);
  const gas = await UserTradeSettingService.getGas(uid);
  const modeLabel = gasToModeLabel(gas.gas);

  const amountRows: any[] = [
    [
      actionButton("0.1", screenRouteCb("BUY_TOKEN_OVERVIEW", "SET_AMOUNT", { mint, amount: 0.1 })),
      actionButton("0.2", screenRouteCb("BUY_TOKEN_OVERVIEW", "SET_AMOUNT", { mint, amount: 0.2 })),
      actionButton("0.5", screenRouteCb("BUY_TOKEN_OVERVIEW", "SET_AMOUNT", { mint, amount: 0.5 }))
    ],
    [
      actionButton("1", screenRouteCb("BUY_TOKEN_OVERVIEW", "SET_AMOUNT", { mint, amount: 1 })),
      actionButton("2", screenRouteCb("BUY_TOKEN_OVERVIEW", "SET_AMOUNT", { mint, amount: 2 })),
      actionButton("✏️ Custom", screenRouteCb("BUY_TOKEN_OVERVIEW", "CUSTOM_AMOUNT", { mint }))
    ],
  ];

  const buyNowBtn = selectedAmount
    ? actionButton("🟢 Buy Now", screenRouteCb("BUY_CONFIRM", "OPEN", { mint, amount: selectedAmount }))
    : actionButton("🟢 Buy Now", screenRouteCb("BUY_ENTER_TOKEN", "OPEN", { mint }));

  const rows: any[] = [];
  rows.push(...amountRows);
  rows.push([actionButton(`⚙ Slippage: ${sl.slippage}%`, screenRouteCb("BUY_TOKEN_OVERVIEW", "TOGGLE_SLIPPAGE", { mint }))]);
  rows.push([actionButton(`⚡ Mode: ${modeLabel}`, screenRouteCb("BUY_TOKEN_OVERVIEW", "TOGGLE_MODE", { mint })), actionButton("🛡 Shield", screenRouteCb("BUY_TOKEN_OVERVIEW", "TOGGLE_SHIELD", { mint }))]);
  rows.push([buyNowBtn]);
  rows.push([actionButton("⬅️ Back", screenRouteCb("BUY_ENTER_TOKEN")), actionButton("🔄 Refresh", screenRouteCb("BUY_TOKEN_OVERVIEW", "REFRESH", { mint }))]);

  return buildKeyboard(rows);
};

export const renderBuyTokenOverview = async (
  bot: TelegramBot,
  chatId: number,
  messageId: number,
  username: string | undefined,
  mint: string,
  selectedAmount?: number
) => {
  const uid = username || String(chatId);
  const user = await UserService.findOne({ username });
  const wallet = user?.wallet_address ?? "";

  // Basic token overview
  const overview = await TokenService.getTokenOverview(mint);
  if (!overview) {
    const text = ["*🟢 Buy*", separatorLine(), "", "❌ Token not found or unsupported.", "", "Paste a valid Solana mint address."].join("\n");
    await bot.editMessageText(text, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: buildKeyboard([[actionButton("⬅️ Back", screenRouteCb("BUY_ENTER_TOKEN")), actionButton("🔄 Refresh", screenRouteCb("BUY_ENTER_TOKEN", "REFRESH"))]]) });
    return;
  }

  // Save state
  await UiStateService.set(uid, {
    screen_id: "BUY_TOKEN_OVERVIEW" as ScreenId,
    chat_id: chatId,
    message_id: messageId,
    context: { mint, selectedAmount },
  });

  // Update msglog
  let solBal = 0;
  try {
    if (wallet) {
      const lamports = await connection.getBalance(new PublicKey(wallet));
      solBal = fromWeiToValue(lamports, 9);
    }
  } catch {}
  await MsgLogService.upsertByUsernameMsgId(uid, messageId, { mint, wallet_address: wallet, chat_id: chatId, sol_amount: solBal });

  const symbol = overview.symbol ?? overview.name ?? "TOKEN";
  const price = overview.price ?? 0;
  const liq = (overview as any).liquidity ?? (overview as any).liquidityUsd ?? 0;
  const mcap = (overview as any).mc ?? (overview as any).market_cap ?? (overview as any).marketCap ?? 0;

  let pnlSummary: any = null;
  try {
    pnlSummary = await PositionPnlService.getPortfolioSummary(uid);
  } catch (e) {}

  let tokenPosition: any = null;
  try {
    tokenPosition = await PositionPnlService.getPosition(uid, mint);
  } catch (e) {}

  const baseText = [
    "*🟢 Buy*",
    "",
    `🪙 Token: *${symbol}*`,
    `💵 Price: *$${formatPrice(Number(price))}*`,
    `💧 Liquidity: *$${formatKMB(Number(liq))}*`,
    `📊 Market Cap: *$${formatKMB(Number(mcap))}*`,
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
    text += `\n💼 *${symbol}*: ${tokenPosition.qty.toFixed(4)} ${posEmoji} $${Number(tokenPosition.unrealized_pnl_usd||0).toFixed(2)}`;
  }

  const keyboard = await buildBuyOverviewKeyboard(username, mint, selectedAmount);

  await bot.editMessageText(text, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", disable_web_page_preview: true, reply_markup: keyboard });
};

export const handleBuyTokenInput = async (bot: TelegramBot, msg: TelegramBot.Message) => {
  const username = msg.chat.username || String(msg.chat.id);
  const chatId = msg.chat.id;

  const state = await UiStateService.get(username);
  if (!state || state.screen_id !== "BUY_ENTER_TOKEN" || !state.context?.awaiting_token) return false;

  const input = (msg.text || "").trim();
  const stateMessageId = state.message_id;

  if (!input) return true;

  // Check if it's a valid wallet address (mint) or try to search by symbol
  let mint = input;
  if (!isValidWalletAddress(input)) {
    // Try to find token by symbol if not a valid address
    try {
      const tokenBySymbol = await TokenService.getTokenBySymbol(input.toUpperCase());
      if (tokenBySymbol && tokenBySymbol.address) {
        mint = tokenBySymbol.address;
      } else {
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
          reply_markup: buildKeyboard([[actionButton("⬅️ Back", screenRouteCb("HOME_DASHBOARD")), actionButton("🔄 Refresh", screenRouteCb("BUY_ENTER_TOKEN", "REFRESH"))]]),
        });
        return true;
      }
    } catch {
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
        reply_markup: buildKeyboard([[actionButton("⬅️ Back", screenRouteCb("HOME_DASHBOARD")), actionButton("🔄 Refresh", screenRouteCb("BUY_ENTER_TOKEN", "REFRESH"))]]),
      });
      return true;
    }
  }

  await renderBuyTokenOverview(bot, chatId, stateMessageId, username, mint);
  return true;
};

export const renderBuyConfirm = async (
  bot: TelegramBot,
  chatId: number,
  messageId: number,
  username: string,
  mint: string,
  amount: number
) => {
  await UiStateService.set(username, {
    screen_id: "BUY_CONFIRM" as ScreenId,
    chat_id: chatId,
    message_id: messageId,
    context: { mint, amount },
  });

  const user = await UserService.findOne({ username });
  const wallet = user?.wallet_address ?? "";
  let solBal = 0;
  try {
    if (wallet) {
      const lamports = await connection.getBalance(new PublicKey(wallet));
      solBal = fromWeiToValue(lamports, 9);
    }
  } catch {}

  // Get buy settings
  const slippage = await UserTradeSettingService.getSlippage(username);
  const gas = await UserTradeSettingService.getGas(username);
  const modeLabel = gasToModeLabel(gas.gas);
  const gasFee = UserTradeSettingService.getGasValue(gas);

  // Get token info
  const overview = await TokenService.getTokenOverview(mint);
  const symbol = overview?.symbol ?? "TOKEN";
  const price = overview?.price ?? 0;

  // Estimate tokens to receive
  const solPrice = await TokenService.getSOLPrice();
  const tokenPrice = price;
  const estimatedTokens = tokenPrice > 0 ? amount / tokenPrice : 0;
  const totalCost = amount + gasFee;
  const insufficientBalance = totalCost > solBal;

  const text = [
    "*🟢 Buy — Confirm*",
    separatorLine(),
    "",
    `🪙 *${symbol}*`,
    `💵 Token Price: $${formatPrice(tokenPrice)}`,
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
      ? [actionButton("❌ Insufficient", "dummy_button"), actionButton("Cancel", screenRouteCb("BUY_TOKEN_OVERVIEW", "OPEN", { mint }))]
      : [actionButton("✅ Confirm", screenRouteCb("BUY_CONFIRM", "CONFIRM", { mint, amount })), actionButton("❌ Cancel", screenRouteCb("BUY_TOKEN_OVERVIEW", "OPEN", { mint }))],
    [actionButton("⬅️ Back", screenRouteCb("BUY_TOKEN_OVERVIEW", "OPEN", { mint })), actionButton("🔄 Refresh", screenRouteCb("BUY_CONFIRM", "REFRESH", { mint, amount }))],
  ];

  await bot.editMessageText(text, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: buildKeyboard(rows) });

  // Ensure msglog exists
  await MsgLogService.upsertByUsernameMsgId(username, messageId, { mint, wallet_address: wallet, chat_id: chatId, sol_amount: solBal });
};

export const handleBuyCallbacks = async (
  bot: TelegramBot,
  callbackMessage: TelegramBot.Message,
  data: any
) => {
  const chatId = callbackMessage.chat.id;
  const messageId = callbackMessage.message_id;
  const username = callbackMessage.chat.username || String(chatId);

  const action = data.action || "OPEN";

  if (data.screen_id === "BUY_ENTER_TOKEN") {
    await renderBuyEnterToken(bot, chatId, messageId, username);
    return;
  }

  if (data.screen_id === "BUY_TOKEN_OVERVIEW") {
    const mint = data.mint || (await UiStateService.get(username))?.context?.mint;
    if (!mint) {
      await renderBuyEnterToken(bot, chatId, messageId, username);
      return;
    }

    if (action === "SET_AMOUNT") {
      const amount = Number(data.amount);
      await renderBuyTokenOverview(bot, chatId, messageId, username, mint, amount);
      return;
    }

    if (action === "CUSTOM_AMOUNT") {
      // Reuse existing flow (force-reply) to keep business logic intact.
      await buyCustomAmountScreenHandler(bot, callbackMessage);
      return;
    }

    if (action === "TOGGLE_SLIPPAGE") {
      const cur = await UserTradeSettingService.getSlippage(username);
      const next = SLIPPAGE_PRESETS[(SLIPPAGE_PRESETS.indexOf(cur.slippage) + 1) % SLIPPAGE_PRESETS.length] || 20;
      await UserTradeSettingService.setSlippage(username, { slippage: next, slippagebps: next * 100 });
      const st = await UiStateService.get(username);
      const selectedAmount = st?.context?.selectedAmount;
      await renderBuyTokenOverview(bot, chatId, messageId, username, mint, selectedAmount);
      return;
    }

    if (action === "TOGGLE_MODE") {
      const cur = await UserTradeSettingService.getGas(username);
      const next = UserTradeSettingService.getNextGasFeeOption(cur.gas);
      await UserTradeSettingService.setGas(username, { gas: next, value: cur.value });
      const st = await UiStateService.get(username);
      const selectedAmount = st?.context?.selectedAmount;
      await renderBuyTokenOverview(bot, chatId, messageId, username, mint, selectedAmount);
      return;
    }

    // Shield toggle is UI-only for now (real MEV routing can be wired later)
    if (action === "TOGGLE_SHIELD") {
      const st = await UiStateService.get(username);
      const enabled = Boolean(st?.context?.shield);
      await UiStateService.set(username, {
        screen_id: "BUY_TOKEN_OVERVIEW",
        chat_id: chatId,
        message_id: messageId,
        context: { ...(st?.context || {}), mint, shield: !enabled },
      });
      const selectedAmount = st?.context?.selectedAmount;
      await renderBuyTokenOverview(bot, chatId, messageId, username, mint, selectedAmount);
      return;
    }

    // OPEN/REFRESH
    const st = await UiStateService.get(username);
    const selectedAmount = st?.context?.selectedAmount;
    await renderBuyTokenOverview(bot, chatId, messageId, username, mint, selectedAmount);
    return;
  }

  if (data.screen_id === "BUY_CONFIRM") {
    const mint = data.mint;
    const amount = Number(data.amount);
    if (!mint || !amount) {
      await renderBuyEnterToken(bot, chatId, messageId, username);
      return;
    }
    if (action === "CONFIRM") {
      // Execute using existing buyHandler for correctness
      await buyHandler(bot, callbackMessage, amount);
      return;
    }
    await renderBuyConfirm(bot, chatId, messageId, username, mint, amount);
    return;
  }
};

/**
 * Display buy success message with trade details
 * Called after a successful buy transaction is confirmed and recorded
 */
export const renderBuySuccess = async (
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

  // Get updated position to show new avg entry
  let position: any = null;
  try {
    position = await PositionPnlService.getPosition(username, mint);
  } catch (e) {}

  const text = [
    "✅ *Buy Successful!*",
    separatorLine(),
    "",
    `🪙 *${symbol}*`,
    `📊 Received: *${spl_amount.toFixed(4)}*`,
    `💵 Paid: *${sol_amount.toFixed(4)} SOL*`,
    position ? `📈 Avg Entry: *$${position.avg_entry_usd.toFixed(4)}*` : "",
    "",
    `txHash: \`${signature.slice(0, 20)}...\``,
  ].filter((l) => l !== "").join("\n");

  const rows = [
    [actionButton("📊 Positions", screenRouteCb("POSITIONS")), actionButton("📜 History", screenRouteCb("HOME_DASHBOARD"))],
    [actionButton("🔴 Sell", screenRouteCb("SELL_SELECT_TOKEN")), actionButton("🏠 Home", screenRouteCb("HOME_DASHBOARD"))],
  ];

  const sentMsg = await bot.sendMessage(chatId, text, {
    parse_mode: "Markdown",
    reply_markup: buildKeyboard(rows),
  });

  return sentMsg;
};

