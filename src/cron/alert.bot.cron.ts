import TelegramBot from "node-telegram-bot-api";
import {
  alertbotModule,
  sendAlertForOurChannel,
} from "../services/alert.bot.module";
import cron from "node-cron";
import { ALERT_BOT_TOKEN_SECRET } from "../config";

const alertBotToken = ALERT_BOT_TOKEN_SECRET;
if (!alertBotToken) {
  console.warn('⚠️  ALERT_BOT_TOKEN_SECRET is not defined - Alert bot features will be disabled');
}

export const alertBot = alertBotToken ? new TelegramBot(alertBotToken, { polling: true }) : null;

const EVERY_1_MIN = "*/1 * * * *";
export const runAlertBotSchedule = () => {
  if (!alertBot) {
    console.warn('⚠️  Alert bot schedule disabled - no token configured');
    return;
  }
  try {
    cron
      .schedule(EVERY_1_MIN, () => {
        alertbotModule(alertBot);
      })
      .start();
  } catch (error) {
    console.error(
      `Error running the Schedule Job for fetching the chat data: ${error}`
    );
  }
};

const EVERY_10_MIN = "0 * * * *";
export const runAlertBotForChannel = () => {
  if (!alertBot) {
    console.warn('⚠️  Alert bot channel notifications disabled - no token configured');
    return;
  }
  try {
    cron
      .schedule(EVERY_10_MIN, () => {
        sendAlertForOurChannel(alertBot);
      })
      .start();
  } catch (error) {
    console.error(
      `Error running the Schedule Job for fetching the chat data: ${error}`
    );
  }
};
