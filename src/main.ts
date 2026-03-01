import { startDcaEngine } from "./services/dca.engine";
import { startLimitOrderEngine } from "./services/limit.engine";
import { startCopyTradeEngine } from "./services/copytrade.engine";
import { startAlertsCron } from "./services/alerts.cron";
import TelegramBot from "node-telegram-bot-api";
import { PNL_IMG_GENERATOR_API, TELEGRAM_BOT_API_TOKEN } from "./config";
import { validateEnv } from "./env.validate";
import { AlertBotID, BotMenu } from "./bot.opts";
import { WelcomeScreenHandler } from "./screens/welcome.screen";
import { callbackQueryHandler } from "./controllers/callback.handler";
import { messageHandler } from "./controllers/message.handler";
import { renderHomeDashboard } from "./screens/home.dashboard";
import { UserService } from "./services/user.service";
import {
  alertBot,
  runAlertBotForChannel,
  runAlertBotSchedule,
} from "./cron/alert.bot.cron";
import {
  newReferralChannelHandler,
  removeReferralChannelHandler,
} from "./services/alert.bot.module";
import { runSOLPriceUpdateSchedule } from "./cron/sol.price.cron";
import {
  ReferralChannelService,
  ReferralPlatform,
} from "./services/referral.channel.service";
import { ReferrerListService } from "./services/referrer.list.service";
import { runListener } from "./raydium";
import { wait } from "./utils/wait";
import { runOpenmarketCronSchedule } from "./cron/remove.openmarket.cron";
import { startSniperEngine } from "./services/sniper.engine";

const token = TELEGRAM_BOT_API_TOKEN;

if (!token) {
  throw new Error(
    "TELEGRAM_BOT API_KEY is not defined in the environment variables"
  );
}

export interface ReferralIdenticalType {
  referrer: string;
  chatId: string;
  messageId: string;
  channelName: string;
}

