import TelegramBot from "node-telegram-bot-api";
import { ScreenId } from "./home.dashboard";
export declare const renderSellSelectToken: (bot: TelegramBot, chatId: number, messageId: number, username: string) => Promise<void>;
export declare const renderSellTokenOverview: (bot: TelegramBot, chatId: number, messageId: number, username: string, mint: string) => Promise<void>;
export declare const renderSellConfirm: (bot: TelegramBot, chatId: number, messageId: number, username: string, mint: string) => Promise<void>;
export declare const handleSellCallbacks: (bot: TelegramBot, callbackMessage: TelegramBot.Message, data: {
    screen_id: ScreenId;
    action?: string;
    [k: string]: any;
}) => Promise<void>;
export declare const handleSellPercentInput: (bot: TelegramBot, msg: TelegramBot.Message) => Promise<boolean>;
/**
 * Display sell success message with realized PnL
 * Called after a successful sell transaction is confirmed and recorded
 */
export declare const renderSellSuccess: (bot: TelegramBot, chatId: number, username: string, tradeData: any) => Promise<TelegramBot.Message>;
//# sourceMappingURL=sell.flow.d.ts.map