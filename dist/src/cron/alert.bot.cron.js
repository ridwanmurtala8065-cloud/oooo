"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.runAlertBotForChannel = exports.runAlertBotSchedule = exports.alertBot = void 0;
const node_telegram_bot_api_1 = __importDefault(require("node-telegram-bot-api"));
const alert_bot_module_1 = require("../services/alert.bot.module");
const node_cron_1 = __importDefault(require("node-cron"));
const config_1 = require("../config");
const alertBotToken = config_1.ALERT_BOT_TOKEN_SECRET;
if (!alertBotToken) {
    console.warn('⚠️  ALERT_BOT_TOKEN_SECRET is not defined - Alert bot features will be disabled');
}
exports.alertBot = alertBotToken ? new node_telegram_bot_api_1.default(alertBotToken, { polling: true }) : null;
const EVERY_1_MIN = "*/1 * * * *";
const runAlertBotSchedule = () => {
    if (!exports.alertBot) {
        console.warn('⚠️  Alert bot schedule disabled - no token configured');
        return;
    }
    try {
        node_cron_1.default
            .schedule(EVERY_1_MIN, () => {
            (0, alert_bot_module_1.alertbotModule)(exports.alertBot);
        })
            .start();
    }
    catch (error) {
        console.error(`Error running the Schedule Job for fetching the chat data: ${error}`);
    }
};
exports.runAlertBotSchedule = runAlertBotSchedule;
const EVERY_10_MIN = "0 * * * *";
const runAlertBotForChannel = () => {
    if (!exports.alertBot) {
        console.warn('⚠️  Alert bot channel notifications disabled - no token configured');
        return;
    }
    try {
        node_cron_1.default
            .schedule(EVERY_10_MIN, () => {
            (0, alert_bot_module_1.sendAlertForOurChannel)(exports.alertBot);
        })
            .start();
    }
    catch (error) {
        console.error(`Error running the Schedule Job for fetching the chat data: ${error}`);
    }
};
exports.runAlertBotForChannel = runAlertBotForChannel;