const startTradeBot = () => {
  validateEnv();

  const bot = new TelegramBot(token, { polling: true });
  // Wrap editMessageText to gracefully handle Markdown parse errors
  try {
    const _editMessageText = (bot as any).editMessageText.bind(bot);
    (bot as any).editMessageText = async (text: any, options: any) => {
      try {
        return await _editMessageText(text, options);
      } catch (err: any) {
        const desc = err?.response?.body?.description || "";
        if (typeof desc === "string") {
          if (desc.includes("can't parse entities")) {
            const opts = { ...(options || {}) };
            delete opts.parse_mode;
            try {
              return await _editMessageText(text, opts);
            } catch (err2) {
              throw err2;
            }
          }
          if (desc.includes("message is not modified")) {
            // harmless; ignore to avoid crashing on no-op edits
            return null;
          }
        }
        throw err;
      }
    };
  } catch (e) {
    // best-effort; if monkey-patch fails, continue without it
    console.warn('Failed to wrap editMessageText for parse-error fallback');
  }
  // handle polling errors (e.g., 409 when another getUpdates is active)
  bot.on("polling_error", async (err: any) => {
    try {
      console.error("Polling error:", err?.response || err?.message || err);
      // If conflict with other getUpdates request, try to remove any webhook and exit with clear message
      if (err && err.response && err.response.body && err.response.body.error_code === 409) {
        console.error("Telegram returned 409 Conflict — another instance may be running.");
      }
      // Attempt to inspect webhook and delete if present (best-effort)
      try {
        // @ts-ignore
        const info = await bot.getWebhookInfo?.();
        if (info && (info.url || info.last_error_date)) {
          console.log("Found webhook info, attempting to delete webhook...");
          // @ts-ignore
          await bot.deleteWebhook?.();
          console.log("Deleted webhook (if any). If a remote polling instance exists, please stop it or rotate the token.");
        }
      } catch (e) {
        // ignore
      }
    } finally {
      // Provide clear guidance and exit so operator can address token conflict.
      console.error("Received polling error; exiting process so token conflict can be resolved.");
      process.exit(1);
    }
  });
  //
  runOpenmarketCronSchedule();
  // Listen Raydium POOL creation
  runListener();
  // bot menu
  runAlertBotSchedule();
  // Later: runAlertBotForChannel();
  runSOLPriceUpdateSchedule();
  bot.setMyCommands(BotMenu);

  // bot callback
  bot.on(
    "callback_query",
    async function onCallbackQuery(callbackQuery: TelegramBot.CallbackQuery) {
      callbackQueryHandler(bot, callbackQuery);
    }
  );

  // bot message
  startAlertsCron(bot);
  startCopyTradeEngine(bot);
  startDcaEngine(bot);
  startLimitOrderEngine(bot);
  startSniperEngine(bot);

  // Graceful shutdown handlers
  const shutdown = async () => {
    console.log('\n✓ Shutdown signal received. Cleaning up...');
    try {
      // Stop accepting new updates
      bot.stopPolling();
      console.log('✓ Bot polling stopped.');
    } catch (e) {
      console.error('Error stopping bot:', e);
    }
    
    try {
      // Close MongoDB connection (optional; it will auto-close)
      console.log('✓ Graceful shutdown complete.');
    } catch (e) {
      console.error('Error during cleanup:', e);
    }
    
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

bot.on("message", async (msg: TelegramBot.Message) => {
    messageHandler(bot, msg);
  });

  // bot commands
  bot.onText(/\/start/, async (msg: TelegramBot.Message) => {
    // Need to remove "/start" text
    bot.deleteMessage(msg.chat.id, msg.message_id);

    await WelcomeScreenHandler(bot, msg);
    const referralcode = UserService.extractUniqueCode(msg.text ?? "");
    if (referralcode && referralcode !== "") {
      // store info
      const chat = msg.chat;
      if (chat.username) {
        const data = await UserService.findLastOne({ username: chat.username });
        if (data && data.referral_code && data.referral_code !== "") return;
        await UserService.updateMany(
          { username: chat.username },
          {
            referral_code: referralcode,
            referral_date: new Date(),
          }
        );
      
        // Increment referrer's referral_count (best-effort)
        try {
          await UserService.findAndUpdateOne(
            { referrer_code: referralcode, retired: false },
            { $inc: { referral_count: 1 } }
          );
        } catch (e) {
          console.log('referral_count increment failed');
        }
}
    }
  });
  bot.onText(/\/position/, async (msg: TelegramBot.Message) => {
    // Show home dashboard first, then let user navigate to positions through UI
    const { id: chat_id, username } = msg.chat;
    if (!username) {
      bot.sendMessage(chat_id, "⚠️ You have no telegram username. Please set one first.");
      return;
    }
    await renderHomeDashboard(bot, chat_id);
  });

  bot.onText(/\/settings/, async (msg: TelegramBot.Message) => {
    // Show home dashboard, settings can be accessed via UI button
    const { id: chat_id, username } = msg.chat;
    if (!username) {
      bot.sendMessage(chat_id, "⚠️ You have no telegram username. Please set one first.");
      return;
    }
    const sent = await bot.sendMessage(chat_id, "⚙️ *Settings*\n\nLoading...", { parse_mode: "Markdown" });
    const { renderSettingsScreen } = await import("./screens/settings.flow");
    await renderSettingsScreen(bot, chat_id, sent.message_id, username);
  });

  if (alertBot) {
    alertBot?.onText(/\/start/, async (msg: TelegramBot.Message) => {
      const { from, chat, text, message_id } = msg;
      console.log("AlertBotStart", `/start@${AlertBotID}`);
      if (text && text.includes(`/start@${AlertBotID}`)) {
        console.log("AlertBotStart Delete", Date.now());
        await wait(3000);
        console.log("AlertBotStart Delete", Date.now());

        try {
          alertBot?.deleteMessage(chat.id, message_id);
        } catch (e) {}
        if (!from) return;
        if (!text.includes(" ")) return;
        const referrerInfo = await ReferrerListService.findLastOne({
          referrer: from.username,
          chatId: chat.id.toString(),
        });
        if (!referrerInfo) return;
        // for (const referrerInfo of referrerList) {
        const { referrer, chatId, channelName } = referrerInfo;
        // if (referrer === from.username && chat.id.toString() === chatId) {
        const parts = text.split(" ");
        if (parts.length < 1) {
          return;
        }
        if (parts[0] !== `/start@${AlertBotID}`) {
          return;
        }
        const botType = parts[1];
        if (botType === "tradebot") {
          const referralChannelService = new ReferralChannelService();
          await referralChannelService.addReferralChannel({
            creator: referrer,
            platform: ReferralPlatform.TradeBot,
            chat_id: chatId,
            channel_name: channelName,
          });
        } else if (botType === "bridgebot") {
          const referralChannelService = new ReferralChannelService();
          await referralChannelService.addReferralChannel({
            creator: referrer,
            platform: ReferralPlatform.BridgeBot,
            chat_id: chatId,
            channel_name: channelName,
          });
        }
        // }
        // }
      }
    });
    alertBot.on("new_chat_members", async (msg: TelegramBot.Message) => {
      console.log("new Members", msg);
      const data = await newReferralChannelHandler(msg);
      if (!data) return;

      try {
        console.log("New member created");
        await ReferrerListService.create(data);
        console.log("New member added ended");
      } catch (e) {}
    });
    alertBot.on("left_chat_member", async (msg: TelegramBot.Message) => {
      await removeReferralChannelHandler(msg);
    });
  } else {
    console.log('ℹ️  Alert bot handlers disabled - no token configured');
  }
};

export default startTradeBot;
