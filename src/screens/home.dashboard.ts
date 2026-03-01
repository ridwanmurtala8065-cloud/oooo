import TelegramBot, { InlineKeyboardMarkup } from "node-telegram-bot-api";
  import { buildKeyboard, actionButton } from "./ui.helpers";
  import { PublicKey } from "@solana/web3.js";
  import { UserService } from "../services/user.service";
  import { connection } from "../config";
  import { fromWeiToValue } from "../utils";

  export type ScreenId =
    | "HOME_DASHBOARD"
    | "BUY_ENTER_TOKEN"
    | "BUY_TOKEN_OVERVIEW"
    | "BUY_CONFIRM"
    | "SELL_SELECT_TOKEN"
    | "SELL_TOKEN_OVERVIEW"
    | "SELL_CONFIRM"
    | "POSITIONS"
    | "POSITION_DETAIL"
    | "WATCHLIST"
    | "LIMIT_ORDERS"
    | "DCA_ORDERS"
    | "COPY_TRADE"
    | "SNIPER"
    | "SETTINGS"
    | "WALLETS"
    | "WITHDRAW"
    | "REFERRAL"
    | "LEADERBOARD"
    | "HELP";

  export const SCREEN_ROUTE_COMMAND = "screen_route";

  export const screenRouteCb = (screen_id: ScreenId, action: string = "OPEN", extra: any = {}) => {
    const obj = { command: SCREEN_ROUTE_COMMAND, screen_id, action, ...extra } as any;
    const s = JSON.stringify(obj);
    try {
      if (Buffer.byteLength(s, "utf8") <= 64) return s;
    } catch (e) {}

    const parts: string[] = ["scr", String(screen_id), String(action)];
    Object.keys(extra || {}).forEach((k) => {
      const v = extra[k];
      parts.push(k + "=" + String(v));
    });
    return parts.join(":");
  };

  export const getHomeDashboardText = async (chatId: number) => {
    const user = await UserService.findOne({ chat_id: String(chatId) });
    const wallet = user?.wallet_address ?? "";
    const username = user?.username ?? "";
    let sol = 0;
    try {
      if (wallet) {
        const lamports = await connection.getBalance(new PublicKey(wallet));
        sol = fromWeiToValue(lamports, 9);
      }
    } catch (e) {}

    let botUsername = process.env.BOT_USERNAME || "CoinHunterAIBot";
    const refCode = username || "user";
    const referralLink = "https://t.me/" + botUsername + "?start=" + refCode;

    const explorerLink = wallet ? `<a href="https://solscan.io/address/${wallet}">🅴 Explorer</a>` : "🅴";
    const supportLink = `<a href="https://t.me/CoinHunterAIBot">📞 Support</a>`;
    const xLink = `<a href="https://x.com/CoinHunterAIBot">𝕏</a>`;

    const lines = [
      `Solana · ${explorerLink}`,
      `Wallet: <code>${wallet}</code>`,
      "Balance: " + sol.toFixed(4) + " SOL ($0.00)",
      "—",
      "Click on the Refresh button to update your current balance.",
      "",
      `${supportLink} | ${xLink}`,
      "",
      "",
      "Your Referral Link",
      "`" + referralLink + "`"
    ];
    
    return lines.join("\n");
  };

  export const getHelpText = (): string => {
    const lines = [
      "❓ *Help & Commands*",
      "",
      "Below is a quick guide to the buttons and commands available in the bot:",
      "",
      "*🔧 Tools / Trading*",
      "• 🟢 *Buy* – purchase a token using Jupiter swap routes.",
      "• 🔴 *Sell* – sell tokens from your wallet or positions.",
      "• 📊 *Positions* – view open positions and PnL.",
      "• 👀 *Watchlist* – manage tokens you are tracking.",
      "• 📈 *Limits* – set limit orders for automatic execution.",
      "• 🔄 *DCA* – schedule dollar-cost averaging orders.",
      "• 🤖 *Copy Trade* – mirror trades from other users.",
      "• 🎯 *Sniper* – automatic buy when target conditions met.",
      "",
      "*⚙️ Account / Settings*",
      "• 💸 *Withdraw* – transfer SOL out of your reserve.",
      "• 👛 *Wallets* – add or remove deposit addresses.",
      "• ⚙️ *Settings* – adjust preferences, gas/jito fees, custom amounts.",
      "• 🏆 *Leaderboard* – (admin) view top traders by volume.",
      "• 👥 *Referral* – manage your referral code and rewards.",
      "• ❓ *Help* – this screen (or send /help).",
      "",
      "*Other Commands*",
      "• /history [mint] – show trade history, optional token mint.",
      "• /help – display this help message.",
      "",
      "Tap a button or type a command to proceed. If you need support,",
      "contact the bot administrator or your trading team."
    ];
    return lines.join("\n");
  };

  export const homeDashboardKeyboard = (): InlineKeyboardMarkup => {
    return buildKeyboard([
      [actionButton("🟢 Buy", "scr_buy"), actionButton("🔴 Sell", "scr_sell")],
      [actionButton("📊 Positions", "scr_pos"), actionButton("� Withdraw", "scr_withdraw")],
      [actionButton("👀 Watchlist", "scr_watch"), actionButton("📈 Limits", "scr_limit")],
      [actionButton("🔄 DCA", "scr_dca"), actionButton("🤖 Copy", "scr_copy")],
      [actionButton("🎯 Sniper", "scr_sniper"), actionButton("👛 Wallets", "scr_wallets")],
      [actionButton("⚙️ Settings", "scr_settings"), actionButton("👥 Referral", "scr_referral")],
      [actionButton("🏆 Leaderboard", "scr_leaderboard"), actionButton("❓ Help", "scr_help")],
      [actionButton("🔄 Refresh", "refresh")]
    ]);
  };

  export const renderHomeDashboard = async (
    bot: TelegramBot,
    chatId: number,
    messageId?: number
  ) => {
    const text = await getHomeDashboardText(chatId);
    const opts: any = {
      parse_mode: "HTML",
      reply_markup: homeDashboardKeyboard(),
      disable_web_page_preview: true,
    };

    if (messageId) {
      await bot.editMessageText(text, { chat_id: chatId, message_id: messageId, ...opts });
      return;
    }
    await bot.sendMessage(chatId, text, opts);
  };

  export const screenRouterHandler = async (
    bot: TelegramBot,
    callbackMessage: TelegramBot.Message,
    data: { screen_id: ScreenId; action?: string; [k: string]: any }
  ) => {
    const chatId = callbackMessage.chat.id;
    const messageId = callbackMessage.message_id;
    const username = callbackMessage.chat.username || "";

    if (data.screen_id === "BUY_ENTER_TOKEN" || data.screen_id === "BUY_TOKEN_OVERVIEW" || data.screen_id === "BUY_CONFIRM") {
      const { handleBuyCallbacks } = await import("./buy.flow");
      await handleBuyCallbacks(bot, callbackMessage, data);
      return;
    }

    if (data.screen_id === "SELL_SELECT_TOKEN" || data.screen_id === "SELL_TOKEN_OVERVIEW" || data.screen_id === "SELL_CONFIRM") {
      const { handleSellCallbacks } = await import("./sell.flow");
      await handleSellCallbacks(bot, callbackMessage, data as any);
      return;
    }

    if (data.screen_id === "SETTINGS") {
      const { handleSettingsCallbacks } = await import("./settings.flow");
      await handleSettingsCallbacks(bot, callbackMessage, data as any);
      return;
    }

    if (data.screen_id === "POSITIONS" || data.screen_id === "POSITION_DETAIL") {
      const { handlePositionsCallbacks } = await import("./positions.flow");
      await handlePositionsCallbacks(bot, callbackMessage, data as any);
      return;
    }

    if (data.screen_id === "WALLETS") {
      const { handleWalletsCallbacks } = await import("./wallet.flow");
      await handleWalletsCallbacks(bot, callbackMessage, data as any);
      return;
    }

    if (data.screen_id === "WITHDRAW") {
      const { handleWithdrawCallbacks } = await import("./withdraw.flow");
      await handleWithdrawCallbacks(bot, callbackMessage, data as any);
      return;
    }

    if (data.screen_id === "REFERRAL") {
      const { renderReferralScreen } = await import("./referral.flow");
      await renderReferralScreen(bot, chatId, messageId, username);
      return;
    }

    if (data.screen_id === "LEADERBOARD") {
      const { handleLeaderboardCallbacks } = await import("./leaderboard.flow");
      await handleLeaderboardCallbacks(bot, callbackMessage, data as any);
      return;
    }

    switch (data.screen_id as ScreenId) {
      case "HOME_DASHBOARD":
        await renderHomeDashboard(bot, chatId, messageId);
        return;
      case "WATCHLIST":
        {
          const { renderWatchlistScreen } = await import("./watchlist.flow");
          await renderWatchlistScreen(bot, chatId, messageId, username);
        }
        return;
      case "LIMIT_ORDERS":
        {
          const { renderLimitOrdersScreen } = await import("./limit.orders.flow");
          await renderLimitOrdersScreen(bot, chatId, messageId, username);
        }
        return;
      case "DCA_ORDERS":
        {
          const { renderDcaOrdersScreen } = await import("./dca.flow");
          await renderDcaOrdersScreen(bot, chatId, messageId, username);
        }
        return;
      case "COPY_TRADE":
        {
          const { renderCopyTradeScreen } = await import("./copytrade.flow");
          await renderCopyTradeScreen(bot, chatId, messageId, username);
        }
        return;
      case "SNIPER":
        {
          const { renderSniperScreen } = await import("./sniper.flow");
          await renderSniperScreen(bot, chatId, messageId, username);
        }
        return;
      case "HELP":
        {
          const helpText = getHelpText();
          const keyboard = buildKeyboard([[actionButton("⬅️ Back", screenRouteCb("HOME_DASHBOARD"))]]);
          await bot.editMessageText(helpText, {
            chat_id: chatId,
            message_id: messageId,
            parse_mode: "Markdown",
            reply_markup: keyboard
          });
        }
        return;
      default:
        await renderHomeDashboard(bot, chatId, messageId);
        return;
    }
  };